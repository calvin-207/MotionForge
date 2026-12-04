import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../content-library");
const topicsRoot = join(root, "topics");
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? walk(path) : entry.name === "topic-pack.json" ? [path] : [];
});

test("内容选题库索引中的每个主题包都存在", () => {
  const index = JSON.parse(readFileSync(join(root, "index.json"), "utf8"));
  assert.ok(index.total_topics > 0);
  assert.equal(new Set(index.topics.map(t=>t.id)).size,index.total_topics);
  assert.equal(new Set(index.topics.map(t=>t.path)).size,index.total_topics);
  assert.equal(index.topics.length, index.total_topics);
  for (const item of index.topics) {
    assert.match(item.path,/^topics\/[a-z0-9-]+\/[a-z0-9-]+\/topic-pack\.json$/);
    const path = join(root, item.path);
    const pack = JSON.parse(readFileSync(path, "utf8"));
    assert.equal(pack.id, item.id);
    assert.equal(pack.title, item.title);
  }
});

test("每个主题包都包含完整、连续的60秒分镜与来源", () => {
  const files = walk(topicsRoot);
  assert.equal(files.length, JSON.parse(readFileSync(join(root,"index.json"),"utf8")).total_topics);
  for (const file of files) {
    const pack = JSON.parse(readFileSync(file, "utf8"));
    assert.ok(pack.hook);
    assert.ok(pack.core_question);
    assert.ok(pack.learning_objectives.length >= 2);
    assert.ok(pack.scenes.length >= 5);
    assert.ok(pack.sources.length >= 1);
    assert.ok(pack.fact_guardrails.length >= 1);
    assert.equal(pack.priority.not_platform_metric, true);
    let cursor = 0;
    for (const scene of pack.scenes) {
      assert.equal(scene.start, cursor, `${pack.id}/${scene.id} 时间线不连续`);
      assert.ok(scene.end > scene.start);
      assert.ok(scene.narration.length > 0);
      assert.ok(scene.asset_prompt.length > 0);
      cursor = scene.end;
    }
    assert.equal(cursor, pack.duration_seconds);
  }
});

test("主题包独立校验脚本通过", () => {
  const result = spawnSync(process.execPath, ["scripts/validate-topic-packs.mjs"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.ok(result.stdout.includes(JSON.parse(readFileSync(join(root,"index.json"),"utf8")).total_topics+" 个主题包"));
});
