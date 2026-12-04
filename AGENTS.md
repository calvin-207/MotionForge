# Agent 开发规范

先审核教材与定稿，再设计 storyboard 和时间轴。禁止把 API Key、学生资料、私人素材提交至公开仓库。所有动画必须支持确定性 renderAt(seconds)，不能依赖随机数或真实时间。先复用组件，再按需新增。每次提交使用中文，执行 node --test tests/*.test.mjs。当前浏览器原型不代表 HyperFrames 或 MP4 渲染已集成。
