# 选择复习功能和 AI 平台

[打开免注册体验页](https://rookie-developer-pc.github.io/ExamPilot/)，选择图解教学、复习计划、考前摸底、模拟考试、错题复测或考前速记，再选一个平台。可以输入自己的科目和要求，或选择「用例题试试」。点击「复制提问，看下一步」后，由你在目标平台的新对话里粘贴发送，课件也请在那里添加。网页不会代发。

手机里已经装了 AI 应用时，点「只复制」，再切换应用。浏览器禁止自动复制时可手动全选。Harness、WorkBuddy 和 Codex 使用复制模式，请自己切换客户端。安装技能属于可选项。

## 复制指令与安装 Skill

粘贴是本次对话的教学约定，不会注册插件。手机聊天也可粘贴。安装包包含说明、参考材料与可选脚本，需要平台有对应的加载能力。能否运行脚本取决于客户端与授权。不能把一个平台的 ZIP 默认当成另一平台的插件。

## DeepSeek Harness 桌面版

- **无需安装**　[选 Harness](https://rookie-developer-pc.github.io/ExamPilot/#harness)，点「用例题试试」和「复制提问，看下一步」，在新会话粘贴发送。指令会要求只用本轮消息、不搜工作区、不调用插件。文字要求不等同于系统级权限隔离。若提示安装或扫描，请停止并检查是否复制了整段。
- **检查教学效果**　模拟的前趋图要能看出 B、C 都等 A，D 等 B 和 C。助手应讲清允许并行，再出一道不附答案的新题。未给课件时应等待相关材料。
- **可选的目录安装**　若确实需要本地技能，按[官方文件系统说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.zh.md)检查客户端启用的技能目录。可将独立 Skill 解压到项目的 `.agents/skills/`，检查 `.agents/skills/university-exam-tutor/SKILL.md`，保留 references 与 scripts。请在技能列表里核实加载，不覆盖已有文件。这是目录式技能，不是 DSH 原生插件包。未进行各版本安装验收。

## 豆包

选择豆包，复制后在新对话粘贴。浏览器若要求登录，可直接切换到已登录的 App。

通用指令能复用教学流程，不会自动运行仓库里的 Python 脚本。

## WorkBuddy 桌面端

### 已经装过旧版

打开 [固定下载入口](https://exampilot.bot.cd/#downloads) 或 [最新 GitHub 发布](https://github.com/Rookie-developer-pc/ExamPilot/releases/latest)，选择 WorkBuddy 专用 ZIP。旧版手动安装的包没有联网检查版本的逻辑，不能依靠在对话里引用技能更新。请先备份个人改动，再按下方步骤导入新版。若客户端提示同名，请按界面提供的更新选项操作。保留原包和个人改动，避免同时启用两份同名技能。

### 在 WorkBuddy 里直接讲代码

安装后新建对话，选中 ExamPilot，试发以下示例。

> 请使用 ExamPilot 的随包资源，逐行讲解 int main(){int a[]={5,2,4};int t=a[0];a[0]=a[1];a[1]=t;return a[0];} 。生成一份可以单步、回退的离线 HTML，说明为什么中途数组出现两个 2。

包内包括 references/code.html 和 scripts/codewalk.py。生成文件需要本地 Python 3 和工作目录写权限。没有 Python 时可直接在浏览器打开包内的 code.html，点「换代码 / 改输入」，粘贴上述代码并清空测试输入。确认数组从 [5,2,4] 变到 [2,2,4] 再到 [2,5,4]。播放器无需连接 ExamPilot 网站，WorkBuddy 对话本身仍受客户端模型和网络条件影响。没有文件工具时会用逐行状态表讲解。

### 导入并试用

1. 下载 [ExamPilot WorkBuddy 专用包](https://rookie-developer-pc.github.io/ExamPilot/downloads/ExamPilot-WorkBuddy-v1.5.zip)。保持 ZIP 格式，勿选仓库源码或 ChatGPT 插件包。
2. 在左侧「专家·技能·连接器」进入「技能」，选择「添加技能 → 上传技能」，选中 ZIP。到「已安装」检查 ExamPilot 是否启用。[官方导入说明](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)
3. 在新对话里选择 ExamPilot，发送「老师只考毛利率。收入 80 万元，成本 60 万元，毛利率等于毛利除以收入。选 1，从头讲，再给我一道题。」
4. 应看到收入拆分、25% 的计算和一道不附答案的新题。再说「我猜是三分之一」，看它会不会结合新题核对分母。别把猜中的结果算作掌握。

包内的 exampilot 目录含 SKILL.md、五份参考资料与三个可选脚本。元数据按[官方开发规范](https://open.workbuddy.cn/docs/skill)生成，未上架技能市场。客户端环境和权限可能不同。未能导入时，记录版本和错误提示，改用[通用教学指令](ChatGPT/项目指令.txt)。运行 Python 脚本前检查文件和授权目录，PNG 需要 Pillow 和中文字体。只用对话时无需安装依赖。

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

另附 [ChatGPT 插件包](../dist/ExamPilot-ChatGPT-v1.5.zip)，仅供有插件 ZIP 导入入口的客户端试用。该包带有 plugin.json，未进行账号端安装验证。已经使用项目指令时无需重复导入。

## Claude 与 Kimi Work

下载 [独立 Skill ZIP](../dist/university-exam-tutor-v1.5.zip)，保留内部目录。不要上传 GitHub 的整仓源码包。

- **Claude**　若账号允许使用技能，在 Customize → Skills 中选择上传自定义技能，上传 ZIP 后启用。代码运行和文件工具受账号权限限制。[Claude 官方说明](https://support.claude.com/en/articles/12512180-use-skills-in-claude)
- **Kimi Work**　桌面端通过技能入口导入 ZIP 并启用。看不到技能上传入口时，先用通用对话方式。[Kimi 官方说明](https://www.kimi.com/features/skills)

## Codex

解压独立 Skill ZIP，或复制仓库里的 [university-exam-tutor](../skills/university-exam-tutor) 整个文件夹，放进目标项目的 `.agents/skills/`，让 `.agents/skills/university-exam-tutor/SKILL.md` 可读。保留 references、agents 和 scripts。已有同名目录时先核对版本，避免覆盖。重新打开会话后输入 `$university-exam-tutor` 和学习需求。使用本地脚本时按仓库首页安装依赖。中文 PNG 还需要中文字体。

## 如何判断是否生效

先试 [T01、T07、T21 至 T23](../evaluation/25-cases.md)。分别检查缺资料时能否等待、依赖关系是否给出可见图、暂存时是否泄题、改答后能否得到 8/10。无法出图时应显示字符图，无法写文件时应给出可复制的内容。请勿用某一个平台的测试代替其他平台的验收。
