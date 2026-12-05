import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { supportedDesigns,designFor,svgScene } from "../engine/motion-design.mjs";
import { initProject,activeDesign,makeTimeline,readJson,writeJson,hash,assertReady,approvalFingerprint } from "../engine/production.mjs";
import { composition } from "../engine/composition.mjs";
import { inspectAssets } from "../engine/quality.mjs";
import { runWorkflow } from "../engine/workflow.mjs";
const lib=resolve("content-library"),index=readJson(join(lib,"index.json"));
const pack=id=>readJson(join(lib,index.topics.find(t=>t.id===id).path));
const temp=t=>{const dir=mkdtempSync(join(tmpdir(),"mf-vector-"));t.after(()=>rmSync(dir,{recursive:true,force:true}));return dir;};
test("六个专业动画主题的36个原创镜头均具有不同内容、独立对象及合法时间比例",()=>{
 assert.equal(supportedDesigns.length,6);
 const seen=new Set();
 for(const id of supportedDesigns){const p=pack(id),d=designFor(p);assert.equal(d.scenes.length,6);
  for(let i=0;i<6;i++){const svg=svgScene(d,i);assert.match(svg,/<svg/);assert.doesNotMatch(svg,/<script|<foreignObject|https?:\/\/[^" ]+\.(png|jpg)/);assert.ok(!seen.has(svg));seen.add(svg);
   const tracks=[...svg.matchAll(/data-mf-motion="([^"]+)" data-mf-at="([^"]+)"/g)];assert.ok(tracks.length>=3);assert.equal(new Set(tracks.map(x=>x[1])).size,tracks.length);assert.ok(tracks.every(x=>Number(x[2])>=0&&Number(x[2])<=.85));
  }
 }
 assert.equal(seen.size,36);assert.throws(()=>designFor({...pack(supportedDesigns[0]),id:"other-topic"}));
});
test("专业动画需显式启用，脚本变化自动退回通用模式，素材审核仍需要封面",t=>{
 const root=temp(t),p=pack(supportedDesigns[0]),dir=join(root,p.id);initProject(dir,p);
 assert.equal(activeDesign(dir,p),null);assert.equal(makeTimeline(p,dir).scenes[0].vector,false);
 writeJson(join(dir,"motion-design.json"),{packHash:hash(JSON.stringify(p)),design:designFor(p)});
 const t1=makeTimeline(p,dir);assert.ok(t1.scenes.every(s=>s.vector&&!s.asset));assert.match(composition(t1),/layout-vector/);assert.match(composition(t1),/data-mf-motion/);assert.doesNotMatch(composition(t1),/待生成美术/);
 const q=inspectAssets(dir,p);assert.equal(q.vectorItems.length,6);assert.equal(q.issues.filter(x=>x.code==="missing").length,1);assert.equal(q.issues[0].id,"cover");
 assert.throws(()=>assertReady(dir,p,t1),/缺少正式封面/);
 writeFileSync(join(dir,"index.html"),composition(t1));const fp=approvalFingerprint(dir,p,t1);writeFileSync(join(dir,"index.html"),"changed");assert.notEqual(approvalFingerprint(dir,p,t1),fp);
 p.scenes[0].narration+="改稿。";assert.equal(activeDesign(dir,p),null);assert.equal(makeTimeline(p,dir).scenes[0].vector,false);
});
test("CLI 专业模式启用、取消、改稿保护和现有美术保留",t=>{
 const root=temp(t),id=supportedDesigns[0],dir=join(root,id);const cli=(...args)=>spawnSync(process.execPath,["scripts/motionforge.mjs",...args],{encoding:"utf8",env:{...process.env,MOTIONFORGE_WORKSPACE:root}});
 assert.equal(cli("init",id).status,0);writeFileSync(join(dir,"assets","s01.png"),"keep");
 const r=cli("design",id);assert.equal(r.status,0,r.stderr);assert.ok(readJson(join(dir,"timeline.json")).motionDesign);
 assert.notEqual(cli("art",id,"--paid").status,0);assert.equal(cli("design",id,"--off").status,0);assert.equal(readFileSync(join(dir,"assets","s01.png"),"utf8"),"keep");
 const p=readJson(join(dir,"topic-pack.json"));p.scenes[0].narration+="变化。";writeJson(join(dir,"topic-pack.json"),p);assert.notEqual(cli("design",id).status,0);
});
test("专业生产自动编排只付费生成封面，不浪费六张不使用的图片",async t=>{
 const dir=temp(t),calls=[];
 await runWorkflow(dir,{id:"test-topic",paid:true,vector:true,execute:async a=>calls.push(a),inspect:()=>({issues:[]})});
 assert.deepEqual(calls.find(a=>a[0]==="art"),["art","test-topic","--paid","--scene","cover"]);
 assert.ok(!calls.some(a=>a[0]==="approve"));
});
