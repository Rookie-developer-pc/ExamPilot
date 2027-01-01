# 代码同步图解 · V1.5

直接在浏览器打开 [播放器](../../docs/code.html)。点击「换代码 / 改输入」，粘贴完整函数或程序，点击「生成图解」。步骤条可拖动，方向键可以前后移动，空格播放或暂停。查看 [支持的输入、限制和 AI 推演格式](../../skills/university-exam-tutor/references/code.md)。

## 验证

在仓库根目录运行。构建和验证复用项目的 Python、PyYAML、Node.js、Playwright 和 Chromium 环境。播放器单独使用只需要现代浏览器。

```text
python web/code/assemble.py --build
node tests/trace.cjs
python tests/check_release.py --build
python tests/test_skill.py
python tests/test_app.py
python web/v15/build.py work/check15
python web/v15/build.py work/pages15 --github
node tests/codewalk.cjs <Chromium可执行文件> work/check15/site/code.html
node web/v15/test.cjs <Chromium可执行文件> work/check15
```

- 播放器的模板、模拟器和交互源码在 web/code 目录。assemble.py 校验随 Skill 打包的单文件与源码一致。打包器和发布脚本只创建新文件或核对已有文件。迭代时对比已有内容，并给新发布包选择新版本号和空目录。
- V1.5 复用 V1.4 的页面模板与按需播放视频。首页只增加入口，加载时不请求播放器资源。浏览器中打开普通版时单独进入 code.html，单文件离线版则在本地弹窗中载入，关闭后返回原来的复习任务。
- tests/trace.cjs 覆盖 363 组冒泡排序数据、交换中间值、完整程序、作用域、递归、短路与异常。tests/codewalk.cjs 验证编辑、上一步、跳步、自动播放、图片下载、四个样例和自定义 JSON。web/v15/test.cjs 检查 108 种原有任务组合以及离线嵌入。
- 学生代码不会交给 eval、系统编译器、外部服务或 AI。只有学生主动复制请求并在 AI 里粘贴发送，才会把代码交给该平台。导出的 HTML 含完整源代码与输入，分享前检查隐私。
