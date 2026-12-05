# WorkBuddy 接入指南

MotionForge 提供两种不同的 WorkBuddy 接入方式。请按你实际使用的客户端选择，不要把两个目录混为一谈。

## 方式 A：WorkBuddy Code CLI / CodeBuddy IDE（项目级 Skill）

仓库已经包含：

```text
.codebuddy/
  skills/
    motionforge-producer/
      SKILL.md
  commands/
    mf-produce.md
```

1. 用 WorkBuddy Code CLI / CodeBuddy IDE 打开 MotionForge 仓库根目录。
2. 执行 `npm install` 和 `npm run workbuddy:check`。
3. 在 WorkBuddy 中执行 `/skills`，确认 `motionforge-producer` 出现在 Project Skills。
4. 手动命令可执行 `/mf-produce <topic-id> draft`；自然语言任务也可由 Skill 自动匹配。
5. 首次只测试一个已有主题的无付费流程，确认它能读写项目工作区并打开预览。

官方文档：
- [WorkBuddy Code CLI Skills](https://www.workbuddy.cn/docs/cli/skills)
- [WorkBuddy Code CLI 最佳实践](https://www.workbuddy.cn/docs/cli/best-practices)

## 方式 B：WorkBuddy 桌面端 / 技能市场

仓库提供符合技能市场字段结构的独立目录：

`integrations/workbuddy/motionforge-producer/`

生成 ZIP：

```bash
npm run workbuddy:package
```

文件输出到：

`dist/workbuddy/motionforge-producer.zip`

然后：

1. 打开 WorkBuddy 的「专家 · 技能 · 连接器」区域，进入「技能」/「技能市场」。
2. 根据当前客户端提供的「添加技能」或「创建技能」流程导入技能包；若该版本支持 ZIP 上传，选择上面的 ZIP。
3. 检查技能名称、说明和参考资料，确认安装。
4. 在 WorkBuddy 会话中打开或授权本地 MotionForge 仓库目录。
5. 先执行 `npm run workbuddy:check`，再让 Agent 运行 `npm run mf -- topics`。
6. 选择一个主题执行无付费草稿流程，验证读写、预览和人工审核边界。

技能市场的界面和上传入口可能随客户端版本变化；如果当前版本只支持通过对话创建技能，请使用包内 `SKILL.md` 和 references 内容创建，不要尝试修改全局权限。

官方说明：[WorkBuddy 技能市场与技能包结构](https://open.workbuddy.cn/docs/skill)。

## 预检与本地命令

```bash
npm install
npm run workbuddy:check
npm run mf -- topics
npm run mf -- rank
npm run mf -- calendar 7
```

预检脚本检查 Node 版本、核心文件、索引与全部主题包、项目技能和市场技能包。它不会读取或输出任何密钥。FFmpeg / ffprobe 不存在时会提示警告；视频渲染与验收需要安装这两个工具。

## 建议的首次端到端验收

选取一个有原创动画设计的主题，例如 `2026-robot-swarm`：

```bash
npm run mf -- init 2026-robot-swarm
npm run mf -- design 2026-robot-swarm
npm run mf -- build 2026-robot-swarm
npm run mf -- direct 2026-robot-swarm
npm run mf -- quality 2026-robot-swarm
npm run mf -- preview 2026-robot-swarm
```

如需通用图片模式，可用其他主题执行 `npm run mf -- produce <id> --draft`。没有真实图片时，系统会显示明确的占位画面；无真实语音时，不会将空白音轨伪装成正式旁白。

## 费用、审核和隐私边界

- 不带 `--paid` 的本地流程不会调用付费图像、语音或模型 API。
- 只有用户在当前任务明确授权后，才能运行付费命令。
- API 密钥只能放在本地 `.env`，绝不能放在 Git、Skill、日志或 WorkBuddy 提示词中。
- 正式渲染必须由实际操作者确认资料、版权、镜头、音画与预览后执行 `approve <id> --reviewed`。
- 不自动登录或发布到抖音、快手、B站、小红书等平台。
- GitHub CI 能验证代码、主题包和技能包结构，但不能证明用户电脑上的 WorkBuddy 已安装、授权或成功调用本地工具。客户端验收必须由用户在实际环境完成。
