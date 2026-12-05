---
name: motionforge-producer
description: 使用 MotionForge 完成知识视频的选题、资料核验、审稿、分镜、素材交付、配音、预览与渲染。
---
# MotionForge Producer

在仓库根目录工作。先阅读 AGENTS.md 和 docs/PRODUCTION.md，再执行 npm run mf -- topics。用户指定主题时创建对应工程；新主题应先检索可信来源，输出符合 schemas/topic-pack.schema.json 的 JSON，通过 import 初始化。不可捏造来源、播放量或社会热度。

1. 选题：确定受众、问题、开场钩子、学习目标，建立可核查来源链接及事实边界。
2. 改稿：读工程资料.md、疑问.md，编辑 topic-pack.json；build 派生定稿和其他材料。严禁把未核验研究标为已核验。
3. 美术：逐镜头读素材清单.json，使用已授权美术工具生成独立背景/关键画面；固定角色、风格、主色和构图。按 s01.webp 等命名保存 assets/。若用户授权付费且配置 OpenAI key，可执行 art <id> --paid，先检查生成清单；--regenerate 会覆盖指定素材。不得将占位图冒充真实素材；检查版权、科学准确性和视觉差异。封面独立制作，保存 assets/cover.webp。
4. 配音：仅在用户授权付费及设置 ElevenLabs 凭据后执行 voice <id> --paid；不输出密钥，不盲目重试。
5. 工程：执行 build、lint、check，打开 preview。用户要求先审稿时停在预览，不渲染。
6. 审核：请实际操作者核验内容、版权、画面和音频；仅在明确认可之后执行 approve <id> --reviewed，不能自行冒充人工审批。
7. 渲染：运行 render <id> --final、verify <id> --final，再用 export <id> 生成发布包；检查完整 MP4 与代表性关键帧。失败记录原因，修复后重新验收。交付工程路径、脚本、素材、音频、时间轴和 MP4。未生成文件必须标明，不自动发布。

工作流状态：选题 → 研究 → 改稿 → 素材 → 配音 → 预览 → 人工审核 → 渲染 → 验收。每一步以真实文件及测试为证据，保留可重建工程。每次仅在得到明确允许时使用付费供应商。

## V0.4 可执行智能工作流

先阅读 docs/INTELLIGENCE.md。无付费授权时执行 `npm run mf -- direct <id>`、`npm run mf -- quality <id>` 和 `npm run mf -- produce <id> --draft`。有明确授权及配置时才执行 `npm run mf -- produce <id> --paid --model --repair --draft`，检查 workflow.json、导演分镜.json、quality.json、quality-model.json 与 repair.json。不得自动批准。运营用 rank/calendar；discover --paid 生成待审核的公开热点候选，核验后导入 signals.json；真实指标通过 metrics.json 导入。

## V0.5 原创动画

先运行 designs 确认是否有对应的原创设计。匹配原始分镜时可执行 design <id> 启用专业动画；不使用付费底图。需要普通话听感草稿时，在本地安装 eSpeak NG 后使用 voice-preview <id>，仅用于草稿，不能替代正式语音和真实对齐。修改分镜应重新匹配设计或切回通用模式。详见 docs/MOTION-DESIGN.md。


## V0.6 六主题专业动画

运行 `npm run mf -- designs` 查看六套已支持的原创动画。除 AI 智能体、科学玩具、具身智能外，还支持人形机器人、AI合成内容核验与隐私、天问二号。使用原始六镜头稿件执行 `design <id>`，再 preview、render、verify。分镜修改后不要复用旧设计；必须重新设计或关闭专业模式。像素运动检查不代表审美与事实核验已通过。


## V0.7 群体机器人动画

`2026-robot-swarm` 已有 Field Notes 专业动画。可执行 `npm run mf -- init 2026-robot-swarm`、`npm run mf -- design 2026-robot-swarm`、`preview`、`render`、`verify`。镜头为多机器人共享地图、路径规划、任务调度、接力搬运和安全绕行的教学示意，不要声称复现了报道中的真实调度算法。


## WorkBuddy 接入与“继续”任务恢复

- 在 MotionForge 仓库根目录启动 WorkBuddy。先执行 `npm run workbuddy:check`，再读取 `AGENTS.md`、`docs/PRODUCTION.md`、`docs/INTELLIGENCE.md` 和本技能。
- 用户说“继续”时，不要求用户重新描述已存在的项目。检查 Git 状态、`content-library/index.json`、工作区已有项目的 `workflow.json`、`quality.json`、`review.json`、渲染记录和实际文件，确定最近一个未完成步骤，再从那里继续；不要覆盖已有素材。
- 选题可使用 `npm run mf -- topics`、`npm run mf -- rank`、`npm run mf -- calendar 7`。近期热点须通过公开来源核验日期、事实与相关性；平台热度和播放量只能来自用户提供的真实数据。
- 无付费流程：`npm run mf -- init <id>`（仅工程不存在时）、`npm run mf -- produce <id> --draft`、`npm run mf -- preview <id>`。若用户只要求预览，不执行草稿或正式渲染，按用户指定停点结束。
- 付费图片、模型和语音请求必须有本次明确授权，并由用户在本地配置凭据；绝不读取、打印、提交或传输密钥。未授权时使用规则导演和占位草稿，并清楚标记缺少的正式素材。
- 不能把 draft 当作正式成片。只有实际操作者确认资料、版权、镜头、音画与预览后，才允许其明确执行 `approve <id> --reviewed`，随后才可 final render、verify 和 export；绝不自动发布。
- 详细步骤、桌面技能市场安装方法和故障排查见 `docs/WORKBUDDY-INTEGRATION.md`。
