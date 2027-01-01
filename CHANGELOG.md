# ExamPilot V1.5 · 代码同步图解

- [代码同步图解](https://exampilot.bot.cd/code.html) 支持更换 C 程序与输入、逐步高亮、回看、自动播放和保存本步图片。含冒泡排序、二分查找、递归和完整程序示例。
- 首页、纯文字版、离线版均提供独立入口。无须登录或安装。普通聊天以逐行状态表讲解，能输出文件的 Skill 可交付独立 HTML。其他语言可用标明未执行的人工推演 JSON。
- [适用范围与测试方法](web/v15/README.md) · [独立 Skill](dist/university-exam-tutor-v1.5.zip) · [WorkBuddy](dist/ExamPilot-WorkBuddy-v1.5.zip) · [ChatGPT](dist/ExamPilot-ChatGPT-v1.5.zip)

# ExamPilot V1.4

- [打开网站](https://exampilot.bot.cd/)或[看 34 秒演示](https://rookie-developer-pc.github.io/ExamPilot/#guide)。视频按需加载，附文字步骤。复制后可以从第 11 秒回看粘贴操作。
- 首页用常见复习困惑介绍六个任务。先展示四个常用 AI，另五个平台在「更多 AI 和桌面工具」中。
- 复制后提示新建对话、粘贴、附资料和发送。保留「只复制」和网页平台的「复制并打开」。[离线版](docs/downloads/ExamPilot-Offline-v1.4.html)内嵌教程。
- 本次更新针对网页，教学规则和 Skill 安装包沿用 V1.3。没有新增跟踪或聊天收集。[构建与验证](web/v14/README.md)。

# ExamPilot V1.3

- 首页内联界面与核心教学指令，二维码按需加载，增加纯文字版。默认先用一份模拟例题，也可换自己的资料。
- 新增 DeepSeek Harness 免安装入口。桌面端可直接复制，移动端说明粘贴与安装的区别。复制失败时提供手动选择文字。
- 支持六种任务、九个平台、例题与自带材料。更新原有三个安装包及离线版。无新增服务端数据收集。
- [测试方法和发布说明](web/README.md)。微信风险提示仍需由平台审核。

# ExamPilot V1.2

- [在线试用](https://rookie-developer-pc.github.io/ExamPilot/)可选六个复习任务、八个 AI 入口。每个任务可用配套例题或自己的资料。复制成功再跳转，复制受限时可手动继续。
- 新增豆包入口和[单文件离线版](docs/downloads/ExamPilot-Offline-v1.2.html)。保留毛利率两轮练习与分享二维码。
- 学生页移除反馈表单。邀请人私下征得同意后，在[本地工具](evaluation/反馈整理.html)逐条录入去标识意见。支持分类、频次、复测建议、撤回、备份与恢复。不会读取第三方聊天或自动更新 Skill。
- 更新独立 Skill、WorkBuddy 包与 ChatGPT 插件。网页自动化覆盖 96 条模拟跳转路径与四种屏宽，未代替真实平台账号实测。

# ExamPilot V1.1

- 增加 [WorkBuddy 专用包](dist/ExamPilot-WorkBuddy-v1.1.zip)，含中英文技能介绍、使用示例和参考文件。已解压测试三个脚本，尚未在 WorkBuddy 客户端验收。
- 新增[免注册试用页](https://rookie-developer-pc.github.io/ExamPilot/)与[分享二维码](docs/ExamPilot-QR.png)。页面支持两轮毛利率图解练习、七个平台、三种学习方式和手动复制反馈。
- 更新首页与[平台指南](platforms/README.md)，保留 V1.0 原版下载。通用教学指令沿用已试用的版本。
- 发布包另有 [独立 Skill ZIP](dist/university-exam-tutor-v1.1.zip) 和 [ChatGPT 插件 ZIP](dist/ExamPilot-ChatGPT-v1.1.zip)。不同客户端的附件读取、绘图和持久化能力需分别测试。

# ExamPilot V1.0

首个 GitHub 发行版，标签 `v1.0`。插件清单采用三段版本号 `1.0.0`。

- 从头讲解、可调整计划和三题摸底共用同一套资料检查规则。
- 增加图解、老师分值复核、分批交卷、错因复测和续学卡。
- 提供通用对话指令、独立 Skill ZIP、可选的 ChatGPT 插件 ZIP，以及本地工作台。
- 提供 25 个模拟测试场景。示例数据均供学习与验收使用。

[平台设置与限制](platforms/README.md) · [教学指令](platforms/ChatGPT/项目指令.txt) · [Skill ZIP](dist/university-exam-tutor-v1.0.zip) · [插件 ZIP](dist/ExamPilot-ChatGPT-v1.0.zip)
