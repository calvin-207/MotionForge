import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { validatePack, readJson } from "../engine/production.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const library = join(root, "content-library");
const errors = [];
const warnings = [];
const report = (label, ok, detail, required = true) => {
  const line = (ok ? "PASS" : required ? "FAIL" : "WARN") + "  " + label + " — " + detail;
  console.log(line);
  if (!ok && required) errors.push(line);
  if (!ok && !required) warnings.push(line);
};
const exists = (path) => existsSync(join(root, path));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? walk(path) : entry.name === "topic-pack.json" ? [path] : [];
});
const commandExists = (name) => {
  const result = spawnSync(name, ["-version"], { stdio: "ignore", shell: process.platform === "win32" });
  return !result.error && result.status === 0;
};

console.log("MotionForge / WorkBuddy 接入预检");
console.log("仓库：" + root);
const version = process.versions.node.split(".").map(Number);
report("Node.js", version[0] > 22 || (version[0] === 22 && version[1] >= 19), process.versions.node + "（要求 >=22.19.0）");
for (const path of [
  "AGENTS.md",
  "docs/PRODUCTION.md",
  "docs/INTELLIGENCE.md",
  "schemas/topic-pack.schema.json",
  "skills/motionforge-producer/SKILL.md",
  ".codebuddy/skills/motionforge-producer/SKILL.md",
  "integrations/workbuddy/motionforge-producer/SKILL.md",
  "integrations/workbuddy/motionforge-producer/references/workflow.md",
  "integrations/workbuddy/motionforge-producer/references/topic-pack-contract.md"
]) report("文件 " + path, exists(path), exists(path) ? "存在" : "缺失");

const pkg = readJson(join(root, "package.json"));
report("CLI 命令", typeof pkg.scripts?.mf === "string", pkg.scripts?.mf ?? "缺少 npm run mf");
report("WorkBuddy 预检命令", typeof pkg.scripts?.["workbuddy:check"] === "string", pkg.scripts?.["workbuddy:check"] ?? "缺少脚本");
report("WorkBuddy 打包命令", typeof pkg.scripts?.["workbuddy:package"] === "string", pkg.scripts?.["workbuddy:package"] ?? "缺少脚本");

let index;
try {
  index = readJson(join(library, "index.json"));
  report("选题索引", Array.isArray(index.topics) && index.topics.length > 0, "版本 " + index.version + "，" + (index.topics?.length ?? 0) + " 个主题");
} catch (error) {
  report("选题索引", false, error.message);
  index = { topics: [] };
}

const ids = new Set();
const indexedPaths = new Set();
let validTopics = 0;
for (const item of index.topics ?? []) {
  try {
    if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(item.id)) throw Error("非法主题 ID");
    if (ids.has(item.id)) throw Error("重复主题 ID");
    ids.add(item.id);
    const target = resolve(library, item.path);
    const rel = relative(library, target);
    if (rel.startsWith(".." + sep) || rel === ".." || !rel.startsWith("topics" + sep)) throw Error("主题路径越界");
    if (indexedPaths.has(target)) throw Error("重复主题路径");
    indexedPaths.add(target);
    const pack = validatePack(readJson(target));
    if (pack.id !== item.id) throw Error("索引 ID 与主题包 ID 不一致");
    if (pack.title !== item.title) throw Error("索引标题与主题包标题不一致");
    if (pack.priority?.not_platform_metric !== true) throw Error("缺少非平台热度声明");
    validTopics += 1;
  } catch (error) {
    report("主题 " + item.id, false, error.message);
  }
}
const packFiles = walk(join(library, "topics"));
report("主题包覆盖", packFiles.length === indexedPaths.size, packFiles.length + " 个主题包文件 / " + indexedPaths.size + " 个索引条目");
report("主题包全部通过", validTopics === index.topics.length, validTopics + "/" + index.topics.length + " 个主题包通过结构校验");

const marketSkill = readFileSync(join(root, "integrations/workbuddy/motionforge-producer/SKILL.md"), "utf8");
for (const field of ["name:", "display_name:", "display_name_en:", "description:", "description_zh:", "description_en:", "version:", "author:"]) {
  report("技能元数据 " + field, marketSkill.includes(field), "WorkBuddy 技能市场字段");
}
const codebuddySkill = readFileSync(join(root, ".codebuddy/skills/motionforge-producer/SKILL.md"), "utf8");
report("CodeBuddy 项目技能", codebuddySkill.includes("skills/motionforge-producer/SKILL.md") && codebuddySkill.includes("workbuddy:check"), "指向仓库规范并包含接入预检");

report("FFmpeg", commandExists("ffmpeg"), "草稿/正式视频渲染依赖", false);
report("ffprobe", commandExists("ffprobe"), "视频和音频媒体验收依赖", false);
const workspace = resolve(process.env.MOTIONFORGE_WORKSPACE || join(root, ".motionforge"));
report("生产工作区", true, workspace + (existsSync(workspace) ? "（已存在）" : "（首次运行时创建）"));
console.log("密钥检查：未读取、未打印任何 .env 或环境变量密钥。");
console.log("WorkBuddy 客户端检查：需要在客户端运行 /skills 或安装技能市场 ZIP；CI 无法代替客户端验收。");

if (errors.length) {
  console.error("\n预检失败：" + errors.length + " 项。");
  process.exitCode = 1;
} else {
  console.log("\n预检通过：" + validTopics + " 套主题包和 WorkBuddy 技能结构已就绪。");
  if (warnings.length) console.log("注意：存在可选运行环境警告；本地渲染前请安装对应工具。");
}
