import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sample, ease, lerp } from "../engine/timeline.mjs";
import { VIDEO, scenes, validateStoryboard } from "../projects/math-angle/storyboard.mjs";

test("分镜覆盖完整视频且场景连续", () => {
  assert.equal(validateStoryboard(), true);
  assert.equal(scenes[0].start, 0);
  assert.equal(scenes.at(-1).end, VIDEO.duration);
  for (let i = 1; i < scenes.length; i += 1) {
    assert.equal(scenes[i - 1].end, scenes[i].start);
  }
});

test("时间轴边界与插值", () => {
  assert.equal(sample(scenes, -1).index, 0);
  assert.equal(sample(scenes, 6).index, 1);
  assert.equal(sample(scenes, 100).progress, 1);
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  assert.equal(lerp(0, 10, 0.5), 5);
});

test("教学场景具备有效角度与视觉模式", () => {
  const teachingScenes = scenes.filter((scene) => scene.cardMode);
  assert.deepEqual(teachingScenes.map((scene) => scene.cardMode), ["angle", "measure", "classify"]);
  for (const scene of teachingScenes) {
    assert.ok(scene.zoom >= 1 && scene.zoom <= 2);
    assert.ok(scene.cardTitle.length > 0);
    assert.ok(scene.cardCopy.length > 0);
  }
});

test("HyperFrames Composition 契约与美术资产引用存在", () => {
  const html = readFileSync(new URL("../projects/math-angle/index.html", import.meta.url), "utf8");
  const main = readFileSync(new URL("../projects/math-angle/main.mjs", import.meta.url), "utf8");
  assert.match(html, /data-composition-id="math-angle"/);
  assert.match(html, /data-duration="54"/);
  assert.match(html, /data-width="1920"/);
  assert.match(html, /data-height="1080"/);
  assert.match(html, /src="assets\/world-01\.webp"/);
  assert.match(html, /src="assets\/world-08\.webp"/);
  assert.match(html, /id="ambient-bed" src="assets\/ambient-bed\.mp3"/);
  assert.match(html, /data-layout-ignore/);
  assert.match(main, /window\.__timelines\[VIDEO\.id\]\s*=\s*timeline/);
  assert.doesNotMatch(main, /timeline\.play\(/);
});
