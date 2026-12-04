# 架构说明

- 内容层：Markdown 文案、storyboard 数据。
- 时间轴层：有限时长、确定性 GSAP timeline。
- 视觉层：HTML/SVG/CSS 与可复用组件。
- 渲染层：HyperFrames（Chromium 捕获）+ FFmpeg 编码。
- 自动化层：GitHub Actions 执行测试、lint、MP4 草稿渲染。

所有动画必须可由 HyperFrames 在任意时间点 seek；禁止依赖 setInterval、Date.now、非固定随机数或无限 repeat。场景时间、镜头目标、字幕和讲解文本以 storyboard 为唯一事实来源。
