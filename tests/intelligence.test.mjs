import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve,join } from "node:path";
import { spawnSync } from "node:child_process";
import { rulePlan,validatePlan,captionCues,knowledgeGraphic } from "../engine/director.mjs";
import { askJson,modelDirector,discoverSignals } from "../engine/model.mjs";
import { features,distance,inspectAssets,repairCandidates } from "../engine/quality.mjs";
import { rankTopics,calendar } from "../engine/operations.mjs";
import { runWorkflow } from "../engine/workflow.mjs";
import { readJson,initProject,makeTimeline,hash,writeJson,subtitles } from "../engine/production.mjs";
import { composition } from "../engine/composition.mjs";
const lib=resolve("content-library"),index=readJson(join(lib,"index.json")),sample=()=>readJson(join(lib,index.topics[0].path));
const temp=t=>{const dir=mkdtempSync(join(tmpdir(),"mf-intel-"));t.after(()=>rmSync(dir,{recursive:true,force:true}));return dir;};
test("16 套主题具有不同构图和运镜，所有镜头及字幕连续且可重建",t=>{
 const root=temp(t);
 for(const item of index.topics){const p=readJson(join(lib,item.path)),dir=join(root,p.id);initProject(dir,p);const plan=rulePlan(p);validatePlan(p,plan);assert.equal(plan.shots[0].layout,"hero");assert.equal(plan.shots.at(-1).layout,"recap");assert.ok(new Set(plan.shots.map(s=>s.layout)).size>=3);assert.ok(new Set(plan.shots.map(s=>s.motion)).size>=2);const tl=makeTimeline(p,dir);const html=composition(tl);assert.match(html,/layout-hero/);assert.match(html,/layout-recap/);assert.match(html,/cue-0-0/);assert.match(html,/pan-left/);assert.ok(subtitles(tl).length>10);for(const s of tl.scenes){assert.equal(s.captions.map(c=>c.text).join(""),s.narration);assert.ok(s.captions.every(c=>c.start>=s.start&&c.end<=s.end&&c.end>c.start));}}
});
test("字符对齐用于字幕；模型输出不允许修改镜头身份或执行任意代码",async()=>{
 const p=sample(),text="这是第一句话，然后是第二句话。",chars=Array.from(text),alignment={characters:chars,character_start_times_seconds:chars.map((_,i)=>i*.1),character_end_times_seconds:chars.map((_,i)=>(i+1)*.1)};
 const cues=captionCues(text,3,5,alignment);assert.equal(cues.map(c=>c.text).join(""),text);assert.ok(cues.every(c=>c.timing==="aligned"));assert.equal(cues[0].start,3);
 const bad=rulePlan(p);bad.shots[0].layout="arbitrary-code";assert.throws(()=>validatePlan(p,bad),/契约/);
 const plan={...rulePlan(p),method:"model"};
 const fetcher=async(url,opt)=>{assert.equal(url,"https://api.openai.com/v1/responses");assert.equal(JSON.parse(opt.body).store,false);return {ok:true,json:async()=>({status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify(plan)}]}]})};};
 assert.deepEqual(await modelDirector(p,{apiKey:"test",model:"mock",fetcher}),plan);
});
test("本地质量识别缺失素材、重复、低对比；返工候选严格限制数量",t=>{
 const root=temp(t),p=sample(),dir=join(root,p.id);initProject(dir,p);
 for(const s of p.scenes.slice(0,2))writeFileSync(join(dir,"assets",s.id+".png"),"same");
 const r=inspectAssets(dir,p,{decode:()=>Buffer.alloc(768,80),probe:()=>({streams:[{codec_type:"video",width:1536,height:1024}]})});
 assert.equal(r.passed,false);assert.ok(r.issues.some(x=>x.code==="near-duplicate"));assert.ok(r.issues.some(x=>x.code==="low-contrast"));assert.ok(r.issues.some(x=>x.code==="missing"));assert.equal(distance(features(Buffer.alloc(768,1)).grid,features(Buffer.alloc(768,2)).grid),1);
 assert.deepEqual(repairCandidates({items:[{id:"b",score:30},{id:"a",score:20},{id:"c",score:90}]},1).map(x=>x.id),["a"]);assert.throws(()=>repairCandidates({items:[]},4));
});
test("运营排序区分内部评分与真实数据，去重、时间衰减、冷启动平滑及分类排期",()=>{
 const topicId=index.topics[0].id,asOf="2026-12-05",s={topicId,source:"example",url:"https://example.com/news",date:"2026-11-21",strength:100},m={topicId,platform:"test",videoId:"1",views:1,completions:1,interactions:1};
 const r=rankTopics(index,{signals:[s],metrics:[m],asOf});const row=r.rows.find(x=>x.id===topicId);assert.equal(row.trend,50);assert.ok(row.performance<50);assert.equal(row.views,1);assert.throws(()=>rankTopics(index,{metrics:[m,m],asOf}),/重复/);
 assert.throws(()=>rankTopics(index,{signals:[{...s,date:"2027-01-01"}],asOf}),/无效/);const dates=calendar(rankTopics(index,{asOf,published:[topicId]}),7);assert.equal(dates.length,7);assert.ok(!dates.some(x=>x.id===topicId));assert.equal(dates[0].date,asOf);
});
test("热点模型仅保留带真实 URL 引用的候选（模拟响应）",async()=>{
 const signal={topicId:index.topics[0].id,source:"mock",url:"https://example.com/verified",date:"2026-12-04",strength:80};const fetcher=async()=>({ok:true,json:async()=>({status:"completed",output:[{content:[{type:"output_text",text:JSON.stringify({signals:[signal,{...signal,url:"https://example.com/uncited"}]}),annotations:[{type:"url_citation",url:signal.url}]}]}]})});
 const result=await discoverSignals(index,{apiKey:"test",model:"mock",asOf:"2026-12-05",fetcher});assert.equal(result.length,1);assert.equal(result[0].url,signal.url);
});
test("生产工作流记录失败、恢复和人工审核边界，不会自动触发付费、正式渲染或审批",async t=>{
 const dir=temp(t),calls=[],opts={id:"test-01",execute:async a=>{calls.push(a);},inspect:()=>({issues:[{severity:"error"}]})};
 const s=await runWorkflow(dir,opts);assert.equal(s.status,"awaiting-human-review");assert.ok(s.steps.some(x=>x.status==="blocked"));assert.ok(!calls.some(a=>["art","voice","approve","render"].includes(a[0])));assert.ok(!existsSync(join(dir,"workflow.lock")));
 await assert.rejects(runWorkflow(dir,{...opts,execute:async()=>{throw Error("simulated")}}),/simulated/);assert.equal(readJson(join(dir,"workflow.json")).status,"failed");assert.ok(!existsSync(join(dir,"workflow.lock")));
});
test("CLI 导演、质检、运营排序及排期端到端文件输出",t=>{
 const root=temp(t),id=index.topics[0].id,dir=join(root,id);const cli=(...args)=>spawnSync(process.execPath,["scripts/motionforge.mjs",...args],{encoding:"utf8",env:{...process.env,MOTIONFORGE_WORKSPACE:root}});
 for(const args of [["init",id],["direct",id],["quality",id],["rank"],["calendar","3"]]){const r=cli(...args);assert.equal(r.status,0,r.stderr);}
 assert.ok(existsSync(join(dir,"导演分镜.json")));assert.equal(readJson(join(dir,"quality.json")).passed,false);assert.equal(readJson(join(root,"operations","calendar.json")).length,3);
 assert.notEqual(cli("direct",id,"--model").status,0);assert.notEqual(cli("repair",id).status,0);assert.notEqual(cli("discover").status,0);
});

test("知识动画只从原始明确文字派生，前景图层支持独立动画",t=>{
 const root=temp(t),p=sample(),dir=join(root,p.id);p.scenes[0].on_screen_text="规划 → 工具 → 反馈";initProject(dir,p);
 assert.deepEqual(knowledgeGraphic(p.scenes[0].on_screen_text),{type:"flow",labels:["规划","工具","反馈"]});assert.equal(knowledgeGraphic("一个问题"),null);
 writeFileSync(join(dir,"assets",p.scenes[0].id+".png"),"background");writeFileSync(join(dir,"assets",p.scenes[0].id+"-foreground.png"),"transparent foreground fixture");
 const tl=makeTimeline(p,dir);assert.equal(tl.scenes[0].foreground,"assets/"+p.scenes[0].id+"-foreground.png");const html=composition(tl);
 assert.match(html,/class="foreground"/);assert.match(html,/id="node-0-0"/);assert.match(html,/id="node-0-2"/);
});

test("WorkBuddy 项目技能入口存在，明确停点及付费边界",()=>{const skill=readFileSync(resolve(".codebuddy/skills/motionforge-producer/SKILL.md"),"utf8");assert.match(skill,/name: motionforge-producer/);assert.match(skill,/不加 --draft/);assert.match(skill,/明确付费授权/);assert.match(skill,/approve <id> --reviewed/);});
