# MotionForge 内容选题库

这里存放可以直接进入 MotionForge 生产流程的成套选题包，而不是只有标题的灵感清单。

## 当前内容

- **16 个完整主题包**：10 个来自中国科普作家协会发布的 2026 年度十大科普热词、2 个国家航天专题，以及 4 个依据 2026 年 12 月最新科技动态整理的热点专题。
- 每个主题包都包含：选题依据、目标受众、开场钩子、核心问题、学习目标、60 秒旁白分镜、镜头画面说明、运镜、屏幕文字、逐镜头 AI 美术提示词、封面提示词、发布标题、话题标签、事实边界和来源链接。
- 每集默认 6 个镜头、每镜头 10 秒，分镜时间线为 0–60 秒，可由 Agent 转换成项目现有的 storyboard 数据结构。

## 目录

```text
content-library/
  README.md
  RESEARCH-2026-12.md
  index.json
  topics/
    2026-science-hotwords/<topic-id>/topic-pack.json
    space-special/<topic-id>/topic-pack.json
    2026-december-hotspots/<topic-id>/topic-pack.json
schemas/
  topic-pack.schema.json
scripts/
  validate-topic-packs.mjs
tests/
  topic-packs.test.mjs
```

## 如何使用

1. 先查看 `index.json`，按编辑优先级选择选题。分数是内部编辑优先级，不是平台热度指数。
2. 打开对应的 `topic-pack.json`，先核对 `sources` 和 `fact_guardrails`。
3. Agent 根据 `hook`、`scenes[].narration` 和 `scenes[].asset_prompt` 生成资料稿、旁白稿和镜头素材。
4. 美术生成时固定 `asset_direction` 中的风格、连续性与负面提示词；每个镜头单独生成，不能用一张背景图重复裁切代替。
5. 经过事实核验、脚本审稿和镜头验收后，再进入 HyperFrames / GSAP 渲染。

## 校验

```bash
npm test
npm run validate:topics
```

## 内容原则

- 热门不等于保证爆款；不伪造播放量、搜索指数或用户偏好数据。
- 官方年度热词用于判断话题方向，不代表每个词在每个平台的实时排名。
- 时效性话题必须在正式发布前复核来源页面的最新进展。
- 健康、脑机接口、AI伦理和航天内容必须遵守主题包内的事实边界。
- 生成式美术只负责画面表达；科学数据、公式、字幕、标注和结构图由 HTML/SVG 等确定性方式呈现。
