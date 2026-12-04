import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../content-library/topics");
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? walk(path) : entry.name === "topic-pack.json" ? [path] : [];
});
const files = walk(root);
if (files.length === 0) throw new Error("没有找到 topic-pack.json");

const errors = [];
for (const file of files) {
  let pack;
  try { pack = JSON.parse(readFileSync(file, "utf8")); }
  catch (error) { errors.push(`${file}: JSON解析失败：${error.message}`); continue; }

  const required = ["id", "title", "series", "audience", "duration_seconds", "priority", "hook", "core_question", "learning_objectives", "scenes", "asset_direction", "cover", "publishing", "fact_guardrails", "sources", "status"];
  for (const key of required) if (pack[key] === undefined) errors.push(`${file}: 缺少字段 ${key}`);
  if (!Array.isArray(pack.scenes) || pack.scenes.length < 5) { errors.push(`${file}: scenes 至少需要5个镜头`); continue; }
  if (pack.priority?.not_platform_metric !== true) errors.push(`${file}: 必须声明编辑评分不是平台热度数据`);
  if (pack.priority?.editorial_score < 0 || pack.priority?.editorial_score > 100) errors.push(`${file}: editorial_score 必须在0-100之间`);

  let cursor = 0;
  for (const scene of pack.scenes) {
    if (scene.start !== cursor) errors.push(`${file}: 镜头 ${scene.id} 时间线不连续，期望 start=${cursor}`);
    if (!(scene.end > scene.start)) errors.push(`${file}: 镜头 ${scene.id} 时长无效`);
    for (const key of ["narration", "visual", "camera", "on_screen_text", "asset_prompt", "sound"]) {
      if (typeof scene[key] !== "string" || scene[key].trim().length === 0) errors.push(`${file}: 镜头 ${scene.id} 缺少 ${key}`);
    }
    cursor = scene.end;
  }
  if (cursor !== pack.duration_seconds) errors.push(`${file}: 分镜总时长 ${cursor}s 与 duration_seconds ${pack.duration_seconds}s 不一致`);
  if (!Array.isArray(pack.sources) || pack.sources.length === 0) errors.push(`${file}: 缺少事实来源`);
  else for (const source of pack.sources) {
    if (!/^https:\/\//.test(source.url ?? "")) errors.push(`${file}: 来源链接必须是HTTPS：${source.id}`);
  }
  if (!Array.isArray(pack.fact_guardrails) || pack.fact_guardrails.length === 0) errors.push(`${file}: 缺少事实边界`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`主题包校验通过：${files.length} 个主题包，分镜时间线、提示词、来源和事实边界均完整。`);
}
