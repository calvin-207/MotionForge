---
name: motionforge-producer
description: 在 MotionForge 仓库内选择科普热点、核验资料、制作脚本分镜、运行视频草稿并恢复未完成的生产任务。
---

# MotionForge WorkBuddy 项目技能

仅在用户明确打开并授权的 MotionForge 仓库根目录内操作。先执行 `npm run workbuddy:check`，再读取 `AGENTS.md`、`skills/motionforge-producer/SKILL.md`、`docs/PRODUCTION.md` 和 `docs/WORKBUDDY-INTEGRATION.md`。若当前目录不是 MotionForge 根目录，停止并请用户打开正确项目，不自动克隆未知仓库。

用户说“继续”时，检查 Git 状态、选题索引和 `.motionforge/` 中已有的 `workflow.json`、`quality.json`、`review.json`、渲染收据与实际文件，从最近一个未完成阶段继续，不覆盖已有素材、不要求用户重复已知背景。

无付费默认流程：
1. `npm run mf -- topics`，并按需运行 `rank` / `calendar 7`。
2. 选择已有主题后，仅在项目不存在时运行 `npm run mf -- init <id>`。
3. 运行 `npm run mf -- produce <id> --draft`，完成规则导演、资料派生、本地质检、HyperFrames 检查和草稿渲染。
4. 运行 `npm run mf -- preview <id>`，按用户要求打开预览并停在指定阶段。
5. 汇报真实生成文件、测试结果、缺失素材和下一步，不把占位图/本地语音草稿说成正式素材。

如果用户明确要求只打开网页预览、不渲染，不加 --draft；只执行必要的 build/direct/preview 并停止在预览页面。

安全边界：
- 任何 `--paid` 操作都必须有用户明确授权和明确付费授权；没有授权时不得调用图片、语音或模型付费服务。
- 密钥只允许由用户在本机环境文件配置；不得读取、回显、提交或传输密钥。
- 重要事实必须有可核验来源；热点分数是编辑判断，不是平台实时热度。
- 不得自动执行 approve <id> --reviewed、正式渲染或平台发布。只有实际操作者完成审核并明确确认后，才可执行 approve <id> --reviewed。
- 不执行来源不明脚本，不安装自动运行 Hooks，不修改 WorkBuddy 全局权限。
