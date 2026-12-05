import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(".");
const read = (path) => readFileSync(join(root, path), "utf8");

test("WorkBuddy 技能市场包包含必需元数据和独立参考资料", () => {
  const skill = read("integrations/workbuddy/motionforge-producer/SKILL.md");
  for (const field of ["name:", "display_name:", "display_name_en:", "description:", "description_zh:", "description_en:", "examples_zh:", "examples_en:", "version:", "author:"]) {
    assert.ok(skill.includes(field), "缺少技能市场元数据：" + field);
  }
  assert.ok(existsSync(join(root, "integrations/workbuddy/motionforge-producer/references/workflow.md")));
  assert.ok(existsSync(join(root, "integrations/workbuddy/motionforge-producer/references/topic-pack-contract.md")));
  assert.match(skill, /--draft/);
  assert.match(skill, /--paid/);
  assert.match(skill, /approve/);
  assert.match(skill, /不自动发布/);
});

test("CodeBuddy 项目技能与 WorkBuddy 技能市场入口都存在", () => {
  const projectSkill = read(".codebuddy/skills/motionforge-producer/SKILL.md");
  assert.match(projectSkill, /workbuddy:check/);
  assert.match(projectSkill, /继续/);
  assert.match(projectSkill, /明确授权/);
  const canonical = read("skills/motionforge-producer/SKILL.md");
  assert.match(canonical, /WorkBuddy 接入与“继续”任务恢复/);
  const command = read(".codebuddy/commands/mf-produce.md");
  assert.match(command, /disable-model-invocation: true/);
  assert.match(command, /--draft/);
});

test("WorkBuddy 预检脚本能验证所有选题包和技能结构", () => {
  const result = spawnSync(process.execPath, ["scripts/workbuddy-preflight.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr + "\n" + result.stdout);
  assert.match(result.stdout, /预检通过/);
  assert.match(result.stdout, /主题包覆盖/);
  assert.match(result.stdout, /未读取、未打印/);
});
