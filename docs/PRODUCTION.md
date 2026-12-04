# MotionForge V0.3：从选题到成片

## 安装与本地工作台

需要 Node.js 22.19+、FFmpeg/ffprobe、可访问 npm 和 GSAP CDN 的网络、支持中文的系统字体。Linux 可安装 fonts-noto-cjk。执行：

```bash
npm install
npm test
npm run studio
```

浏览器打开 http://127.0.0.1:4317。工作台仅监听本机，不能部署为公网服务。选择主题后即可创建独立项目、浏览资料、改稿、拖动时间轴查看画面草稿。正式音画预览使用 HyperFrames。

## 命令行

```bash
npm run mf -- topics
npm run mf -- init 2026-ai-agent
npm run mf -- build 2026-ai-agent
npm run mf -- preview 2026-ai-agent
npm run mf -- render 2026-ai-agent
npm run mf -- verify 2026-ai-agent
```

默认工程位于 .motionforge/<id>/（可用 MOTIONFORGE_WORKSPACE 改变目录）。init 不覆盖已有工程。自定义主题用 import <topic-pack.json>，以 schemas/topic-pack.schema.json 为结构参考。

## 人工/Agent 编辑与素材

每集自动派生资料.md、疑问.md、改稿.html、定稿.md、旁白稿.txt、旁白对齐.json、字幕.srt、素材清单.json、发布.md、timeline.json、index.html。topic-pack.json 是唯一可编辑事实来源。改稿 HTML 可以下载更新后的 JSON；覆盖后运行 build。其他文档由程序重新生成，不存放人工唯一副本。

用素材清单中的逐镜头提示词生成美术，保存为 assets/s01.webp、assets/s02.webp 等（支持 PNG/JPEG）。每张至少 1280×720；建议 1920×1080，主体放在中心，适配 1120×730 画框。若没有美术，预览显示明确标注的分镜占位图，不假装已经生成 AI 素材。封面提示词已输出；封面仍需独立生成并人工检查。

## 配音与对齐

复制 .env.example 为 .env，填入自己的 ElevenLabs API key 和具有使用权的 voice ID；请勿提交密钥。执行：

```bash
npm run mf -- voice 2026-ai-agent
```

该命令会按镜头调用 ElevenLabs 带时间戳 TTS API，可能产生账户费用。成功的音频和字符时间戳保存在 audio/。缓存以文本、声音配置与音频文件哈希为依据；脚本变化时不使用旧旁白。实际音频时长通过 ffprobe 检测，重新计算 30 FPS 时间轴。失败停止，不自动重试付费请求。所有镜头完成之前仍显示无正式配音的计划草稿。当前字幕为逐镜头句级字幕，字符级对齐保留供更细粒度动画使用，并非独立强制对齐服务。未配置密钥时不得把空白音频标记成正式配音。

## 正式成片验收

1. 核验资料来源与时效性、修改知识错误；检查美术版权及风格一致性。
2. 完成所有镜头真实美术与语音，打开 HyperFrames preview，人工检查完整音画。
3. 明确记录审核，然后正式渲染并验收：

```bash
npm run mf -- lint 2026-ai-agent
npm run mf -- check 2026-ai-agent
npm run mf -- preview 2026-ai-agent
npm run mf -- approve 2026-ai-agent --reviewed
npm run mf -- render 2026-ai-agent --final
npm run mf -- verify 2026-ai-agent --final
```

未通过素材/配音/审核指纹检查，不能启动正式渲染；内容或素材发生变化，需要重新审核。自动验收检查媒体规格而非事实、版权或审美。draft.mp4 是草稿，final.mp4 是审核后渲染文件；最终仍应播放检查再发布。

## 当前边界

本版本提供通用的图文动效编排、逐镜头美术导入、ElevenLabs 适配、工作台、审核与渲染 CLI。不能把草稿模板当成专业导演定制动画。未接入用户的实际 ElevenLabs 凭据、AI 生图服务、WorkBuddy 的运行时连接或外部发布账号；自动化测试使用模拟接口，不会产生付费 API 调用。WorkBuddy 可按 skills/motionforge-producer/SKILL.md 使用本地命令，但需在实际 Agent 环境手工安装并验证。
