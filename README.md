# MotionForge

**Agent 驱动的程序化视频生产引擎。** 让 Agent 负责研究、脚本和分镜，让 AI 美术资产负责画面质感，让 GSAP 负责确定性动画，让 HyperFrames + FFmpeg 负责渲染。

当前示例：**《数学冒险岛：角的度量》**，1920×1080、30 FPS、54 秒，采用 2.5D 岛屿场景、角色讲解、知识卡片和数学图形动画。

## 当前版本

- Adventure Island 视觉主题与 AI 生成的世界地图背景
- 统一分镜数据（场景时长、镜头焦点、角色对白、字幕、知识卡片）
- GSAP 可寻址动画时间轴
- 认识角、量角器测量、锐角/直角/钝角分类三种教学视觉
- Node.js 分镜和 Composition 契约测试
- HyperFrames Lint / Check / MP4 渲染工作流

## 快速开始

环境：Node.js 22.19+、FFmpeg（ffmpeg 和 ffprobe 在 PATH 中）、可访问 npm registry 与 GSAP CDN 的网络。

```bash
git clone https://github.com/calvin-207/MotionForge.git
cd MotionForge
npm install
npm test
npm run doctor
npm run lint:video
npm run check:visual
npm run preview
```

根据 HyperFrames CLI 输出打开 Studio 预览。渲染草稿：

```bash
npm run render:draft
```

正式渲染：

```bash
npm run render
```

MP4 输出到仓库根目录的 `outputs/`。

## 项目结构

- `engine/`：可复用时间轴工具
- `projects/math-angle/`：第一条数学科普视频
- `projects/math-angle/assets/`：本项目美术资产
- `projects/math-angle/storyboard.mjs`：单一事实来源，定义场景、镜头、文案和知识卡片
- `projects/math-angle/main.mjs`：GSAP 导演时间轴
- `tests/`：分镜、时间轴与 Composition 契约测试
- `themes/adventure-island/`：视觉主题规范
- `.github/workflows/ci.yml`：自动测试、视觉检查和 MP4 草稿渲染

## 创作原则

1. 美术资产不再由一堆基础几何形状代替；SVG 主要负责数学图形和可解释的数据可视化。
2. 分镜数据是唯一事实来源，旁白、字幕、镜头、卡片必须从同一份时间轴派生。
3. 每个 GSAP timeline 必须暂停、有限、同步注册，并支持任意时间点 seek。
4. 通过 Lint 不等于画面好看；必须查看代表性关键帧和完整成片。
5. AI 生成素材必须经过人工筛选，检查风格一致性、角色一致性和画面可读性。

## V0.3 通用视频生产流程

从 16 套选题包创建独立项目，生成资料、改稿、素材清单、字幕和 HyperFrames 工程。可使用本地 Studio 选择选题和浏览视觉草稿：

```bash
npm install
npm test
npm run studio
```

浏览器访问 http://127.0.0.1:4317。CLI：`npm run mf -- topics`、`npm run mf -- init 2026-ai-agent`、`npm run mf -- preview 2026-ai-agent`。完整使用说明见 [通用生产流程](docs/PRODUCTION.md)，Agent 技能见 [MotionForge Producer](skills/motionforge-producer/SKILL.md)。

## 当前边界

数学冒险岛是独立的精细动画示范工程。通用生产流程支持多项目及可选 ElevenLabs 带时间戳配音，但正式供应商调用需要用户凭据，OpenAI Image API 可选美术适配已提供，真实供应商调用需要用户授权与凭据；WorkBuddy 运行环境仍需接入。无素材时输出明确标记的视觉草稿，不是可直接发布的正式成片。

详细说明见 `docs/GETTING-STARTED.md`、`docs/ARCHITECTURE.md` 和 `docs/VISUAL-DESIGN.md`。

## V0.4 Intelligence

新增可解释导演与可选模型导演、差异化构图和运镜、字符时间轴字幕、视觉质检和受限返工、生产工作流、公开热点候选检索及运营排期。使用 `npm run mf -- produce <id> --draft` 或本地 Studio。详见 [智能生产层](docs/INTELLIGENCE.md)。真实付费接口与实际 WorkBuddy 环境需独立联调。

## V0.5 Motion Design

新增三套原创矢量动画主题（18镜头），可不依赖付费图片生成实际知识动画。运行 `npm run mf -- designs`，初始化后 `npm run mf -- design <id>` 启用；支持 Studio 切换、实际渲染与本地机械语音草稿。详见 [专业动画设计](docs/MOTION-DESIGN.md)。


## V0.6 六主题原创动画

Field Notes 专业动画扩展到 6 个主题、36 个原创镜头：AI智能体、科学玩具、具身智能、人形机器人、AI内容核验与隐私、天问二号。每个主题都有独立的 SVG 场景对象和时间轴动画，CI 并行渲染并检查实际视频。详见 [V0.6 专业动画设计](docs/MOTION-DESIGN.md)。


## V0.7 群体机器人专业动画

为2026年12月新增热点“3600台机器人怎样在仓库里不撞车？”加入独立原创动画设计，专业动画扩展到7套、42个镜头。新增共享地图、路线规划、任务调度、接力搬运和湿滑地面安全绕行场景。详见 [专业动画设计](docs/MOTION-DESIGN.md)。


## WorkBuddy 智能体接入

MotionForge 提供两种 WorkBuddy 接入方式：

- **WorkBuddy Code CLI / CodeBuddy IDE**：仓库内置项目级技能 `.codebuddy/skills/motionforge-producer/SKILL.md`，并提供 `/mf-produce` 手动生产命令。
- **WorkBuddy 技能市场/桌面端**：可将 `integrations/workbuddy/motionforge-producer/` 打包为 ZIP 后导入，技能说明与参考资料均在包内。

首次接入先执行：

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
