import test from "node:test";
import assert from "node:assert/strict";
import { Script } from "node:vm";
import { mkdtempSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readJson,initProject,makeTimeline } from "../engine/production.mjs";
import { composition } from "../engine/composition.mjs";
import { demoFor,demoMarkup } from "../engine/demonstrations.mjs";
const index=readJson("content-library/index.json");
const expected={"2026-ai-agent":["task","feedback"],"2026-humanoid-robot":["balance"],"2026-science-toys":["flat","fold-build","fold"]};
test("三套主题的六个原理演示进入实际时间轴及 HTML，未配置的主题不误匹配",t=>{
 const root=mkdtempSync(join(tmpdir(),"mf-demo-"));t.after(()=>rmSync(root,{recursive:true,force:true}));
 for(const item of index.topics){
  const p=readJson(join("content-library",item.path)),dir=join(root,p.id);
  initProject(dir,p);
  const timeline=makeTimeline(p,dir);
  const kinds=timeline.scenes.map(s=>s.demo).filter(Boolean);
  assert.deepEqual(kinds,expected[p.id]??[]);
  const html=composition(timeline);
  for(const kind of kinds)assert.ok(html.includes('data-demo="'+kind+'"'));
  assert.equal((html.match(/<svg class="knowledge-demo"/g)||[]).length,kinds.length);
  assert.doesNotThrow(()=>new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
  for(const s of p.scenes)if(demoFor(p.id,s))assert.equal(demoFor(p.id,{...s,narration:s.narration+"修改"}),null);
 }
});
test("组件仅接受受控类型，不接受任意 HTML、代码或未定义的参数",()=>{
 for(const k of Object.values(expected).flat()){const m=demoMarkup(k);assert.match(m,/原理示意 · 非实测/);assert.doesNotMatch(m,/<script|onload=|https?:\/\/(?!www\.w3\.org)/);}
 assert.throws(()=>demoMarkup("<script>"),/Unknown/);
 assert.match(demoMarkup("fold-build"),/data-motion="fold"/);
 assert.doesNotMatch(demoMarkup("fold-build"),/data-step/);
 assert.match(demoMarkup("flat"),/data-motion="sag"/);
});
