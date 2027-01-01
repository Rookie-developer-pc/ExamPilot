<p align="center"><img src="docs/plane.svg" width="58" alt=""></p>

<h1 align="center">ExamPilot · 期末复习助手</h1>

<p align="center"><strong>把一页课件变成一节能听懂、能动手、能查出错因的复习课。</strong></p>

<p align="center"><a href="https://exampilot.bot.cd/"><strong>打开 ExamPilot ↗</strong></a>　·　<a href="https://rookie-developer-pc.github.io/ExamPilot/#guide">看 34 秒操作演示</a>　·　<a href="https://rookie-developer-pc.github.io/ExamPilot/#practice">先练一道题</a>　·　<a href="https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-WorkBuddy-v1.5.zip">下载 WorkBuddy 版</a>　·　<a href="platforms/README.md">安装指南</a></p>

[![六个复习任务，九个 AI 入口。点图开始。](docs/preview-v1.4.png)](https://rookie-developer-pc.github.io/ExamPilot/)

[纯文字版](https://rookie-developer-pc.github.io/ExamPilot/lite.html)　·　[直接选 DeepSeek Harness](https://rookie-developer-pc.github.io/ExamPilot/#harness)　·　[可复制的教学文字](docs/downloads/ExamPilot-Chat-v1.5.txt)

## 代码题怎么读 · V1.5

[在线打开代码同步图解](https://exampilot.bot.cd/code.html) 或下载 [单文件播放器](docs/code.html)，点「下一步」走到第 9 步。数组变成了 [2, 2, 4]，原来的 5 去了哪里？看一眼 temp，再走一步就能看见它回到数组。点「换代码 / 改输入」可以换成自己的完整 C 程序。

支持常见整数运算、一维数组、循环和递归。其他语言可以导入人工推演，界面会标记未执行。[查看输入格式与使用限制](skills/university-exam-tutor/references/code.md) · [本地版安装包和测试方法](CHANGELOG.md)

## 三步开始，不用安装

1. 选「这章没听懂」等任务，再选常用的 AI。第一次可以用自带例题。Harness、WorkBuddy 和 Codex 在「更多 AI 和桌面工具」里。
2. 点「复制提问，看下一步」。已经写好的提问会复制到剪贴板。打开 AI 的新对话，手机长按输入框选择「粘贴」，电脑按 Ctrl + V，Mac 按 ⌘ + V。
3. 使用例题可直接发送。用自己的资料时，先在 AI 对话中附上一页脱敏课件或题目。找不到粘贴位置时，点「看粘贴演示」从第 11 秒开始看。

[GitHub Pages 备用入口](https://rookie-developer-pc.github.io/ExamPilot/) · [直接看视频](https://rookie-developer-pc.github.io/ExamPilot/guide-v1.4.mp4) · 网页与三个安装包均为 V1.5。旧版 ZIP 用户请从 [安装与下载](https://exampilot.bot.cd/#downloads) 手动更新。

网页免费，无需 API 密钥，不把输入放进跳转网址。第三方平台可能需要登录或有额度限制。浏览器不允许复制时可手动全选。若看到安全拦截，请停止访问，向邀请人反馈。网络不稳定时有[单文件离线版](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-Offline-v1.5.html)。离线可组装指令、练样题，在线 AI 对话仍需联网。

## 明天考试，今晚只剩 35 分钟

把老师划的重点或一道错题发给 ExamPilot，告诉它你卡在哪里。它会先看你这次要考什么，再陪你练到能独立做出一道新题。

| 你现在的情况 | 发给 ExamPilot | 接下来会发生什么 |
| --- | --- | --- |
| 这章没听懂 | **1，从头讲。** 我看不懂图里的两条箭头。 | 先看一幅例题图，跟着读图，再独立做一道新题。 |
| 课件太多来不及 | **2，排计划。** 只剩 35 分钟，跳过定义。 | 按老师的范围安排任务，留出订正时间。中途可以改。 |
| 看答案觉得都会 | **3，先摸底。** 一次问我一道，先别说答案。 | 默认三道短题。猜对也会再核实，错在哪一步就换题练哪一步。 |
| 想按老师的要求练 | **模拟考试。** 单选 3 题各 2 分，计算 2 题各 7 分。 | 先核对 20 分的总分，分批记录作答，交卷再批。 |
| 同类题反复错 | **错题复测。** 算净资产收益率，我只用了期末数。 | 带上原题和原答，先定位偏差，再换条件验证。 |
| 进考场前只剩 10 分钟 | **考前速记。** 只整理笔记中的易混公式。 | 做一页要点，列出使用条件、易错点与自检方法。 |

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

**复制的是当前对话的教学规则。** 在手机豆包、网页版 DeepSeek、桌面 DeepSeek Harness 都可尝试。复制不会安装 Skill，不附带代码执行或进度文件。支持技能的平台可另外安装对应包，是否调用与能够使用的工具取决于平台和权限。九个入口中 Harness、WorkBuddy 与 Codex 直接复制，不自动启动桌面应用。

| 平台 | 推荐用法 | 本次验证范围 |
| --- | --- | --- |
| DeepSeek Harness | 选择专用入口，在新对话里粘贴整段。不要只发「调用 ExamPilot」 | 免安装指令已测，真实模型表现待测 |
| WorkBuddy | [专用 ZIP](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-WorkBuddy-v1.5.zip) → 技能 → 添加技能 → 上传技能 | 已从本机技能目录生成离线图解。上传入口以客户端为准 |
| ChatGPT | 在项目「说明」粘贴[教学指令](platforms/ChatGPT/项目指令.txt) | 教学指令已试用，另附插件包 |
| DeepSeek、豆包、Kimi | 新对话先发通用指令和课堂笔记 | 网页复制已验，模型表现待实测 |
| Gemini | 保存为 Gem，或在新对话粘贴通用指令 | 网页复制已验，模型表现待实测 |
| Claude、Kimi Work | 从技能入口导入[独立 Skill 包](https://rookie-developer-pc.github.io/ExamPilot/downloads/university-exam-tutor-v1.5.zip) | 包结构已验，客户端导入待验证 |
| Codex | 安装 [university-exam-tutor](skills/university-exam-tutor)，用 `$university-exam-tutor` 调用 | 已试用，脚本通过本地测试 |

[按平台查看完整步骤](platforms/README.md) · [下载通用教学指令](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot.txt) · [V1.5 发布说明](CHANGELOG.md)

## 想找朋友试用？

发 [试用链接](https://rookie-developer-pc.github.io/ExamPilot/) 或[二维码](docs/ExamPilot-QR.png) 即可。建议每位朋友任选一个任务。试完后私下问一句「哪一步最有帮助，或者哪里最卡？」学生页面没有问卷，不读取对话，也不会自动上报。

### 整理人如何跟进

1. 先征得对方明确同意，说明只把这条意见去掉身份信息后保存在本地，用于改进。未获同意就不录入。不要复制整段聊天、课件、姓名或成绩。
2. 在电脑上用浏览器打开仓库中的[本地反馈整理工具](evaluation/反馈整理.html)（下载原文件后打开）。逐条确认授权，填入简短复述。工具按关键词归类，可以人工纠正。简单检查无法识别所有个人信息。
3. 关闭前导出 JSON 备份，下次打开空白工具再导入。CSV 含去标识明细，Markdown 汇总只含统计和复测建议。所有导出文件请留在私人目录。撤回时移除对应条目，更新备份并妥善处理旧副本。
4. 条数不等于人数。按分类核实高频问题，优先复现提前泄题、核分错误或入口不可用，再决定是否改动 Skill。工具不会训练模型或自动改写规则。

<details>
<summary><strong>开发者与进阶用户 · 本地工作台、测试和打包</strong></summary>

- [本地工作台](docs/本地工作台.md) 可导入讲义、暂存答卷、核分并导出试卷。使用内置财务示例无需接入模型。常规自动组卷仅覆盖规则明确、各组等分且全答的题型。
- [25 个测试场景](evaluation/25-cases.md) 可检查模型是否遵循教学流程。下列程序测试覆盖本地功能，不能替代不同平台的实际对话测试。
- 在有 Playwright 和 Chromium 的 Node.js 环境运行 [V1.5 网页测试](web/v15/README.md)。发布包使用 `python tests/check_release.py --build` 生成，已有包只校验，不覆盖。

使用 Python 3.11 或更新版本在仓库根目录运行。网页维护与打包详见 [发布说明](web/README.md)。

```sh
python -m pip install -r app/requirements.txt PyYAML reportlab Pillow
python tests/test_skill.py
python tests/test_app.py
python tests/check_release.py
python web/v14/build.py work/pages14 --github
# 参照 web/v14/README.md 运行浏览器测试
node tests/feedback.cjs
python skills/university-exam-tutor/scripts/examcore.py grade examples/财务小卷.json
```

最后一条使用模拟答卷，预期依次得到 2、0、6 分，合计 8/10。

</details>

**隐私提醒**　只分享有权使用的材料，先移除姓名、学号和成绩。请勿把课件、真实答卷、数据库或密钥提交到仓库。云端对话会将发送的内容交给所选平台处理。考试范围和正式成绩以任课教师为准。
