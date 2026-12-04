# MotionForge 快速开始

## 环境要求
- Node.js 22.19 或更高版本。
- FFmpeg（需能在同一终端找到 ffmpeg 和 ffprobe）。
- 可访问 npm registry 与 GSAP CDN 的网络。

## 安装与自检
在仓库根目录执行：

~~~bash
npm install
npm test
npm run doctor
npm run lint:video
npm run check:visual
~~~

## 预览
~~~bash
npm run preview
~~~
使用 HyperFrames CLI 实际输出的 Studio URL，不要直接把 index.html 当作 Studio 预览页。

## 渲染 MP4
~~~bash
npm run render:draft
npm run render
~~~
视频输出至仓库根目录的 `outputs/`。预览、视觉检查和渲染命令会自动调用 FFmpeg 生成 54 秒原创氛围音乐，音频文件位于 `projects/math-angle/assets/ambient-bed.mp3`（已加入 Git 忽略规则）。

## Windows
安装 Node.js 22.19+。安装 FFmpeg，并将同时包含 ffmpeg.exe、ffprobe.exe 的 bin 目录加入 PATH。重新打开 PowerShell，再执行上述 npm 命令。

## 云端验证
推送 main 或创建 PR 后，GitHub Actions 会运行 Node 测试、HyperFrames doctor、lint、浏览器视觉/运动检查和 MP4 草稿渲染。成功后在 Actions 运行记录的 Artifacts 下载 `motionforge-math-angle-mp4`，保留 14 天。

## 当前功能边界
当前视频使用 Adventure Island 主题背景和程序化数学图形。ElevenLabs 配音、旁白自动对齐、WorkBuddy 自动创作、分镜自动生图与批量渲染队列尚未实现。不要把未实现能力当作已交付功能。
