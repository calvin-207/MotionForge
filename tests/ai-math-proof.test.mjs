import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {VIDEO,FACTS,scenes,validateStoryboard} from "../projects/ai-math-proof/storyboard.mjs";
test("AI数学样片包含连续60秒、六个有教学目标的镜头",()=>{
 assert.equal(validateStoryboard(),true);assert.equal(VIDEO.duration,60);assert.equal(scenes.length,6);
 assert.equal(scenes[0].start,0);assert.equal(scenes.at(-1).end,60);
 for(let i=1;i<scenes.length;i++)assert.equal(scenes[i-1].end,scenes[i].start);
 assert.ok(scenes.every(s=>s.narration&&s.subtitle&&s.visual));
});
test("公开成绩保留模型、测试口径、来源和适用边界",()=>{
 assert.equal(FACTS.model,"MiniCPM5-15B-A2.5B");assert.equal(FACTS.score,123);assert.equal(FACTS.maximum,126);
 assert.match(FACTS.event,/CMO/);assert.match(FACTS.recognition,/官方金牌认定/);
 assert.match(FACTS.boundary,/特定模型/);assert.match(FACTS.boundary,/内部思维记录/);assert.match(FACTS.source,/^https:\/\//);
});
test("HyperFrames工程使用冒险岛背景、逐步动画与旁白音轨",()=>{
 const root=resolve("projects/ai-math-proof"),html=readFileSync(resolve(root,"index.html"),"utf8"),main=readFileSync(resolve(root,"main.mjs"),"utf8");
 assert.match(html,/data-composition-id="ai-math-proof"/);assert.match(html,/data-duration="60"/);
 assert.match(html,/world-01\.webp/);assert.match(html,/audio\/narration\.wav/);
 assert.match(html,/id="problem-visual"/);assert.match(html,/id="verify-visual"/);
 assert.match(main,/gsap\.timeline\(\{ paused: true \}\)/);assert.match(main,/window\.__timelines\[VIDEO\.id\]/);
 assert.doesNotMatch(main,/\.play\s*\(/);
});
