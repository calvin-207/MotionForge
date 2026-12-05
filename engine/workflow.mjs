import { existsSync, readFileSync, writeFileSync, openSync, closeSync, unlinkSync, renameSync } from "node:fs";
import { join } from "node:path";
import { hash, readJson } from "./production.mjs";
export function atomicJson(path,data){const tmp=path+".tmp";writeFileSync(tmp,JSON.stringify(data,null,2)+"\n");renameSync(tmp,path);}
export async function runWorkflow(dir,{id,paid=false,renderDraft=false,execute,inspect,model=false,repair=false,vector=false}){
 const lock=join(dir,"workflow.lock"),journal=join(dir,"workflow.json");
 let fd;try{fd=openSync(lock,"wx");}catch{throw Error("已有生产任务或遗留锁；确认进程停止后清理 workflow.lock");}
 try{
  const state={version:1,id,status:"running",steps:[],startedAt:new Date().toISOString()};
  const record=(step,status,detail)=>{state.steps.push({step,status,detail,time:new Date().toISOString()});atomicJson(journal,state);};
  const run=async(step,args)=>{record(step,"running");await execute(args);record(step,"done");};
  try{
   await run("director",["direct",id,...(model?["--model","--paid"]:[])]);
   if(paid){await run("art",["art",id,"--paid",...(vector?["--scene","cover"]:[])]);await run("voice",["voice",id,"--paid"]);}
   await run("build",["build",id]);await run("quality",["quality",id,...(model?["--model","--paid"]:[])]);
   if(repair){await run("repair",["repair",id,"--paid","--limit","1"]);await run("quality",["quality",id,"--model","--paid"]);}
   const q=inspect();
   if(q.issues.some(i=>i.severity==="error"))record("asset-gate","blocked","存在缺失或无效素材；仍可预览草稿");
   await run("lint",["lint",id]);await run("visual-check",["check",id]);
   if(renderDraft){await run("draft-render",["render",id]);await run("draft-verify",["verify",id]);}
   state.status="awaiting-human-review";state.next="检查资料、素材、音频及预览；人工确认后单独 approve，工作流不自动审批或发布。";atomicJson(journal,state);return state;
  }catch(err){state.status="failed";record("failure","failed",String(err.message).slice(0,1000));throw err;}
 }finally{closeSync(fd);unlinkSync(lock);}
}
