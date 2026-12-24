"""Run with Python 3.9+ and PyYAML from the work folder. Tests use invented course data."""
from pathlib import Path
import sys, subprocess, json, re, uuid, yaml
work = Path(__file__).resolve().parent
skill = work.parent / "skills" / "university-exam-tutor"
folder = work.parent / "work" / ("trial-" + uuid.uuid4().hex[:8])
script = skill / "scripts" / "progress.py"
metadata = yaml.safe_load((skill / 'SKILL.md').read_text(encoding="utf8").split("---")[1])
ui = yaml.safe_load((skill / "agents" / "openai.yaml").read_text(encoding="utf8"))["interface"]
assert metadata["name"] == skill.name and "$"+skill.name in ui["default_prompt"]
assert 25 <= len(ui["short_description"]) <= 64
links = 0
for doc in skill.rglob('*.md'):
    for ref in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf8")):
        target = (doc.parent / ref).resolve()
        assert target.is_relative_to(skill.resolve()) and target.is_file(), ref
        links += 1
print("Metadata and", links, "reference links verified")
course = '财务分析 测试'
def run(*args, success=True):
    result = subprocess.run([sys.executable, '-B', '-X', 'utf8', script, folder, *args],
                            capture_output=True, encoding='utf-8')
    assert (result.returncode == 0) == success, result
    return result.stdout
def show(c=course):
    return {row["考点"]:row for row in json.loads(run(c, "show"))["考点记录"]}
def add(result, note="模拟原题"):
    return run(course, "add", "ROE", result, note)
run(course,"show",success=False)
assert not folder.exists()
add("错", "分母用了期末数")
assert show()["ROE"]["待变式复测"] == "分母用了期末数"
for status in ("看答案", "跳过", "独立对"):
    add(status)
    assert show()["ROE"]["待变式复测"] == "分母用了期末数"
assert show()["ROE"]["独立答对次数"] == 1
run("其他课","add","ROE","变式独立对","模拟通过")
assert show("其他课")["ROE"]["记录数"] == 1
assert show()["ROE"]["记录数"] == 4
assert show("未学") == {}
add("提示后对","还需要提示")
assert show()["ROE"]["待变式复测"] == "还需要提示"
add("变式独立对")
assert show()["ROE"]["待变式复测"] is None
run(course,"add","ROA","部分","分子",)
assert show()["ROA"]["待变式复测"] == "分子" and show()["ROE"]["待变式复测"] is None
run(course,"add","ROE","未知","异常",success=False)
assert len(list(folder.glob("attempt-*.json"))) == 8
with (folder / "attempt-invalid.json").open("x",encoding="utf8") as file:
    file.write("{")
run(course,"show",success=False)
print("PASS - all outcomes, independent variants, course and topic isolation, input validation, damaged file detection.")
