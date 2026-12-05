# MotionForge

**Agent 驱动的程序化视频生产引擎。** 让 Agent 负责研究、脚本和分镜，让 AI 美术资产负责画面质感，让 GSAP 负责确定性动画，让 HyperFrames + FFmpeg 负责渲染。

当前示例：**《数学冒险岛：角的度量》**，1920×1080、30 FPS，采用 2.5D 岛屿场景、角色讲解、知识卡片和数学图形动画。

## WorkBuddy 智能体接入

MotionForge 提供两种 WorkBuddy 接入方式：

- **WorkBuddy Code CLI / CodeBuddy IDE**：仓库内置项目级技能 `.codebuddy/skills/motionforge-producer/SKILL.md`，并提供 `/mf-produce` 手动生产命令。
- **WorkBuddy 技能市场/桌面端**：可将 `integrations/workbuddy/motionforge-producer/` 打包为 ZIP 后导入，技能说明与参考资料均在包内。

首次接入执行：

```bash
npm install
npm run workbuddy:check
npm run mf -- topics
```

生成可导入技能包：

```bash
npm run workbuddy:package
```

输出：`dist/workbuddy/motionforge-producer.zip`。技能只负责指导 Agent 使用当前仓库和本地 CLI，不会自动配置账号、读取或传输密钥，也不会跳过付费授权、人工审核或平台发布确认。完整步骤见 [WorkBuddy 接入指南](docs/WORKBUDDY-INTEGRATION.md)。

## 当前能力

- 16 套结构化科普选题与 60 秒分镜主题包；
- 可解释的选题排序与内容排期；
- 规则导演、可选模型导演、逐镜头美术提示词和视觉质检；
- HyperFrames / GSAP 时间轴、预览、草稿渲染和正式渲染；
- WorkBuddy 项目技能与独立技能市场包。

详细生产流程见 `docs/PRODUCTION.md`、`docs/INTELLIGENCE.md` 和 `docs/WORKBUDDY-INTEGRATION.md`。

## V0.8 AI数学冒险岛样片

新增独立HyperFrames工程 `projects/ai-math-proof`，沿用2.5D冒险岛背景和讲解角色，新增AI数学奥赛主题的四关知识卡片、推理链动画、逐步验证和60秒中文语音草稿。运行 `npm run generate:ai-math-proof-audio`、`npm run render:ai-math-proof`。正式发布前仍需正式配音、人工审稿和事实核验。详见 [AI数学样片说明](docs/AI-MATH-PROOF.md)。
