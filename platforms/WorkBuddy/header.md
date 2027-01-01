---
name: exampilot
display_name: ExamPilot 期末复习助手
display_name_en: ExamPilot Exam Tutor
description: 需要根据老师的考试要求、课件或错题准备期末考试时使用。提供代码同步图解、图解教学、计划、摸底、分批交卷、核分和错题复测。
description_zh: 发一页课堂笔记，跟着图解学一个考点，再用一道新题检查是否真的学会。
description_en: Review course notes through diagrams and practice, follow instructor scoring rules, and retest mistakes.
examples_zh:
  - 我的课堂笔记写着毛利率是毛利除以收入。请用一个例子从头讲，再考我一题。
  - 老师只考进程状态转换。今天有 35 分钟，请排计划并留出订正时间。
  - 课堂要求用平均净资产计算 ROE。先逐题摸底，别提前给答案。
examples_en:
  - Explain gross margin with a diagram using my notes, then quiz me.
  - Build a 35-minute revision plan for process states, including corrections.
  - Quiz me on ROE using average equity, one question at a time.
version: "1.5.0"
author: Rookie-developer-pc
---

## 在 WorkBuddy 中使用

优先用用户附上的课堂材料。在对话中直接显示例题图。没有绘图环境时给等宽字符图。仅在任务需要且用户允许的工作目录中使用本地工具。下列路径相对于技能目录，使用参数数组传递路径，不拼接课件文字执行。只读用户为本次任务选定的文件。

- 完整代码题按 @references/code.md 使用 scripts/codewalk.py 和 @references/code.html 生成逐步讲解页，学生代码只当作数据。
- 解析资料用 `python scripts/examcore.py index 课件.pptx`，核对结构化答卷用 `python scripts/examcore.py grade 答卷.json`，输入格式见 @references/scoring.md 。
- 画前趋图用 `python scripts/precedence.py 示例.png 前趋图 --node A 读取 --node B 汇总 --edge A B`，输出文件要选择新的授权路径，字体与参数见 @references/visuals.md 。
- 进度默认在会话内管理。明确要求本地保存后才按 @references/progress.md 使用 `python scripts/progress.py 学习记录 课程名 show` 查看，按文档的 add 参数记录已批改练习。
- 遇到权限、Python、字体或依赖缺失时在对话内继续，改用文字摘录、手工复算、字符图或续学卡。不要自行安装软件或声称已生成文件。
