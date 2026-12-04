# MotionForge 快速开始

## 环境要求
- Node.js 22.19 或更高版本
- FFmpeg（Windows/macOS/Linux）
- 可访问 npm registry 与 GSAP CDN 的网络

## 安装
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
按 HyperFrames CLI 输出的 Studio 地址打开预览。

## 渲染 MP4
```bash
npm run render:draft
# 或正式质量
npm run render
```
输出目录：`outputs/`。视频和音频产物默认被 Git 忽略。

## Windows 提示
安装 FFmpeg 并将包含 ffmpeg.exe、ffprobe.exe 的 bin 目录加入 PATH。使用 PowerShell 在项目根目录执行上述 npm 命令。

## GitHub 云端构建
每次推送 main 或创建 PR，GitHub Actions 会执行单元测试、HyperFrames lint，并尝试生成草稿 MP4。成功后在 Actions 对应运行记录的 Artifacts 下载视频。

## 配音
V0.1 的旁白接口尚未绑定 ElevenLabs。当前示例可先无旁白渲染。后续通过环境变量 ELEVENLABS_API_KEY 接入，不要将密钥提交仓库。
