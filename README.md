# ExamPilot · 大学生期末复习助手

让 AI 按老师给出的范围和分值带你复习。发来一页讲义，就能从头听讲、排一份可以修改的计划，或先用三道题摸底。

**V1.0**　[复制教学指令](platforms/ChatGPT/项目指令.txt) · [下载 Skill ZIP](https://github.com/Rookie-developer-pc/ExamPilot/raw/v1.0/dist/university-exam-tutor-v1.0.zip) · [按平台设置](platforms/README.md) · [25 个测试场景](evaluation/25-cases.md)

## 用一道题试试

先打开上面的教学指令，复制全文到新对话。再发送这段课堂笔记。

> 操作系统课上，A 读取数据，B 核对收入、C 核对成本，都要等 A 完成。D 汇总要等 B 和 C。我基础比较弱，选 1，从头讲。最后给我一道练习。

![读取数据后，核对收入和核对成本可并行，两项完成后才能汇总](docs/前趋关系.png)

**为什么 D 还要等？** 顺着指向 D 的两条箭头看。收入核完了，成本还没核完，汇总仍然缺一项输入。B 和 C 可以并行，也可以先后完成。

<details>
<summary>追问「B 做完了，C 还没做完呢？」时的图解示例</summary>

![B 已完成，C 进行中，D 等待](docs/等待状态.png)

</details>

学完后默认一次只出一道新题。做错时先找出第一处影响结果的错误，再换一个条件复测。上图是随项目提供的示例，实际图形取决于客户端，也可以使用等宽字符图。

## 选一个平台

| 平台 | 推荐用法 | 验证情况 |
| --- | --- | --- |
| ChatGPT | 把[教学指令](platforms/ChatGPT/项目指令.txt)放进项目设置的「说明」 | 已保存、回读并试用 |
| DeepSeek | 在新对话里先发同一份指令，再发课程材料 | 通用文本方式，待实机验收 |
| Gemini | 新建 Gem，将指令粘贴到 Instructions 并保存 | 按官方入口适配，待实机验收 |
| Claude | 在 Skills 导入独立 Skill ZIP | 已检查包结构，待实机验收 |
| Kimi Work | 桌面端导入独立 Skill ZIP | 已检查包结构，待实机验收 |
| Codex | 使用 [university-exam-tutor](skills/university-exam-tutor) 目录 | 已试用，脚本通过本地测试 |

纯对话模式不需要 Python 或 API 密钥。它能复用教学规则，但粘贴文字不会自动运行仓库里的脚本。下载整个仓库后也可打开 [开始使用.html](开始使用.html) 一键复制指令。

## 按老师的规则组卷

> 只考毛利率，毛利率＝（收入－成本）÷收入。单选 3 题，每题 2 分，计算 2 题，每题 7 分。老师说满分 25 分，请出卷。

应先指出 **6 + 14 = 20 分，与 25 分相差 5 分**，等你核实后再出卷。没有老师评分细则的主观题仅给练习估分。

想分批交卷，可以说「先记录第 1 题选 A，等我最终交卷」。改选 B 后应只保留 B，交卷前不能透露正误。切换会话前索取[续学卡](platforms/Common/续学卡.txt)，带着资料到下一次对话。

## 本地工具与验证

- [本地工作台](docs/本地工作台.md) 可导入讲义、暂存答卷、核分并导出试卷。使用内置财务示例无需接入模型。常规自动组卷仅覆盖规则明确、各组等分且全答的题型。
- [25 个测试场景](evaluation/25-cases.md) 可检查模型是否遵循教学流程。下列程序测试覆盖本地功能，不能替代不同平台的实际对话测试。
- [V1.0 发布说明](CHANGELOG.md) 列出发行文件和使用边界。

在仓库根目录运行，推荐 Python 3.11 或更新版本。

```sh
python -m pip install -r app/requirements.txt PyYAML
python tests/test_skill.py
python tests/test_app.py
python tests/check_release.py
python skills/university-exam-tutor/scripts/examcore.py grade examples/财务小卷.json
```

最后一条使用模拟答卷，预期依次得到 2、0、6 分，合计 8/10。

**隐私提醒**　只分享有权使用的材料，先移除姓名、学号和成绩。请勿把课件、真实答卷、数据库或密钥提交到仓库。云端对话会将发送的内容交给所选平台处理。考试范围和正式成绩以任课教师为准。
