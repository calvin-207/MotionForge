# MotionForge Topic Pack 合同

## 必需结构

每个主题包遵循 `schemas/topic-pack.schema.json`，至少包含：

- 元数据：`schema_version`、`id`、`title`、`series`、`category`、`audience`、`duration_seconds`
- 选题依据：`priority.editorial_score`、`priority.basis`、`priority.not_platform_metric=true`
- 教学设计：`hook`、`core_question`、`learning_objectives`
- 分镜：`scenes[]` 的 id、start、end、narration、visual、camera、on_screen_text、asset_prompt、sound
- 视觉方向：`asset_direction.style`、`continuity`、`negative_prompt`
- 封面：`cover.title`、`subtitle`、`prompt`
- 发布：`publishing.title_options`、`description`、`hashtags`、`cta`
- 事实边界：`fact_guardrails[]`
- 来源：`sources[]`，每条至少有 title、url、type、used_for
- 状态：`status`

## 内容要求

1. 默认 60 秒、6 个镜头，每镜头约 10 秒；允许根据教学内容调整，但总时间必须连续且与 duration_seconds 一致。
2. 开头 3 秒提出具体问题或反直觉现象，不用空泛的“今天我们来学习”。
3. 每个镜头只承载一个主要知识点，并给出可独立生成的画面提示词。
4. 旁白应准确、口语化、适合目标年龄段；术语第一次出现时解释。
5. 每个关键事实应有来源支持；来源页面打不开、发布日期不清楚或证据不支持时，标记待核验，不得编造。
6. 对健康、未成年人、金融、政策、航天等高风险或快速变化内容增加事实边界和必要提示。
7. priority 是内部编辑优先级，不能描述成平台热度、搜索指数或爆款概率。
8. 正式发布前重新核验时效性和来源，不沿用过期热点结论。
