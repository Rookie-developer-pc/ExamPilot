<p align="center"><img src="docs/plane.svg" width="58" alt=""></p>

<h1 align="center">ExamPilot · 期末复习助手</h1>

<p align="center"><strong>把一页课件变成一节能听懂、能动手、能查出错因的复习课。</strong></p>

<p align="center"><a href="https://rookie-developer-pc.github.io/ExamPilot/"><strong>先做一道题 ↗</strong></a>　·　<a href="https://rookie-developer-pc.github.io/ExamPilot/#start">选择你的 AI</a>　·　<a href="https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-WorkBuddy-v1.1.zip">下载 WorkBuddy 版</a>　·　<a href="platforms/README.md">安装指南</a></p>

[![点图试做毛利率小测。网站无需注册或上传课件。](docs/preview.png)](https://rookie-developer-pc.github.io/ExamPilot/)

## 明天考试，今晚只剩 35 分钟

把老师划的重点或一道错题发给 ExamPilot，告诉它你卡在哪里。它会先看你这次要考什么，再陪你练到能独立做出一道新题。

| 你现在的情况 | 发给 ExamPilot | 接下来会发生什么 |
| --- | --- | --- |
| 这章没听懂 | **1，从头讲。** 我看不懂图里的两条箭头。 | 先看一幅例题图，跟着读图，再独立做一道新题。 |
| 课件太多来不及 | **2，排计划。** 只剩 35 分钟，跳过定义。 | 按老师的范围安排任务，留出订正时间。中途可以改。 |
| 看答案觉得都会 | **3，先摸底。** 一次问我一道，先别说答案。 | 默认三道短题。猜对也会再核实，错在哪一步就换题练哪一步。 |

**手边没课件？** [用网页上的模拟笔记开始](https://rookie-developer-pc.github.io/ExamPilot/#start)。选择一个平台和学习方式，复制后粘贴到自己的 AI 里。无需配置 API 密钥。

## 看一段图解课

> **学生**　操作系统的前趋图没听懂。为什么两个任务可以一起做，汇总却得等？

**ExamPilot**　把它想成做一张报表。A 读完账单，B 就能核对收入，C 也能核对成本。B 和 C 互相不依赖，所以可以并行，先后完成也可以。

![读取后，核对收入和核对成本可以并行](docs/前趋关系.png)

<details>
<summary><strong>收入已经核对完了，为什么还不能汇总？点开看第二张图</strong></summary>

看指向 D 的两条箭头。收入到齐了，成本还在核对，D 缺少一项输入。必须等 B、C 两边都完成。

![B 已完成，C 进行中，D 等待](docs/等待状态.png)

**轮到你了。** 把汇总改成“只生成收入明细”，只需要 B 的结果。C 没结束时，新任务可以开始吗？

</details>

以上为教学示例。实际图形取决于客户端。没有绘图工具时会尝试用等宽字符图解释。

## 它会发现老师的题型表少了 5 分吗？

> 只考毛利率。单选 3 题，每题 2 分，计算 2 题，每题 7 分，满分 25 分。按老师的要求出卷。

**先核对再出卷。** 3 × 2 ＋ 2 × 7 ＝ 20 分，和 25 分相差 5 分。ExamPilot 应先请你确认遗漏的分值，避免偷偷补题或换成百分制。

**可以分批交卷。** 说「先记录第 1 题选 A，等我交完再批」，中途改选 B 就以 B 为准。交卷前不提示对错。换对话前可索取[续学卡](platforms/Common/续学卡.txt)。没有老师评分细则的主观题只给练习估分。

## 选一个平台

| 平台 | 推荐用法 | 本次验证范围 |
| --- | --- | --- |
| WorkBuddy | [专用 ZIP](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-WorkBuddy-v1.1.zip) → 技能 → 添加技能 → 上传技能 | 包结构、绘图、核分与进度脚本已验，客户端导入待验证 |
| ChatGPT | 在项目「说明」粘贴[教学指令](platforms/ChatGPT/项目指令.txt) | 教学指令已试用，另附插件包 |
| DeepSeek | 新对话先发通用指令和课堂笔记 | 网页复制已验，模型表现待实测 |
| Gemini | 保存为 Gem，或在新对话粘贴通用指令 | 网页复制已验，模型表现待实测 |
| Claude、Kimi Work | 从技能入口导入[独立 Skill 包](https://rookie-developer-pc.github.io/ExamPilot/downloads/university-exam-tutor-v1.1.zip) | 包结构已验，客户端导入待验证 |
| Codex | 安装 [university-exam-tutor](skills/university-exam-tutor)，用 `$university-exam-tutor` 调用 | 已试用，脚本通过本地测试 |

[按平台查看完整步骤](platforms/README.md) · [下载通用教学指令](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot.txt) · [V1.1 发布说明](CHANGELOG.md)

## 想找朋友试用？

直接发 **https://rookie-developer-pc.github.io/ExamPilot/** 或转发[这张二维码](docs/ExamPilot-QR.png)。第一轮不用做完 25 个测试。

1. 先在网页答一道题，看看换题后能不能做对。
2. 在自己的 AI 里用一个模拟场景，再换成手边的一页笔记。观察它会不会提前说答案。
3. 在页面底部选择下次还愿不愿意用，写下最有帮助或最卡的一步，复制后私发给邀请人。

网页上的例题按预设逻辑判分，正式对话在所选 AI 平台进行。网页没有答卷收集接口，也不会自动发送反馈。

<details>
<summary><strong>开发者与进阶用户 · 本地工作台、测试和打包</strong></summary>

- [本地工作台](docs/本地工作台.md) 可导入讲义、暂存答卷、核分并导出试卷。使用内置财务示例无需接入模型。常规自动组卷仅覆盖规则明确、各组等分且全答的题型。
- [25 个测试场景](evaluation/25-cases.md) 可检查模型是否遵循教学流程。下列程序测试覆盖本地功能，不能替代不同平台的实际对话测试。
- 在有 Playwright 和 Chromium 的 Node.js 环境运行 `node tests/site.cjs`，也可追加本机浏览器可执行文件路径。发布包使用 `python tests/check_release.py --build` 生成，已有包只校验，不覆盖。

在仓库根目录运行，推荐 Python 3.11 或更新版本。

```sh
python -m pip install -r app/requirements.txt PyYAML
python tests/test_skill.py
python tests/test_app.py
python tests/check_release.py
python skills/university-exam-tutor/scripts/examcore.py grade examples/财务小卷.json
```

最后一条使用模拟答卷，预期依次得到 2、0、6 分，合计 8/10。

</details>

**隐私提醒**　只分享有权使用的材料，先移除姓名、学号和成绩。请勿把课件、真实答卷、数据库或密钥提交到仓库。云端对话会将发送的内容交给所选平台处理。考试范围和正式成绩以任课教师为准。
