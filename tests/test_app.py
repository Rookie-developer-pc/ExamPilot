"""Run with bundled Python or dependencies in app/requirements.txt."""
import unittest, sys, json, sqlite3, io, threading, base64
from pathlib import Path
from unittest.mock import patch
from http.server import BaseHTTPRequestHandler, HTTPServer
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'app'))
import server as s
from examcore import *
from documents import export

class Trials(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:');s.init(self.db)
    def tearDown(self):self.db.close()
    def call(self,op,**data):return s.act(self.db,op,data)
    def test_teacher(self):
        x=parse_spec('判断（1分×10=10分）\n单选（1分×15=15分）\n简答（6分×5=30分）\n计算（5分×5=25分）\n综合（10分×2=20分）')
        self.assertEqual((x['count'],x['total'],x['stated'],x['errors']),(37,100,False,[]))
    def test_spec(self):
        self.assertEqual(parse_spec('单选题3道每题2分，计算题2题每题7分。满分20分')['count'],5)
        self.assertFalse(parse_spec('单选题3道每题2分，计算题2题每题7分。满分20分')['errors'])
        self.assertEqual(parse_spec('判断题，每题0.5分，共10题')['total'],5)
        self.assertEqual(parse_spec('多项选择题：2题，每题3分')['items'][0]['type'],'多选')
    def test_conflict(self):
        for t in ['单选3题每题2分，满分7分','计算 4 题每题 3 分共 18 分','简答3选2每题8分','判断共10分','单选3题每题2分\n辨析题5题每题3分','计算 2 题，每题 0 分','']:
            with self.subTest(t=t): self.assertRaises(ValueError,slots,parse_spec(t))
    def test_store_and_edit(self):
        x=self.call('generate');i=x['id']
        self.assertNotIn('answer',x['questions'][0]);self.assertNotIn('why',x['questions'][0])
        self.assertRaises(ValueError,self.call,'export',id=i,kind='key')
        self.assertRaises(ValueError,self.call,'export',id=i,kind='pdf')
        self.call('store',id=i,answers={'1':'A','2':'C'})
        a=self.call('store',id=i,answers={'1':'B'})
        self.assertEqual(a['answers'],{'1':'B','2':'C'})
        self.assertNotIn('score',a)
        self.assertRaises(ValueError,self.call,'open',id=i,course='另一门课')
        q=self.call('submit',id=i,answers={'5':'答案'})
        self.assertEqual(q['score']['graded'],13)
        self.assertRaises(ValueError,self.call,'store',id=i,answers={'1':'C'})
        self.assertRaises(ValueError,self.call,'review',id=i,manual={'5':8})
        q=self.call('review',id=i,manual={'5':0})
        self.assertEqual(q['score']['graded'],20)
    def test_fixed_answers(self):
        raw=json.loads((ROOT/'examples'/'财务小卷.json').read_text('utf8'))
        x=self.call('save',course='自定义',rules=raw['rules'],total=raw['total'],topics='毛利率',notes='销售毛利率题')
        a=self.call('generate',course='自定义',bank=json.dumps(raw['questions']))
        b=self.call('submit',course='自定义',id=a['id'],answers={'1':'B','2':'A','3':'B'})
        self.assertEqual([b['score'][k] for k in ('earned','graded','total')],[8,10,10])
        self.assertEqual(self.call('state',course='自定义')['weak'],['毛利率'])
        self.assertEqual(self.call('state',course='独立课程')['weak'],[])
        raw['questions'][0]['points']=8
        self.assertRaises(ValueError,self.call,'generate',course='自定义',bank=json.dumps(raw['questions']))
    def test_document_outputs(self):
        a=self.call('generate')
        doc=self.call('export',id=a['id'],kind='paper')
        self.assertNotIn('参考答案',str(index_file('test.docx',doc)))
        self.call('submit',id=a['id'],answers={})
        pdf=self.call('export',id=a['id'],kind='pdf')
        self.assertIn('速记',str(index_file('test.pdf',pdf)))
        self.assertIn('参考答案',str(index_file('test.docx',self.call('export',id=a['id'],kind='key'))))
    def test_index(self):
        import pptx
        deck=pptx.Presentation();slide=deck.slides.add_slide(deck.slide_layouts[0])
        slide.shapes.title.text='计算机网络：发送时延'
        buf=io.BytesIO();deck.save(buf)
        items=index_file('课件.pptx',buf.getvalue())
        self.assertEqual(search(items,'发送时延')[0]['source'],'课件.pptx · 第1张')
        self.assertFalse(search(items,'毛利率'))
        for kind in ['txt','md']:self.assertEqual(index_file('test.'+kind,b'hello')[0]['text'],'hello')
    def test_plan(self):
        for n in (5,10,35,60,360):
            x=plan(['甲','乙','丙'],n,['乙'])
            self.assertEqual(sum(s['minutes'] for s in x),n);self.assertEqual(x[0]['topic'],'乙')
    def test_local_model_adapter(self):
        class Fake(BaseHTTPRequestHandler):
            def log_message(self,*args):pass
            def do_POST(self):
                data=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                assert data['messages'] and self.path=='/v1/chat/completions'
                self.send_response(200);self.end_headers()
                self.wfile.write(b'{"choices":[{"message":{"content":"mock"}}]}')
        with HTTPServer(('127.0.0.1',0),Fake) as h:
            th=threading.Thread(target=h.handle_request,daemon=True);th.start()
            with patch.object(s,'MODEL','mock'),patch.object(s,'MODEL_PORT',h.server_port):
                self.assertEqual(self.call('ask',ask='毛利率')['reply'],'mock')
            th.join(2)
if __name__=='__main__':unittest.main(verbosity=2)
