"""Build static HTML for GitHub Pages, a standalone offline page, and EdgeOne."""
from pathlib import Path
from base64 import b64encode
import re,sys,json
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from io import BytesIO
from PIL import Image
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

root = Path(__file__).resolve().parents[1]
docs = root/'docs'
web = root/'web'
gh = 'https://rookie-developer-pc.github.io/ExamPilot/'
eo = 'https://exampilot.bot.cd/'
offline='downloads/ExamPilot-Offline-v1.3.html'
def emit(path, content):
    if isinstance(content,str):content=content.encode()
    if '--build' in sys.argv and not path.exists():
        path.parent.mkdir(exist_ok=True,parents=True)
        with path.open('xb') as f:f.write(content)
    assert path.read_bytes()==content, 'Generated file differs: '+str(path)

def data(name,raw):
    mime={'.zip':'application/zip','.txt':'text/plain;charset=utf-8','.svg':'image/svg+xml','.png':'image/png'}[Path(name).suffix]
    return 'data:'+mime+';base64,'+b64encode(raw).decode()

def qr(url):
    code=QRCode(4,QRErrorCorrectLevel.M)
    code.addData(url)
    code.make()
    n=code.getModuleCount()
    image=Image.new('RGB',(n+8,)*2,'white')
    for y in range(n):
        for x in range(n):
            if code.isDark(y,x):image.putpixel((x+4,y+4),(17,60,48))
    buff=BytesIO()
    image.resize(((n+8)*16,)*2,Image.Resampling.NEAREST).save(buff,format='PNG')
    return buff.getvalue()

def compact(js):
    # No template literals or multiline comments in these small scripts.
    assert '</script' not in js.lower()
    return '\n'.join(line.strip() for line in js.splitlines() if line.strip() and not line.strip().startswith('//'))
core=compact((web/'teaching.js').read_text('utf8'))
site=compact((docs/'site.js').read_text('utf8'))
css=''.join(s.strip() for s in (docs/'style.css').read_text('utf8').splitlines())
logo=data('plane.svg',(docs/'plane.svg').read_bytes())
template=(web/'home.html').read_text('utf8').replace('plane.svg',logo).replace('@@CSS@@',css)
lite=(web/'lite.html').read_text('utf8').replace('@@JS@@',core)
plain='\n'.join(re.findall(r"^'(.*?)'[,]?$",core.split('const tutorRules = [')[1].split('].join')[0],re.M))
assert '不要扫描电脑' in plain and '续学' in plain
plain+='\n\n请先让我选择图解教学、复习计划、考前摸底、模拟考试、错题复测或考前速记，并请我发一页笔记、重点或题目。若已给出任务和材料，直接开始。\n'
emit(docs/'downloads/ExamPilot-Chat-v1.3.txt',plain)
def home(url,standalone=False):
    js="const publicUrl="+json.dumps(url)+";\n"+core+'\n'+site
    page=template.replace('@@URL@@',url).replace('@@JS@@',js)
    if standalone:
        page=re.sub('<meta property="og:[^>]+>', '',page)
        page=page.replace('<a class="lite" href="lite.html">纯文字版</a>','')
        page=page.replace('期末复习助手　/　V1.3','离线复习　/　V1.3')
        def link(m):
            n=m[1]
            if n==offline:return '<span>已离线</span>'
            raw=qr(url) if n=='ExamPilot-QR.png' else (docs/n).read_bytes()
            return 'href="'+data(n,raw)+'" download="'+Path(n).name+'"'
        page=re.sub('href="([^"]+)" download',link,page)
    assert not re.search(r'<script[^>]*src=|<link rel="stylesheet"|@@[A-Z]+@@',page)
    return page

emit(docs/'lite.html',lite)
emit(docs/'index.html',home(gh))
emit(docs/offline,home(gh,True))
print('Initial HTML / lite (bytes)',len(home(eo).encode()),len(lite.encode()))
if '--edge' in sys.argv:
    dest=Path(sys.argv[sys.argv.index('--edge')+1]).resolve()
    assets={'index.html':home(eo).encode(),'lite.html':lite.encode(),'ExamPilot-QR.png':qr(eo),offline:home(eo,True).encode()}
    for filename in re.findall('href="(downloads/[^"]+)"',template+lite)+['preview-v1.3.png']:
        if filename not in assets:assets[filename]=(docs/filename).read_bytes()
    assert all('..' not in n and not n.startswith('/') for n in assets)
    for n,b in assets.items():emit(dest/'site'/n,b)
    bundle=dest/'ExamPilot-EdgeOne-v1.3.zip'
    if '--build' in sys.argv and not bundle.exists():
        with ZipFile(bundle,'x') as z:
            for n,b in sorted(assets.items()):z.writestr(ZipInfo(n),b,compress_type=ZIP_DEFLATED)
    with ZipFile(bundle) as z:
        assert z.testzip() is None and sorted(z.namelist())==sorted(assets)
        for n,b in assets.items():assert z.read(n)==b
    print(bundle,len(assets),bundle.stat().st_size)
