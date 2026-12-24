"""ExamPilot V1.0 — local text indexing, exam specification and grading."""
import re, math, json, random, argparse, io, zipfile, unicodedata
from pathlib import Path
from decimal import Decimal

def check(ok, message):
    if not ok:
        raise ValueError(message)

def index_file(name, raw):
    kind = Path(name).suffix.lower()
    check(len(raw)<=25_000_000, "单个附件不能超过 25 MB")
    if kind in ('.pptx','.docx'):
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            check(sum(x.file_size for x in z.infolist()) < 150_000_000, "文档展开后过大")
    def unit(pos, text):
        return {"source": Path(name).name+" · "+pos, "text": text.strip()}
    src=io.BytesIO(raw)
    if kind=='.pptx':
        from pptx import Presentation
        def texts(shapes):
            for shape in shapes:
                if hasattr(shape,'shapes'):
                    yield from texts(shape.shapes)
                if shape.has_text_frame:
                    yield shape.text
                if shape.has_table:
                    for r in shape.table.rows:
                        yield ' '.join(c.text for c in r.cells)
        result=[unit(f"第{i}张",'\n'.join(texts(slide.shapes))) for i,slide in enumerate(Presentation(src).slides,1)]
    elif kind=='.pdf':
        from pypdf import PdfReader
        pdf=PdfReader(src)
        check(not pdf.is_encrypted,"请使用可直接阅读的资料")
        result=[unit(f"第{i}页",page.extract_text() or '') for i,page in enumerate(pdf.pages,1)]
    elif kind=='.docx':
        from docx import Document
        d=Document(src)
        result=[unit(f"段落{i}",p.text) for i,p in enumerate(d.paragraphs,1) if p.text.strip()]
        for i,t in enumerate(d.tables,1):
            for j,r in enumerate(t.rows,1):
                result.append(unit(f"表{i}第{j}行"," ".join(c.text for c in r.cells)))
    else:
        check(kind in ('.md','.txt'),"支持 PPTX / DOCX / PDF / TXT / MD，请先转换旧版文件")
        result=[unit(f"第{i}行",s) for i,s in enumerate(raw.decode('utf-8-sig').splitlines(),1) if s.strip()]
    check(result,"空文件或正文不可提取")
    return result

def search(pages, query, limit=8):
    q=re.sub(r'\s+','',query.lower())
    parts={q[i:i+2] for i in range(len(q)-1)}
    def score(p):
        s=re.sub(r'\s+','',p['text'].lower())
        return (1000 if q and q in s else 0)+sum(x in s for x in parts)
    return [p for p in sorted(pages,key=score,reverse=True) if score(p)][:limit]

TYPE=r'单项选择|多项选择|单选|多选|选择|判断|填空|名词解释|简答|计算|综合|应用|论述|案例分析|分析|证明|问答|编程|解答'
def parse_spec(text, total=None):
    text=unicodedata.normalize('NFKC', text).replace('×','*').replace('✕','*')
    text=re.sub(r'(?<=\d)[xX](?=\s*\d)','*',text)
    items=[]; errors=[]; totals=[]; pending=[]
    if total not in (None,''): totals.append(Decimal(str(total)))
    for x in re.findall(r'(?:总分|满分|全卷共|合计)\s*(?:为|:)?\s*(\d+(?:\.\d+)?)\s*分',text):
        totals.append(Decimal(x))
    for ln,line in enumerate(text.splitlines(),1):
        line=re.split(r'总分|满分|全卷共|合计',line)[0]
        starts=[m.start() for m in re.finditer(r'(?:'+TYPE+r')(?:题)?(?=\s*[:(0-9,，共])',line)]+[len(line)]
        if re.search(r'[\u4e00-\u9fff]{1,8}题\s*[:(]?\s*\d+[^，。；\n]{0,16}分',line) and len(starts)==1:
            errors.append(f'第{ln}行未识别题型，请核对')
        chunks=[line[a:b] for a,b in zip(starts,starts[1:])]
        for chunk in chunks:
            m=re.match(r'('+TYPE+r')(?:题)?(.*)',chunk.strip())
            if not m: continue
            typ,rest=m.groups()
            typ={'单项选择':'单选','多项选择':'多选'}.get(typ,typ)
            s=re.sub(r'\s+','',rest)
            if '分' not in s and '题' not in s: continue
            if re.search('选做|任选|选答|选[一二三四五六七八九0-9]|每小题分值不同',s):
                errors.append(f'{typ}有选做或非等分要求，请拆成实际计分的小题并注明规则');continue
            n=each=sub=None
            num=r'(\d+(?:\.\d+)?)'
            mn=re.search(r'(\d+)(?:道|小题|题|个)',s)
            if mn: n=int(mn[1])
            ma=re.search(num+r'分\*(\d+)',s)
            mb=re.search(r'(\d+)(?:道|题|小题)?\*'+num+'分',s)
            mc=re.search(r'每(?:小?题|道|个)(?:计|为)?'+num+'分',s)
            if ma: each=Decimal(ma[1]);n=int(ma[2])
            elif mb: n=int(mb[1]);each=Decimal(mb[2])
            elif mc: each=Decimal(mc[1])
            vals=re.findall(num+'分',s)
            if len(vals)>1 or (each is None and vals):sub=Decimal(vals[-1])
            if n and each is None and sub is not None and sub*100%n==0:each=sub/n
            if n is None and each and sub and (sub/each)%1==0:n=int(sub/each)
            if not n or not each:
                pending.append(f'{typ}（第{ln}行）缺题数或单题分，需核对');continue
            if n>150 or each>10000 or each*100%1:
                errors.append(f'{typ}题数或分值超出支持范围');continue
            if sub is not None and sub!=n*each:
                errors.append(f'{typ}给出 {sub:g} 分，但 {n} × {each:g} = {n*each:g} 分')
            items.append(dict(type=typ,n=n,each=float(each),subtotal=float(n*each),line=ln))
    if not items:pending.append('未识别到完整题型，请按“单选 4 题，每题 5 分”输入')
    if len(set(totals))>1:errors.append('存在不同的卷面总分，请核对')
    actual=sum((Decimal(str(i['subtotal'])) for i in items),Decimal('0'))
    if totals and totals[0]!=actual:errors.append(f'已识别 {actual:g} 分，要求 {totals[0]:g} 分，相差 {abs(actual-totals[0]):g} 分')
    check(sum(t['n'] for t in items)<=150,'单卷最多 150 题')
    return dict(items=items,errors=errors+pending,total=float(actual),count=sum(i['n'] for i in items),stated=bool(totals))

def slots(spec):
    check(not spec['errors'],'；'.join(spec['errors']))
    return [(section['type'],section['each']) for section in spec['items'] for _ in range(section['n'])]

def validate(spec, questions):
    layout=slots(spec)
    check(isinstance(questions,list) and len(layout)==len(questions),'题数与题型表不符')
    result=[];seen=set()
    for i,((typ,points),q) in enumerate(zip(layout,questions),1):
        check(isinstance(q,dict) and q.get('type')==typ,f'第{i}题的题型或顺序不符')
        if 'points' in q:check(Decimal(str(q['points']))==Decimal(str(points)),f'第{i}题分值不符')
        check(all(isinstance(q.get(k),str) and q[k].strip() for k in ('topic','stem','answer','why','source')),f'第{i}题缺考点、题干、答案、解析或依据')
        stem=q['stem'].strip()
        check(stem not in seen,f'第{i}题题干重复');seen.add(stem)
        choices=q.get('choices',[])
        check(isinstance(choices,list) and all(isinstance(x,str) and x.strip() for x in choices),f'第{i}题选项格式有误')
        if typ in ('单选','选择','多选'):
            check(2<=len(choices)<=8 and len(set(choices))==len(choices),f'第{i}题选项不完整或重复')
            letters=set('ABCDEFGH'[:len(choices)])
            check(set(q['answer'])<=letters and len(set(q['answer']))==len(q['answer']) and (len(q['answer'])>=2 if typ=='多选' else len(q['answer'])==1),f'第{i}题答案超出选项范围')
        if typ=='判断': check(q['answer'] in ['对','错'],'判断题答案必须为对或错')
        result.append({**{k:q[k].strip() for k in ('topic','stem','answer','why','source')},'type':typ,'points':points,'choices':choices,'id':str(i)})
    return result

def score(questions,answers,manual=None):
    manual=manual or {}; rows=[]; earned=graded=possible=Decimal('0')
    for q in questions:
        k=q['id']; pts=Decimal(str(q['points'])); possible+=pts
        a=unicodedata.normalize('NFKC',str(answers.get(k,''))).strip().upper()
        mark=None; way='待按细则核分'
        if not a:mark=Decimal(0);way='交卷未答'
        elif q['type'] in ('单选','选择','多选','判断'):
            if q['type']=='判断':a={'正确':'对','错误':'错','√':'对','×':'错','TRUE':'对','FALSE':'错'}.get(a,a)
            if q['type']=='多选':a=''.join(sorted(re.sub(r'[,、\s]','',a)))
            key=''.join(sorted(q['answer'])) if q['type']=='多选' else q['answer']
            mark=pts if a==key else Decimal('0');way='按标准答案'
        if a and k in manual and manual[k] not in ('',None):
            mark=Decimal(str(manual[k]));check(mark.is_finite() and 0<=mark<=pts and mark*100%1==0,f'第{k}题给分超出范围')
            way='人工按细则核分'
        if mark is not None:graded+=pts;earned+=mark
        rows.append(dict(id=k,mark=float(mark) if mark is not None else None,way=way))
    return dict(rows=rows,earned=float(earned),graded=float(graded),total=float(possible),pending=sum(r['mark'] is None for r in rows))

def plan(terms, minutes, weak=()):
    minutes=int(minutes);check(5<=minutes<=1440,'请选择 5 到 1440 分钟')
    terms=list(dict.fromkeys([*weak,*terms]))
    check(terms,'请先指定范围')
    rest=max(1,minutes//5)
    seq=terms[:max(1,min(6,(minutes-rest)//8))]
    n,m=divmod(minutes-rest,len(seq))
    return [{'topic':t,'minutes':n+(i<m),'task':'先独做变式，再解释错因' if t in weak else '读一例，合上资料独立解一题'} for i,t in enumerate(seq)]+[dict(topic='订正与回忆',minutes=rest,task='重算第一处错误，记下仍不会的步骤')]

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('mode',choices=['index','spec','check','grade'])
    cli.add_argument('files',nargs='+',type=Path)
    x=cli.parse_args()
    if x.mode=='index':
        out=[p for file in x.files for p in index_file(file.name,file.read_bytes())]
    else:
        data=json.loads(x.files[0].read_text(encoding='utf-8-sig'))
        spec=parse_spec(data['rules'],data.get('total'))
        out=spec
        if x.mode in ('check','grade'):
            qs=validate(spec,data['questions'])
            if x.mode=='grade':out=score(qs,data['answers'],data.get('manual'))
    print(json.dumps(out,ensure_ascii=False,indent=2))
