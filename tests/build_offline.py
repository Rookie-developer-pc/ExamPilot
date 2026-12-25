"""Produce a self-contained student copy without loading assets over the network."""
from pathlib import Path
from base64 import b64encode
import re

root = Path(__file__).resolve().parents[1] / 'docs'
out = root / 'downloads/ExamPilot-Offline-v1.2.html'

def data(path):
    ext = Path(path).suffix
    mime = {'.zip':'application/zip','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain;charset=utf-8'}[ext]
    return 'data:'+mime+';base64,'+b64encode((root/path).read_bytes()).decode('ascii')

def download(match):
    name = match[1]
    if name == 'downloads/'+out.name:
        return '<span>当前为离线版</span>'
    return '<a href="'+data(name)+'" download="'+Path(name).name+'">'+match[2]+'</a>'

html = (root/'index.html').read_text('utf8')
html = re.sub('<meta property="og:[^>]+>', '',html)
html = html.replace('href="./"', 'href="#top"').replace('plane.svg', data('plane.svg'))
html = re.sub(r'<link rel="stylesheet"[^>]+>',lambda _: '<style>'+(root/'style.css').read_text('utf8')+'</style>',html)
html = re.sub(r'<script defer [^>]+></script>', '',html)
html = re.sub(r'<a href="([^"]+)" download>([^<]+)</a>', download, html)
html = html.replace('期末复习助手　/　V1.2','期末复习助手　/　V1.2 离线版')
js = '\n'.join((root/name).read_text('utf8') for name in ('prompt.js','site.js'))
assert '</script' not in js.lower()
html = html.replace('</body>','<script>\n'+js+'\n</script></body>')
assert not re.search(r'<script[^>]+src=|<link rel="stylesheet"|href="downloads/',html)
if out.exists():
    assert out.read_bytes() == html.encode('utf8'), 'Existing offline build differs. Review before release.'
else:
    with out.open('xb') as f:
        f.write(html.encode('utf8'))
print('Offline page',out.stat().st_size)
