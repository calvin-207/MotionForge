# MotionForge 命令与阶段参考

## 生产命令

| 目标 | 命令 | 费用/边界 |
|---|---|---|
| 查看主题 | `npm run mf -- topics` | 本地 |
| 排序 | `npm run mf -- rank` | 仅内部编辑分与导入数据 |
| 排期 | `npm run mf -- calendar 7` | 本地建议，不代表平台排期 |
| 创建项目 | `npm run mf -- init <id>` | 不覆盖已存在项目 |
| 导入主题包 | `npm run mf -- import <file>` | 需要有效 JSON |
| 重建材料 | `npm run mf -- build <id>` | 本地 |
| 导演 | `npm run mf -- direct <id>` | 默认规则模式 |
| 质检 | `npm run mf -- quality <id>` | 默认本地媒体检查 |
| 草稿生产 | `npm run mf -- produce <id> --draft` | 不调用付费供应商 |
| 预览 | `npm run mf -- preview <id>` | HyperFrames Studio |
| 图片生成 | `npm run mf -- art <id> --paid` | 需当前任务明确付费授权 |
| 正式语音 | `npm run mf -- voice <id> --paid` | 需当前任务明确付费授权 |
| 模型导演 | `npm run mf -- direct <id> --model --paid` | 需当前任务明确付费授权 |
| 人工审核 | `npm run mf -- approve <id> --reviewed` | 只能由操作者确认 |
| 正式渲染 | `npm run mf -- render <id> --final` | 审核指纹有效才允许 |
| 验收 | `npm run mf -- verify <id> --final` | 检查实际媒体文件 |
| 导出 | `npm run mf -- export <id>` | 不自动发布平台 |

## 工作区

默认路径：仓库根目录 `.motionforge/<topic-id>/`。可用 `MOTIONFORGE_WORKSPACE` 指向其他本地工作区。

关键文件：

- `topic-pack.json`：主题包唯一事实来源；
- `workflow.json`：自动生产步骤与状态；
- `资料.md`、`疑问.md`、`定稿.md`：研究、审稿和脚本；
- `素材清单.json`：镜头与封面提示词；
- `导演分镜.json`、`timeline.json`：导演决策与时间轴；
- `quality.json`、`quality-model.json`：本地/模型质检；
- `review.json`：人工审核指纹；
- `draft.mp4` / `final.mp4` 及旁边的 `.json`：渲染文件与校验收据。

## “继续”恢复算法

1. 查看 Git 状态，不覆盖未提交改动。
2. 找到最新修改的工作区项目；若有多个活跃项目，依据 workflow.json 的状态和时间判断，不要猜用户意图。
3. 若无项目：回到选题库，按用户当前要求选题。
4. 若 workflow.json 状态为 failed：读取最后一个失败步骤和错误；修复原因后从最小失败步骤恢复，不盲目重跑所有付费阶段。
5. 若状态为 awaiting-human-review：打开 preview 并等待操作者审阅，不擅自 approve。
6. 若已审核且素材哈希未变：可以继续 render/verify/export，但仍需用户当前请求明确要求这些操作。
7. 如果脚本、来源、素材、音频变化：重新 build/quality/preview，审核指纹变化时要求重新审核。

## 视觉质量

- 每个镜头要有独立且匹配内容的画面，不能用同一张背景图简单裁切冒充分镜。
- 角色、色彩、光源、构图和镜头语言保持一致。
- 数学图形、公式、字幕和数据图使用确定性 SVG/HTML，不能让生图模型猜文字或公式。
- 本地质检不等于审美判断；仍需人工查看代表性关键帧和完整视频。
