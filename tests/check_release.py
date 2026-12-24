"""Verify that the distribution contains only the declared public skill files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import sys, json, re, hashlib

root = Path(__file__).resolve().parents[1]
skill = 'university-exam-tutor'
files = ['SKILL.md', 'agents/openai.yaml', 'references/exam.md', 'references/teaching.md',
         'references/progress.md', 'references/visuals.md', 'references/scoring.md',
         'scripts/examcore.py', 'scripts/precedence.py', 'scripts/progress.py']
native = {skill+'/'+p: root/'skills'/skill/p for p in files}
manifest = root/'platforms/ChatGPT/plugin.json'
assert json.loads(manifest.read_text('utf8'))['version'] == '1.0.0'
plugin = {'plugin.json': manifest, **{'skills/'+k:v for k,v in native.items()}}
for name, members in [(skill, native), ('ExamPilot-ChatGPT', plugin)]:
    path = root/'dist'/(name+'-v1.0.zip')
    if '--build' in sys.argv and not path.exists():
        path.parent.mkdir(exist_ok=True)
        with ZipFile(path, 'x') as archive:
            for key, source in sorted(members.items()):
                archive.writestr(ZipInfo(key), source.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(path) as archive:
        assert archive.testzip() is None
        assert sorted(archive.namelist()) == sorted(members)
        for key, source in members.items():
            assert archive.read(key) == source.read_bytes(), key
    print(path.name, len(members), hashlib.sha256(path.read_bytes()).hexdigest())

prompt = (root/'platforms/ChatGPT/项目指令.txt').read_text('utf8').strip()
page = (root/'开始使用.html').read_text('utf8')
assert re.search(r'<textarea id="prompt"[^>]*>(.*?)</textarea>',page,re.S)[1].strip() == prompt
assert len(re.findall('^## T[0-9]{2} ',(root/'evaluation/25-cases.md').read_text('utf8'),re.M)) == 25
for p in [root/'README.md',root/'CHANGELOG.md',root/'platforms/README.md']:
    for link in re.findall(r'\]\(([^)]+)\)',p.read_text('utf8')):
        if not link.startswith('https://'):
            assert (p.parent/link).exists(), link
print('PASS: prompt, case count and internal links')
