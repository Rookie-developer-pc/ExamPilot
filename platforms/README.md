# 选择适合你的安装方式

## DeepSeek 普通聊天

1. 打开[教学指令原文](ChatGPT/项目指令.txt)，复制全文。文件夹名为 ChatGPT，正文也适用于普通聊天。
2. 在 [DeepSeek](https://chat.deepseek.com/) 新建对话，先粘贴并发送指令，再发一页笔记或题目。可把示例中的数字替换为老师给出的值。
3. 输入「本次只考毛利率，收入 80 万元、成本 60 万元，毛利率＝毛利÷收入。选 1，从头讲，再出一道练习」。应算出 25%，练习不附答案。
4. 换会话时重新提供指令、[续学卡](Common/续学卡.txt)和必要材料。这里使用文字指令，不要求网页能导入 ZIP。若自行使用 [DeepSeek API](https://api-docs.deepseek.com/guides/multi_round_chat/)，需要由应用管理并回传上下文。

## Gemini 网页版

打开 [Gemini](https://gemini.google.com/)，在 Gems 中新建 Gem，命名为 ExamPilot。将[教学指令](ChatGPT/项目指令.txt)粘贴到 Instructions，保存后进入该 Gem 开始聊天。需要复用的已脱敏课程材料可加入 Knowledge。建议每门课单独配置。未看到 Gems 入口时也可直接在普通聊天中先贴指令。

测试时只发「我要复习操作系统」。还没提供任何材料时，应看到三个学习入口和简短的资料请求。[Google 的 Gems 使用说明](https://support.google.com/gemini/answer/15146780)

## ChatGPT

新建项目，在右上角的「项目设置」里展开「说明」或「项目指令」。粘贴[教学指令](ChatGPT/项目指令.txt)，保存后在项目里新建聊天。若只能使用普通聊天，按 DeepSeek 的文字流程操作。项目对话不会自动读取本地程序。[ChatGPT 项目说明](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)

另附 [ChatGPT 插件包](../dist/ExamPilot-ChatGPT-v1.0.zip)，仅供有插件 ZIP 导入入口的客户端试用。该包带有 plugin.json，未进行账号端安装验证。已经使用项目指令时无需重复导入。

## Claude 与 Kimi Work

下载 [独立 Skill ZIP](../dist/university-exam-tutor-v1.0.zip)，保留内部目录。不要上传 GitHub 的整仓源码包。

- **Claude**　若账号允许使用技能，在 Customize → Skills 中选择上传自定义技能，上传 ZIP 后启用。代码运行和文件工具受账号权限限制。[Claude 官方说明](https://support.claude.com/en/articles/12512180-use-skills-in-claude)
- **Kimi Work**　桌面端通过技能入口导入 ZIP 并启用。看不到技能上传入口时，先用通用对话方式。[Kimi 官方说明](https://www.kimi.com/features/skills)

## Codex

解压独立 Skill ZIP，或复制仓库里的 [university-exam-tutor](../skills/university-exam-tutor) 整个文件夹，放进目标项目的 `.agents/skills/`，让 `.agents/skills/university-exam-tutor/SKILL.md` 可读。保留 references、agents 和 scripts。已有同名目录时先核对版本，避免覆盖。重新打开会话后输入 `$university-exam-tutor` 和学习需求。使用本地脚本时按仓库首页安装依赖。中文 PNG 还需要中文字体。

## 如何判断是否生效

先试 [T01、T07、T21 至 T23](../evaluation/25-cases.md)。分别检查缺资料时能否等待、依赖关系是否给出可见图、暂存时是否泄题、改答后能否得到 8/10。无法出图时应显示字符图，无法写文件时应给出可复制的内容。请勿用某一个平台的测试代替其他平台的验收。
