"""Build from explicit file lists. Compare each archive entry with its source."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import sys, json, re, hashlib, io
import yaml

root = Path(__file__).resolve().parents[1]
slug = 'university-exam-tutor'
base = root / 'skills' / slug
files = ['SKILL.md', 'agents/openai.yaml', 'references/exam.md', 'references/teaching.md',
         'references/progress.md', 'references/visuals.md', 'references/scoring.md',
         'scripts/examcore.py', 'scripts/precedence.py', 'scripts/progress.py',
         'references/code.md', 'references/code.html', 'scripts/codewalk.py']
native = {slug+'/'+p: (base/p).read_bytes() for p in files}
manifest = (root/'platforms/ChatGPT/plugin.json').read_bytes()
assert json.loads(manifest)['version'] == '1.5.0'
plugin = {'plugin.json': manifest, **{'skills/'+k:v for k,v in native.items()}}
wb = (root/'platforms/WorkBuddy/header.md').read_text('utf8').strip()
meta = yaml.safe_load(wb.split('---')[1])
for key in ['display_name', 'display_name_en', 'description', 'description_zh',
            'description_en', 'author', 'examples_zh', 'examples_en']:
    assert meta[key], key
assert meta['name'] == 'exampilot' and meta['version'] == '1.5.0'
body = (base/'SKILL.md').read_text('utf8').split('---',2)[2]
body = re.sub(r'\[([^\]]+)\]\((references/[^)]+)\)', r'\1 @\2 ', body)
workbuddy = {'exampilot/'+p:(base/p).read_bytes() for p in files
             if p.startswith(('references/', 'scripts/'))}
workbuddy['exampilot/SKILL.md'] = (wb+'\n'+body).encode()
for path in re.findall(r'@((?:references|scripts)/[a-z.]+)',wb+body):
    assert 'exampilot/'+path in workbuddy
assert set(re.findall(r'@references/([a-z]+).md',body)) == {'exam','progress','scoring','teaching','visuals','code'}
assert all(p in wb for p in files if p.startswith('scripts/'))

def emit(path, data):
    if '--build' in sys.argv and not path.exists():
        path.parent.mkdir(exist_ok=True, parents=True)
        with path.open('xb') as f:
            f.write(data)
    assert path.read_bytes() == data, path

downloads = root/'docs'/'downloads'
for name, members in [(slug, native), ('ExamPilot-ChatGPT', plugin), ('ExamPilot-WorkBuddy', workbuddy)]:
    path = root/'dist'/(name+'-v1.5.zip')
    if '--build' in sys.argv and not path.exists():
        path.parent.mkdir(exist_ok=True)
        with ZipFile(path, 'x') as archive:
            for key, data in sorted(members.items()):
                archive.writestr(ZipInfo(key), data, compress_type=ZIP_DEFLATED)
    with ZipFile(path) as archive:
        assert archive.testzip() is None
        assert sorted(archive.namelist()) == sorted(members)
        for key, data in members.items():
            assert archive.read(key) == data, key
    emit(downloads/path.name, path.read_bytes())
    print(path.name, len(members), hashlib.sha256(path.read_bytes()).hexdigest())

prompt = (root/'platforms/ChatGPT/项目指令.txt').read_text('utf8').strip()
emit(downloads/'ExamPilot.txt', (prompt+'\n').encode())
emit(root/'docs'/'prompt.js',('window.examPilotPrompt = '+json.dumps(prompt,ensure_ascii=False)+';\n').encode())
page = (root/'开始使用.html').read_text('utf8')
assert re.search(r'<textarea id="prompt"[^>]*>(.*?)</textarea>',page,re.S)[1].strip() == prompt
assert len(re.findall('^## T[0-9]{2} ',(root/'evaluation/25-cases.md').read_text('utf8'),re.M)) == 25
for p in [root/'README.md',root/'CHANGELOG.md',root/'platforms/README.md']:
    for link in re.findall(r'\]\(([^)]+)\)',p.read_text('utf8')):
        if not link.startswith('https://'):
            assert (p.parent/link).exists(), link
print('PASS: prompt, WorkBuddy metadata, resources, case count and internal links')
