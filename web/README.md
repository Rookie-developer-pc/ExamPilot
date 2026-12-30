# 网页 V1.4

当前首页、视频与离线版请按 [V1.4 说明](v14/README.md) 构建和验证。旧版脚本保留作历史参考，不用于生成 V1.4 首页。

## V1.3 历史发布流程

首页模板在 web/home.html，纯文字模板在 web/lite.html。教学约束与六种任务在 web/teaching.js。首页交互与样式分别在 docs/site.js、docs/style.css。通用项目长指令与网页短指令各自维护。不要把反馈记录放到 docs。

在干净目录构建新版本，先更新版本号、安装包清单和预览图。已存在的不同文件会触发校验失败，发布前先比较并保留原件。运行 `python tests/check_release.py --build` 和 `python tests/build_offline.py --build --edge 输出目录`。GitHub Pages 的入口和二维码指向项目子路径，EdgeOne 的发布 ZIP 使用独立域名。直接上传只用输出目录内的 ExamPilot-EdgeOne-v1.3.zip。两站各自发布。

安装 Node.js、Playwright 和 Chromium 后运行 `node tests/site.cjs 浏览器路径`。附加第三个参数（输出目录下的 site 路径）可测另一份发布包。外部 AI 请求被拦截，剪贴板模拟成功和拒绝。核对 108 种组合、四种宽度、预览、资料隔离、纯文字版和离线文件。真实模型的教学质量需要额外验证。

性能对比运行 `node tests/performance.cjs 浏览器路径 上一版站点目录 本版站点目录`。每个页面用 5 个新浏览器上下文，按请求分别模拟 180 毫秒延迟和 100 KB/s 传输，资源可并行，记录 DOMContentLoaded 结束时间中位数。模拟值不能代表真实校园网或微信。

验证真实用户体验时，用没有本地安装的设备，在新对话中粘贴整段并发送。检查没有请求工具或安装，没有读取旧课件，图解后只留一道无答案练习。用自带资料模式再试一次。若链接被拦截，停止分发并通过腾讯网址安全中心申请复核。
