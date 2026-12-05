# V0.4 Intelligence 智能生产层

## 四条闭环

1. 智能导演：规则模式无需模型，按开头/解释/细节/总结选择 hero、split、reverse、detail、recap 五种构图，以及推近、拉远、左右平移、静止五种运动。模型模式通过 Responses API 返回受约束的导演决策 JSON，不允许生成可执行代码或改变原有知识陈述。导演计划自动参与画面生成、美术提示词和字幕编排。真实音频字符时间戳驱动短字幕；无音频为估算字幕。
2. 视觉质量：FFmpeg 解码、尺寸、亮度/对比度和低分辨率像素距离检测，报告明确区分错误和警告。可选多模态模型从构图、内容匹配、连续性、清晰度给出主观评分和修正建议。返工在 staging 中进行，仅在本地校验无错误且评分更高时保留新图，备份旧图；每轮最多3张，默认1张，不无限重试。
3. Agent 编排：本地状态机保存 workflow.json，采用项目锁、防止重复启动；失败后重跑利用已有素材和配音缓存。自动完成导演、素材、配音、质量、lint、视觉检查以及可选草稿渲染，始终停止在人工审稿边界。实际 WorkBuddy 尚须安装 skill 并验证调用能力。
4. 运营：维护运营输入数据，时间衰减、样本平滑、类别交替排期。公开热点模型检索结果必须有引用 URL，先存待审核文件，再由操作者核验来源、日期、相关性并导入。无真实数据时使用内部编辑分，不虚构平台热度。指标仅来自操作者输入，不自动获取平台后台。

## 快速操作（无需模型）

```bash
npm install
npm test
npm run mf -- init 2026-ai-agent
npm run mf -- direct 2026-ai-agent
npm run mf -- quality 2026-ai-agent
npm run mf -- produce 2026-ai-agent --draft
npm run studio
npm run mf -- rank
npm run mf -- calendar 7
```

## 开启模型与付费服务

设置 .env 中的 OPENAI_API_KEY、MOTIONFORGE_REASONING_MODEL（账户可用且支持 Responses/视觉/搜索的模型）、ElevenLabs 凭据和图像模型。使用 --paid 明确允许费用；若不希望进行付费操作，使用规则模式。

```bash
npm run mf -- direct 2026-ai-agent --model --paid
npm run mf -- produce 2026-ai-agent --paid --model --repair --draft
npm run mf -- quality 2026-ai-agent --model --paid
npm run mf -- repair 2026-ai-agent --paid --limit 1
npm run mf -- discover --paid
```

produce 不自动创建尚不存在的工程，先 init/import。--repair 仅在 --model --paid 时可用，最多一轮、一张；单独 repair 最多3张。使用实际供应商前自行核对价格和额度。视觉模型评分不保证美感或事实准确性。已有人工素材不默认覆盖，显式返工才会尝试替换。明确用 → 或 · 分隔的画面标题会派生流程/要点卡片，依次出现；不自动推断科学因果关系。可手工提供透明前景 PNG/WebP（assets/s01-foreground.png 等），与去掉该主体的背景图同尺寸同坐标，开启独立视差动画；图层进入时间轴、审核哈希及交付包。自动生图接口当前只生成单镜头底图，独立前景素材仍需手工提供。精细逐对象动画和物理演示仍应使用专门 HyperFrames 模板。

## 运营输入

在工作区 .motionforge/operations/ 下创建三个可选 JSON 文件（默认空数组）。下面是结构示例，**不是真实数据**，不要当作已发生的热点或运营结果导入：

- signals.json: [{ "topicId":"2026-ai-agent","source":"来源名称","url":"https://example.com/","date":"2026-12-04","strength":70 }]
- metrics.json: [{ "topicId":"2026-ai-agent","platform":"平台","videoId":"唯一视频ID","views":1000,"completions":300,"interactions":60 }]
- published.json: ["2026-ai-agent"]

每个平台的 videoId 只保留一条最新快照。interactions 应是发生互动的观看数（不是多种互动动作累计次数）；completions 是同一统计口径的完播数。rank 输出 rank.json，calendar 输出 calendar.json；已发布主题排除，优先交替类别。discover 输出 signals-pending-review.json，需人工核验后合并到 signals.json。分数是可解释编辑优先级，不预测爆款概率。

## 验收边界

测试涵盖模型契约模拟、16个主题导演、字幕、重复图检测、工作流失败记录和排序；CI 还运行真实媒体 fixture 和通用草稿。真实付费供应商联调、WorkBuddy 安装、真实素材的导演审美与实际平台数据仍是外部验收项。发布使用 V0.3 的 approve/render/verify/export，不跳过人工审核。

## WorkBuddy 项目技能安装与联调

仓库内 `.codebuddy/skills/motionforge-producer/SKILL.md` 为 WorkBuddy Code CLI / CodeBuddy IDE 项目级技能入口。依据官方 [WorkBuddy Code CLI Skills 文档](https://www.workbuddy.cn/docs/cli/skills)，在仓库根目录打开项目，使用 `/skills` 检查是否加载。WorkBuddy 桌面版可依其版本的技能管理界面导入 `skills/motionforge-producer/` 文件夹，并将项目根目录作为本地授权工作目录。参考 [腾讯云技能说明](https://cloud.tencent.com/document/product/1831/134432)。不需要启用不受信任的 hooks。

联调验收：先让 Agent 执行不付费的 topics、rank、calendar；再指定一个主题执行 init、direct、quality、preview，确认它实际生成了文件并在用户要求的停点停止；最后在明确付费授权后验证真实美术与语音。实际客户端未在 GitHub CI 内运行，不能把命令行测试当作 WorkBuddy 运行时已联通。


## WorkBuddy 运行时接入边界

仓库内的 `.codebuddy/skills/motionforge-producer/SKILL.md` 是 WorkBuddy Code CLI / CodeBuddy IDE 的项目级技能入口；`integrations/workbuddy/motionforge-producer/` 是供 WorkBuddy 技能市场/桌面端导入的独立技能包。两种方式不是同一个安装入口，按实际使用的客户端选择。

接入后先执行 `npm run workbuddy:check`，再在 WorkBuddy Code CLI 中通过 `/skills` 检查项目技能是否加载；桌面端则在技能市场导入 ZIP 并确认技能已安装。接着只运行 `topics`、`rank`、`calendar` 和一个无付费主题的 `init → produce --draft` 流程。检查它能实际读取仓库、写入工作区、打开预览并在人工审核边界停止。

本地项目级 Skill 文件和 CI 测试只能证明技能包结构与指令契约正确，不能证明用户电脑上的 WorkBuddy 客户端已经加载或具有目录权限。真实运行时验收仍需在用户的 WorkBuddy 客户端完成。不要为此启用不受信任的 Hooks，也不要把密钥放进 Skill 文件。
