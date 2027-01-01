"""Build V1.5 site and portable bundle from a clean directory. Existing outputs are verified."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from base64 import b64encode
import sys, json, re
src=Path(__file__).resolve().parent.parent/'v14'
root=src.parents[1]
docs=root/'docs'
dist=Path(sys.argv[1]).resolve()
github='--github' in sys.argv
draft='--draft' in sys.argv
url='https://rookie-developer-pc.github.io/ExamPilot/' if github else 'https://exampilot.bot.cd/'
logo='data:image/svg+xml;base64,'+b64encode((docs/'plane.svg').read_bytes()).decode()
def read(file):return file.read_text('utf-8')
def emit(path,data):
    path.parent.mkdir(exist_ok=True,parents=True)
    if not path.exists():path.open('xb').write(data)
    assert path.read_bytes()==data, f'Choose a fresh build directory: {path}'
def compact(s):return '\n'.join(l.strip() for l in s.splitlines() if not l.strip().startswith('//') and l.strip())
core=read(root/'web/teaching.js')
css=read(docs/'style.css')+'\n'+read(src/'guide.css')
js='const publicUrl='+json.dumps(url)+';\n'+core+'\n'+read(src/'site.js')
home=read(src/'home.html').replace('plane.svg',logo).replace('@@URL@@',url).replace('@@CSS@@',compact(css)).replace('@@JS@@',compact(js))
lite=read(root/'web/lite.html').replace('V1.3','V1.4').replace('href="./"','href="index.html"').replace('@@JS@@',compact(core)).replace('已复制，请在 AI 的新对话中粘贴并发送。','已复制，不用重新打字。到 AI 新对话长按输入框选「粘贴」，电脑按 Ctrl + V。用自己的资料时再附上课件，最后点发送。')
def version(s):
    return s.replace('V1.3','V1.5').replace('V1.4','V1.5').replace('v1.3.','v1.5.').replace('Offline-v1.4','Offline-v1.5')
code=(root/'skills/university-exam-tutor/references/code.html').read_bytes()
link='<a class="walk" href="code.html"><b>&lt;/&gt;　代码同步图解</b><span>贴代码，逐行看变量 →</span></a>'
style='<style>.walk{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px;padding:12px 15px;color:#134637;background:#e6f4e9;border:1px solid #90baa4;border-radius:14px;text-decoration:none;margin:14px 0;font-size:15px}.walk span{font-size:13px}.walk:hover{border-color:#164731}</style>'
home=version(home).replace('</head>',style+'</head>').replace('<div id="modes"',link+'<div id="modes"')
lite=version(lite).replace('</head>',style+'</head>').replace('</header>','</header>'+link)
assert link in home and link in lite
assert '@@' not in home+lite
assets={'code.html':code,'index.html':home.encode(),'lite.html':lite.encode()}
for name in ['downloads/ExamPilot-Chat-v1.5.txt',*re.findall('href="(downloads/[^"]+)" download',home)]:
    if 'Offline' not in name:assets[name]=(docs/name).read_bytes()
assets['ExamPilot-QR.png']=(docs/'ExamPilot-QR.png' if github else src/'edge-qr.png').read_bytes()
if not draft:
    assets['guide-v1.4.mp4']=(src/'guide-v1.4.mp4').read_bytes()
    assets['preview-v1.4.png']=(src/'preview-v1.4.png').read_bytes()
    def data(name):
        mime={'.zip':'application/zip','.png':'image/png','.txt':'text/plain;charset=utf-8','.mp4':'video/mp4'}[Path(name).suffix]
        return 'data:'+mime+';base64,'+b64encode(assets[name]).decode()
    def inline(m):
        name=m[1]
        if 'Offline' in name:return '<span>已离线</span>'
        return 'href="'+data(name)+'" download="'+Path(name).name+'"'
    portable=re.sub('<meta property="og:[^>]+>', '',home).replace('<a class="lite" href="lite.html">纯文字版</a>','')
    portable=re.sub('href="([^"]+)" download',inline,portable).replace("v.src='guide-v1.4.mp4'","v.src='"+data('guide-v1.4.mp4')+"'")
    # The offline edition embeds the same standalone file on demand, with no network navigation.
    popup="""<dialog id="lesson" style="width:97vw;max-width:1110px;height:96dvh;padding:6px"><button type="button" onclick="document.getElementById('lesson').close()">← 返回复习</button><iframe title="代码同步图解" style="display:block;border:0;width:100%;height:calc(100% - 46px)"></iframe></dialog>
<script>document.querySelector('.walk').onclick=function(e){
e.preventDefault();const d=document.getElementById('lesson'),f=d.querySelector('iframe');
d.showModal();if(!f.srcdoc)f.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('EMBEDDED_PLAYER'),c=>c.charCodeAt(0)));
};</script>"""
    portable=portable.replace('href="code.html"','href="#lesson"').replace('</body>',popup.replace('EMBEDDED_PLAYER',b64encode(code).decode())+'</body>')
    assets['downloads/ExamPilot-Offline-v1.5.html']=portable.encode()
for name,raw in assets.items():emit(dist/'site'/name,raw)
if not draft:
    zipfile=dist/('ExamPilot-'+('Pages' if github else 'EdgeOne')+'-v1.5.zip')
    if not zipfile.exists():
        with ZipFile(zipfile,'x',compression=ZIP_DEFLATED) as z:
            for name,raw in assets.items():z.writestr(name,raw)
    with ZipFile(zipfile) as z:assert set(z.namelist())==set(assets) and all(z.read(k)==v for k,v in assets.items())
print({n:len(b) for n,b in assets.items()})
