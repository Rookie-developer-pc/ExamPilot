# ExamPilot 网页 V1.4

本目录是独立预览源码。V1.3 的教学规则、Skill 安装包、站内小测和发布目录保留。构建目录必须为空或与本次构建内容完全相同。普通网页按需加载视频，离线 HTML 内嵌视频和安装文件。只发布构建产物，不上传原片、测试记录、浏览器配置或学生资料。

## 本地构建

在仓库根目录使用 Python 3 和装有 Playwright 的 Node.js。EdgeOne 二维码使用 web/v14/edge-qr.png，GitHub Pages 使用 docs 中的二维码。两个网站分享的地址不同。

```powershell
python web/v14/build.py work/edge14
python web/v14/build.py work/pages14 --github
node web/v14/test.cjs "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" work/edge14
```

用浏览器打开输出目录里的 site/index.html。#guide 为操作视频，#harness 直接选中桌面端。外部跳转在自动化测试中被拦截，剪贴板模拟成功和拒绝。

## 重新剪辑

原片由作者提供，保存在本地工作目录 work/video14/original.mp4。视频渲染需要 Pillow、imageio-ffmpeg 和微软雅黑字体。已有成片可以直接用于构建。重新剪辑时使用新的输出路径。

```powershell
python web/v14/build.py work/newshots --draft
node web/v14/shots.cjs "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" work/newshots
python web/v14/film.py work/video14/original.mp4 work/newshots work/new-guide.mp4
```

前 11 秒用网页截图演示选任务、选豆包和复制。第 11 秒起演示切换应用、长按、粘贴、附图和发送。AI 输入框为示意，实际按钮位置依平台而异。第 22 至 32 秒保留原片第 9 至 19 秒的 AVL 图解，最后回到复习入口。音效均取自原片。若改动手机布局，需要同步复核点击位置、屏幕标注、时间点和截图。
