import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { validatePack, initProject, makeTimeline, writeDocuments, voiceFor, alignmentValid, assertReady, approvalFingerprint, readJson, safeId } from "../engine/production.mjs";
import { composition, reviewPage } from "../engine/composition.mjs";
import { synthesize } from "../engine/elevenlabs.mjs";
import { generateArt } from "../engine/art.mjs";
const library=resolve("content-library");
const index=readJson(join(library,"index.json"));
const sample=()=>structuredClone(readJson(join(library,index.topics[0].path)));
const temp=t=>{const path=mkdtempSync(join(tmpdir(),"motionforge-"));t.after(()=>rmSync(path,{recursive:true,force:true}));return path;};
test("12 套主题均可独立初始化、生成七类生产资料、HTML 和字幕",t=>{
 const root=temp(t);
 for(const item of index.topics){
  const p=validatePack(readJson(join(library,item.path))),dir=join(root,p.id);
  initProject(dir,p);const tl=makeTimeline(p,dir);writeDocuments(dir,p,tl);
  assert.equal(tl.duration,p.duration_seconds);assert.equal(tl.timing,"planned-draft");
  assert.equal(tl.scenes.length,p.scenes.length);assert.equal(tl.scenes.at(-1).end,tl.duration);
  for(const f of ["资料.md","疑问.md","定稿.md","旁白稿.txt","字幕.srt","素材清单.json","发布.md","旁白对齐.json","timeline.json"])assert.ok(existsSync(join(dir,f)),f);
  const html=composition(tl);assert.ok(html.includes('data-composition-id="'+p.id+'"'));assert.match(html,/window\.__timelines/);assert.match(html,/待生成美术/);assert.match(reviewPage(p),/下载改稿 JSON/);
  assert.throws(()=>assertReady(dir,p,tl),/缺少正式美术/);
  assert.throws(()=>initProject(dir,p),/已存在/);
 }
});
test("拒绝路径穿越、重复镜头、不连续时间轴和不安全 HTML 注入",()=>{
 assert.throws(()=>safeId("../escape"));const p=sample();p.scenes[1].id=p.scenes[0].id;assert.throws(()=>validatePack(p),/重复镜头/);
 const q=sample();q.scenes[0].end=11;assert.throws(()=>validatePack(q),/时间轴/);
 const r=sample();r.scenes[0].narration="</script><script>alert(1)</script>";assert.doesNotMatch(reviewPage(r),/<script>alert\(1\)<\/script>/);
});
test("ElevenLabs 请求契约、缓存、脚本变更失效、字符对齐与真实时长派生（模拟 API）",async t=>{
 const root=temp(t),p=sample(),dir=join(root,p.id);initProject(dir,p);let calls=0;
 const fake=async (url,options)=>{calls++;assert.match(url,/with-timestamps/);assert.equal(options.headers["xi-api-key"],"test");const text=JSON.parse(options.body).text,chars=Array.from(text);return {ok:true,json:async()=>({audio_base64:Buffer.from("mock audio bytes").toString("base64"),alignment:{characters:chars,character_start_times_seconds:chars.map((_,i)=>i*0.01),character_end_times_seconds:chars.map((_,i)=>(i+1)*0.01)}})};};
 const opts={apiKey:"test",voiceId:"mock",fetcher:fake,probe:()=>({format:{duration:"2.3"},streams:[{codec_type:"audio"}]})};
 await synthesize(dir,p,opts);assert.equal(calls,p.scenes.length);
 const tl=makeTimeline(p,dir);assert.equal(tl.timing,"elevenlabs-character-alignment");assert.ok(tl.duration<p.duration_seconds);assert.ok(voiceFor(dir,p.scenes[0]));
 const fp=approvalFingerprint(dir,p,tl);await synthesize(dir,p,opts);assert.equal(calls,p.scenes.length);
 p.scenes[0].narration+="补充。";assert.equal(voiceFor(dir,p.scenes[0]),null);assert.equal(makeTimeline(p,dir).timing,"planned-draft");
 await synthesize(dir,p,opts);assert.equal(calls,p.scenes.length+1);assert.notEqual(approvalFingerprint(dir,p,makeTimeline(p,dir)),fp);
 writeFileSync(join(dir,"audio",p.scenes[0].id+".mp3"),"damaged");assert.equal(voiceFor(dir,p.scenes[0]),null);
 assert.equal(alignmentValid({characters:["甲"],character_start_times_seconds:[2],character_end_times_seconds:[1]},"甲"),false);
});
test("CLI 从主题库创建并重建项目，不覆盖用户素材；正式渲染不能绕过审核",t=>{
 const root=temp(t),id=index.topics[0].id,dir=join(root,id);
 const cli=(...args)=>spawnSync(process.execPath,["scripts/motionforge.mjs",...args],{encoding:"utf8",env:{...process.env,MOTIONFORGE_WORKSPACE:root}});
 let r=cli("init",id);assert.equal(r.status,0,r.stderr);assert.ok(existsSync(join(dir,"index.html")));
 writeFileSync(join(dir,"assets","notes.txt"),"keep");r=cli("build",id);assert.equal(r.status,0,r.stderr);assert.equal(readFileSync(join(dir,"assets","notes.txt"),"utf8"),"keep");
 assert.notEqual(cli("init",id).status,0);
 r=cli("render",id,"--final");assert.notEqual(r.status,0);assert.match(r.stderr,/缺少正式美术/);
 r=cli("approve",id);assert.notEqual(r.status,0);assert.match(r.stderr,/明确确认/);
});

test("图片生成接口、第一镜参考图、封面与防重复付费（模拟 API）",async t=>{
 const root=temp(t),p=sample(),dir=join(root,p.id);initProject(dir,p);const calls=[];
 const fake=async (url,options)=>{calls.push({url,body:options.body});return {ok:true,json:async()=>({data:[{b64_json:Buffer.from("RIFFxxxxWEBPmock").toString("base64")}]})};};
 const opts={apiKey:"mock",fetcher:fake,probe:()=>({streams:[{codec_type:"video",width:1536,height:1024}]})};
 const a=await generateArt(dir,p,opts);assert.equal(a.length,p.scenes.length+1);assert.equal(calls.length,p.scenes.length+1);
 assert.match(calls[0].url,/generations$/);assert.match(calls[1].url,/edits$/);assert.ok(calls[1].body.get("image[]"));
 assert.ok(existsSync(join(dir,"assets","cover.webp")));
 await generateArt(dir,p,opts);assert.equal(calls.length,p.scenes.length+1);
 await generateArt(dir,p,{...opts,only:"s02",regenerate:true});assert.equal(calls.length,p.scenes.length+2);
});
