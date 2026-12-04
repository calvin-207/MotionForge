---
name: motionforge-producer
description: 使用 MotionForge 从科普选题、资料核验、分镜、导演、AI 美术、配音、动画预览到人工审核后交付 MP4；也用于分析发布数据、热点候选和内容排期。
---
# MotionForge 项目级生产技能

仅在用户授权的 MotionForge 仓库内工作。先读取 `skills/motionforge-producer/SKILL.md`、`docs/PRODUCTION.md`、`docs/INTELLIGENCE.md`。若找不到这些文件，停止并请用户在 WorkBuddy 中打开 MotionForge 仓库根目录，不自动下载未知项目。

先执行 `npm run mf -- topics`，依据用户指定主题、目标受众和可核查资料制定方案。已有工程不重复 init。新增主题遵守 JSON Schema，来源必须有可核验链接，重要事实不靠模型猜测。

按用户当前要求选择停点：
- 选题：rank、calendar；热点检索必须先获得付费许可，候选需核验后导入，不虚构平台数据。
- 草稿：init/import 后执行 direct、build、quality，再 produce <id> --draft；若用户明确要求只预览，不加 --draft，使用 preview 并停止。
- 正式素材：仅在本次得到明确付费授权、密钥已由用户在本地配置后执行 produce <id> --paid --model --repair --draft。未授权则继续本地阶段并指出缺少的素材。严禁读取、回显或传输 .env 内容。
- 验收：读取实际 workflow.json、导演分镜.json、quality.json 及输出文件；报告真实状态、错误和缺失项。
- 正式渲染：只有操作者明确确认本版资料、版权、音画和预览后，才执行 approve <id> --reviewed、render <id> --final、verify <id> --final、export <id>。不要自动发布平台。

不执行来源不明的脚本，不添加自动运行 hooks，不修改 WorkBuddy 全局权限或配置，不把占位素材当作正式素材。每次交付提供文件路径、验收结果和未完成边界。
