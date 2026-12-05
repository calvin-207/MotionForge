---
description: 在 MotionForge 中创建或继续指定主题的视频工程
argument-hint: "<topic-id> [draft|preview]"
disable-model-invocation: true
allowed-tools: Read, Write, Edit, Bash
---

在当前已授权的 MotionForge 仓库中执行用户显式请求：$ARGUMENTS。

1. 确认当前目录是 MotionForge 仓库根目录，并执行 `npm run workbuddy:check`。
2. 运行 `npm run mf -- topics`，确认 topic-id 存在；不存在时停止，不猜 ID。
3. 检查 `.motionforge/<topic-id>/` 是否已存在。存在则读取 `workflow.json`、`quality.json` 和已有素材；不存在才执行 `npm run mf -- init <topic-id>`。
4. 参数为 `preview` 时，运行必要的 `build` / `direct` 后执行 `npm run mf -- preview <topic-id>`，不要渲染。
5. 参数为 `draft` 时，执行 `npm run mf -- produce <topic-id> --draft`，再执行 `npm run mf -- preview <topic-id>`。
6. 不执行任何带 `--paid` 的命令，不执行 `approve`、正式渲染、导出或平台发布。
7. 最后汇报真实生成的文件、测试结果、素材缺口和下一步。保留用户已有改动和素材。
