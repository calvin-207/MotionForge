# MotionForge

**Agent 驱动的程序化视频生产引擎**。以 HTML/SVG/CSS + GSAP 描述动画，由 HyperFrames 负责时间轴寻址、预览和 MP4 渲染。

首个示例：**数学冒险岛——角的度量**（54 秒、16:9、5 个场景）。

## 快速开始

环境：Node.js **22.19+**、FFmpeg、可访问 npm 与 GSAP CDN 的网络。

```bash
git clone https://github.com/calvin-207/MotionForge.git
cd MotionForge
npm install
npm test
npm run doctor
npm run lint:video
npm run preview
```

根据 HyperFrames Preview 输出打开 Studio。渲染草稿：

```bash
npm run render:draft
```

正式渲染：

```bash
npm run render
```

MP4 输出到 `outputs/`。Windows 安装 FFmpeg 后，将同时包含 `ffmpeg.exe` 和 `ffprobe.exe` 的 bin 目录加入 PATH。

## 项目说明

- `projects/math-angle/index.html`：HyperFrames composition 根入口（1920×1080，54 秒）。
- `projects/math-angle/main.mjs`：GSAP 可寻址动画时间轴。
- `projects/math-angle/storyboard.mjs`：场景、文案和时间节点。
- `engine/`：通用时间轴逻辑。
- `tests/`：Node 内置测试。
- `.github/workflows/ci.yml`：GitHub Actions 自动测试、lint、草稿 MP4 渲染并上传 Artifact。

## 当前边界

本仓库已接入 HyperFrames composition 合约和 CLI 命令，但本次开发环境无法直接访问 GitHub/npm 网络，且当前容器 Node 版本低于 HyperFrames 要求，因此尚未在本环境执行真实 HyperFrames lint、浏览器检查或 MP4 渲染。GitHub Actions 会在云端 runner 上完成端到端验证。首版示例暂不包含 ElevenLabs 配音，后续以环境变量接入，绝不将密钥提交到仓库。

详细说明见 `docs/GETTING-STARTED.md` 与 `docs/ARCHITECTURE.md`。
