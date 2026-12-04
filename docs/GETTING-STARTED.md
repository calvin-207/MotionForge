# MotionForge 快速开始

## 环境要求
- Node.js 22.19 或更高版本（HyperFrames 当前版本要求）。
- FFmpeg（需能在同一终端找到 ffmpeg 和 ffprobe）。
- 可访问 npm registry 与 GSAP CDN 的网络。

## 安装与自检
在仓库根目录执行：

```bash
npm install
npm test
npm run doctor
npm run lint:video
```

## 预览
```bash
npm run preview
```
使用 HyperFrames CLI 实际输出的 Studio URL，不要直接把 index.html 当作 Studio 预览页。

## 渲染 MP4
```bash
npm run render:draft
npm run render
```
视频输出至仓库根目录的 `outputs/`。

## Windows
安装 Node.js 22.19+。安装 FFmpeg，并将同时包含 ffmpeg.exe、ffprobe.exe 的 bin 目录加入 PATH。重新打开 PowerShell，再执行上述 npm 命令。

## 云端验证
推送 main 或创建 PR 后，GitHub Actions 会运行 Node 测试、HyperFrames doctor、lint 和草稿 MP4 渲染。成功后在 Actions 运行记录的 Artifacts 下载 `motionforge-math-angle-mp4`，保留 14 天。

## 配音
当前版本不需要 API Key 即可生成无旁白视频。ElevenLabs 适配器尚未实现；后续使用环境变量 `ELEVENLABS_API_KEY`，不要将密钥提交到公开仓库。
