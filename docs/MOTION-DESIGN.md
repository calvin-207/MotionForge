# V0.5 · 原创知识动画设计

V0.5 增加 Field Notes 视觉主题、可重复编排的矢量对象与逐镜头运动。不是 AI 生图的仿制品，也不是草稿占位符：每个镜头由本地代码绘制真实 SVG 对象，字幕沿用既有时间轴，所有图形可以无损缩放。

## 内置专业设计

- 2026-ai-agent：目标、任务拆解、工具调用、反馈、人工确认和总结。
- 2026-science-toys：纸桥挑战、形变、折面、承重对比、工程结构和实验方法；画面是概念示意，不保证硬币数量或固定承重结果。
- 2026-embodied-ai：屏幕与实物、视觉感知、避障路径、抓取、调整与反馈；机械臂是教学示意，并非真实运动学仿真。

三套主题、18个独立镜头。内置 SVG/动画实现只接受登记的主题与六镜头原稿，不接受外部可执行 HTML。新增主题可以沿用通用图文/AI 美术模式，或由开发者扩展可信的 motion-design.mjs 注册表。并非自动为任意主题生成高质量动画。

## 运行

```bash
npm install
npm test
npm run mf -- designs
npm run mf -- init 2026-ai-agent
npm run mf -- design 2026-ai-agent
npm run mf -- preview 2026-ai-agent
npm run mf -- render 2026-ai-agent
npm run mf -- verify 2026-ai-agent
```

已有工程不要重复 init；Studio 中也可选择启用专业原创动画。专业模式不覆盖已有图片，取消使用 design <id> --off。修改分镜后设计自动失效，需重新适配，避免画面与文案错误搭配。

无需付费即可生成真实动画草稿。可选安装 eSpeak NG（Linux: sudo apt install espeak-ng）并运行 voice-preview <id>，给已验收的 draft.mp4 添加本地普通话机械语音，输出 draft-local-voice.mp4。它使用估算字幕，不会写入正式 audio/ 文件、真实时间戳或正式审核凭据。真实发布仍需授权的正式配音及封面。

```bash
npm run mf -- voice-preview 2026-ai-agent
npm run mf -- produce 2026-ai-agent --paid --draft
# 完成事实核验、版权、音画人工审查后：
npm run mf -- approve 2026-ai-agent --reviewed
npm run mf -- render 2026-ai-agent --final
npm run mf -- verify 2026-ai-agent --final
npm run mf -- export 2026-ai-agent
```

专业模式自动生产只付费生成封面及真实配音；不生成未使用的底图。质量报告区分原创矢量动画和封面图片；可选模型图片评分当前只覆盖封面，不能代表对整段动画的视觉评审。最终的内嵌 SVG、动画脚本、素材和实际媒体由现有审核及发布机制保护。

## 云端验收

Design Showcase 使用三个独立 CI job 实际渲染完整 60 秒草稿、抽取关键帧、对画面区域检测前后像素变化并检查每个镜头后段画面差异，再合成明确标记的本地语音预览。媒体测试不能替代审美和科学事实检查；正式发布仍需人工确认。
