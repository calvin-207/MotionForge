import { createPreviewVoice } from "../engine/preview-voice.mjs";
import { designFor, supportedDesigns } from "../engine/motion-design.mjs";
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, renameSync, rmSync, cpSync, mkdtempSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { readJson, writeJson, validatePack, safeId, initProject, makeTimeline, writeDocuments, assertReady, approvalFingerprint, probeMedia, imageFor, hash, combineNarration, activeDesign } from "../engine/production.mjs";
import { composition, reviewPage } from "../engine/composition.mjs";
import { synthesize } from "../engine/elevenlabs.mjs";
import { generateArt } from "../engine/art.mjs";
import { rulePlan, validatePlan } from "../engine/director.mjs";
import { modelDirector, discoverSignals } from "../engine/model.mjs";
import { inspectAssets, critiqueAssets, repairCandidates } from "../engine/quality.mjs";
import { rankTopics, calendar } from "../engine/operations.mjs";
import { runWorkflow, atomicJson } from "../engine/workflow.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const work=resolve(process.env.MOTIONFORGE_WORKSPACE||join(root,".motionforge"));
const [cmd,id,...args]=process.argv.slice(2);
const index=()=>readJson(join(root,"content-library/index.json"));
const help=()=>console.log("MotionForge: topics | init <id> | import <topic-pack.json> | build <id> | art <id> --paid [--scene <scene-id>] [--regenerate] | voice <id> --paid | approve <id> | lint <id> | check <id> | preview <id> | render <id> [--final] | verify <id> [--final] | export <id> | direct <id> [--model --paid] | quality <id> [--model --paid] | repair <id> --paid [--limit 1] | produce <id> [--paid] [--model] [--repair] [--draft] | rank | calendar [count] | discover --paid | designs | design <id> [--off] | voice-preview <id>");
const modelOpts=()=>({apiKey:process.env.OPENAI_API_KEY,model:process.env.MOTIONFORGE_REASONING_MODEL});
const paid=()=>{if(!args.includes("--paid")&&id!=="--paid")throw Error("需要明确添加 --paid");};
const artOpts=()=>({apiKey:process.env.OPENAI_API_KEY,model:process.env.OPENAI_IMAGE_MODEL||"gpt-image-2",quality:process.env.OPENAI_IMAGE_QUALITY||"high",size:process.env.OPENAI_IMAGE_SIZE||"1536x1024",coverSize:process.env.OPENAI_COVER_SIZE||"1536x864"});
function direction(dir,p){const path=join(dir,"director.json");const s=existsSync(path)?readJson(path):null;return s?.packHash===hash(JSON.stringify(p))?validatePlan(p,s.plan):rulePlan(p);}
function build(dir,p) {
  const t=makeTimeline(p,dir);writeDocuments(dir,p,t);
  writeFileSync(join(dir,"index.html"),composition(t));
  writeFileSync(join(dir,"改稿.html"),reviewPage(p));
  console.log("工程："+dir+"，"+t.duration.toFixed(2)+" 秒，"+t.timing);
  return t;
}
function hf(dir,args) {
  const packagePath=join(root,"node_modules/hyperframes/package.json");
  if(!existsSync(packagePath))throw Error("请先 npm install");
  const pkg=readJson(packagePath),bin=typeof pkg.bin==="string"?pkg.bin:pkg.bin?.hyperframes;
  if(!bin)throw Error("无法找到 HyperFrames CLI");
  const r=spawnSync(process.execPath,[resolve(dirname(packagePath),bin),...args],{cwd:dir,stdio:"inherit"});
  if(r.status!==0)throw Error("HyperFrames 命令失败: "+args[0]+(r.error?": "+r.error.message:""));
}
async function main(){
  if(!cmd||cmd==="help"){help();return;}
  if(cmd==="designs"){console.log(supportedDesigns.join("\n"));return;}
  if(cmd==="topics"){for(const t of index().topics)console.log(t.id+"\t"+t.title+"\t"+t.priority);return;}
  if(["rank","calendar","discover"].includes(cmd)){
    const ops=join(work,"operations");mkdirSync(ops,{recursive:true});
    const load=(n,fallback)=>existsSync(join(ops,n))?readJson(join(ops,n)):fallback;
    const asOf=new Date().toISOString().slice(0,10);
    if(cmd==="discover"){paid();const signals=await discoverSignals(index(),{...modelOpts(),asOf});rankTopics(index(),{signals,asOf});atomicJson(join(ops,"signals-pending-review.json"),signals);console.log(JSON.stringify(signals,null,2));return;}
    const ranked=rankTopics(index(),{signals:load("signals.json",[]),metrics:load("metrics.json",[]),published:load("published.json",[]),asOf});
    const result=cmd==="rank"?ranked:calendar(ranked,id===undefined?7:Number(id));
    atomicJson(join(ops,cmd+".json"),result);console.log(JSON.stringify(result,null,2));return;
  }
  if(cmd==="import"){
    if(!id)throw Error("需要主题包 JSON 路径");const p=validatePack(readJson(resolve(id)));const dir=join(work,p.id);initProject(dir,p);build(dir,p);return;
  }
  const dir=join(work,safeId(id));
  if(cmd==="init"){
    const item=index().topics.find(t=>t.id===id);if(!item)throw Error("未知主题 ID");
    const p=validatePack(readJson(join(root,"content-library",item.path)));initProject(dir,p);build(dir,p);return;
  }
  const p=validatePack(readJson(join(dir,"topic-pack.json")));
  if(p.id!==id)throw Error("项目 ID 与目录不一致");
  if(cmd==="design"||cmd==="design-off"){
    const file=join(dir,"motion-design.json");
    if(cmd==="design-off"||args.includes("--off")){rmSync(file,{force:true});build(dir,p);return;}
    const item=index().topics.find(t=>t.id===id);
    if(!item)throw Error("没有对应的内置原创动画");
    const canonical=readJson(join(root,"content-library",item.path));
    if(JSON.stringify(canonical.scenes)!==JSON.stringify(p.scenes))throw Error("分镜已修改，专业设计需重新匹配，避免内容与画面不一致");
    atomicJson(file,{packHash:hash(JSON.stringify(p)),design:designFor(p)});
    build(dir,p);return;
  }
  if(cmd==="direct"){
    const path=join(dir,"director.json"),packHash=hash(JSON.stringify(p));let plan=direction(dir,p);
    if(args.includes("--model")){paid();if(plan.method!=="model"||args.includes("--refresh"))plan=await modelDirector(p,modelOpts());}
    atomicJson(path,{packHash,plan});build(dir,p);console.log(JSON.stringify(plan,null,2));return;
  }
  if(cmd==="quality"){
    const report=inspectAssets(dir,p);atomicJson(join(dir,"quality.json"),report);
    if(args.includes("--model")){
      paid();const opts=modelOpts(),reviewPath=join(dir,"quality-model.json");
      const packHash=hash(JSON.stringify(p)),assetHash=hash(JSON.stringify(report.items.map(x=>[x.id,x.fileHash])));
      const cached=existsSync(reviewPath)?readJson(reviewPath):null;
      if(!args.includes("--refresh")&&cached?.packHash===packHash&&cached?.assetHash===assetHash&&cached?.model===opts.model)console.log("复用模型质检记录");
      else{const result=await critiqueAssets(dir,p,report,opts);atomicJson(reviewPath,{...result,packHash,assetHash});}
    }
    console.log(JSON.stringify(report,null,2));return;
  }
  if(cmd==="repair"){
    paid();const path=join(dir,"quality-model.json");if(!existsSync(path))throw Error("先执行 quality --model --paid");
    const limitIndex=args.indexOf("--limit"),limit=limitIndex<0?1:Number(args[limitIndex+1]);
    const old=readJson(path),local=inspectAssets(dir,p),results=[];
    if(old.model!==modelOpts().model)throw Error("评审模型变化，请先重新质检");
    const candidates=repairCandidates(old,limit);
    for(const candidate of candidates){
      const original=local.items.find(x=>x.id===candidate.id);
      if(!original||original.fileHash!==candidate.fileHash||old.packHash!==hash(JSON.stringify(p))){results.push({id:candidate.id,status:"stale-review"});continue;}
      const staging=mkdtempSync(join(dir,".repair-"));
      try{
        cpSync(join(dir,"assets"),join(staging,"assets"),{recursive:true});
        await generateArt(staging,p,{...artOpts(),only:candidate.id,regenerate:true,direction:direction(dir,p),revision:candidate.revision});
        const newPath="assets/"+candidate.id+".webp";
        // 若旧素材不是 WebP，先删 staging 的旧版本；绝不修改原工程直到新图验证。
        if(original.path!==newPath)rmSync(join(staging,original.path),{force:true});
        const newLocal=inspectAssets(staging,p),newItem=newLocal.items.find(x=>x.id===candidate.id);
        if(!newItem||newLocal.issues.some(x=>x.id===candidate.id&&x.severity==="error"))throw Error("返工图片本地质检失败");
        const compared=await critiqueAssets(staging,p,{...newLocal,reference:newLocal.items.find(x=>x.id===p.scenes[0].id),items:[newItem]},modelOpts());
        const next=compared.items[0];if(next.score<=candidate.score){results.push({id:candidate.id,status:"kept-original",before:candidate.score,after:next.score});continue;}
        const backup=join(dir,"assets","backups",original.fileHash.slice(0,16));mkdirSync(backup,{recursive:true});copyFileSync(join(dir,original.path),join(backup,original.path.split("/").at(-1)));
        copyFileSync(join(staging,newPath),join(dir,newPath));
        if(original.path!==newPath)rmSync(join(dir,original.path));
        copyFileSync(join(staging,"assets/generation.json"),join(dir,"assets/generation.json"));
        results.push({id:candidate.id,status:"replaced",before:candidate.score,after:next.score});
      }finally{rmSync(staging,{recursive:true,force:true});}
      atomicJson(join(dir,"repair.json"),results);
    }
    atomicJson(join(dir,"repair.json"),results);build(dir,p);console.log(JSON.stringify(results,null,2));return;
  }
  if(cmd==="produce"){
    const useModel=args.includes("--model"),usePaid=args.includes("--paid"),repair=args.includes("--repair");
    if((useModel||repair)&&!usePaid)throw Error("模型和返工需要 --paid");
    if(repair&&!useModel)throw Error("--repair 需要 --model");
    const state=await runWorkflow(dir,{id,vector:!!activeDesign(dir,p),paid:usePaid,model:useModel,repair,renderDraft:args.includes("--draft"),inspect:()=>readJson(join(dir,"quality.json")),execute:async childArgs=>{
      const r=spawnSync(process.execPath,[fileURLToPath(import.meta.url),...childArgs],{cwd:root,stdio:"inherit",env:{...process.env,MOTIONFORGE_WORKSPACE:work}});
      if(r.status!==0)throw Error("生产阶段失败: "+childArgs[0]);
    }});console.log(JSON.stringify(state,null,2));return;
  }
  if(cmd==="art"){
    if(!args.includes("--paid"))throw Error("此命令可能产生图片费用，请明确添加 --paid");
    const i=args.indexOf("--scene");if(i>=0&&!args[i+1])throw Error("--scene 需要镜头 ID");
    if(activeDesign(dir,p)&&(i<0||args[i+1]!=="cover"))throw Error("专业动画模式只需封面；请使用 --scene cover 或 design --off");
    const result=await generateArt(dir,p,{apiKey:process.env.OPENAI_API_KEY,model:process.env.OPENAI_IMAGE_MODEL||"gpt-image-2",quality:process.env.OPENAI_IMAGE_QUALITY||"high",size:process.env.OPENAI_IMAGE_SIZE||"1536x1024",coverSize:process.env.OPENAI_COVER_SIZE||"1536x864",direction:direction(dir,p),regenerate:args.includes("--regenerate"),only:i>=0?args[i+1]:null});
    console.log(JSON.stringify(result,null,2));build(dir,p);return;
  }
  if(cmd==="voice"){if(!args.includes("--paid"))throw Error("此命令可能产生语音费用，请明确添加 --paid");await synthesize(dir,p,{apiKey:process.env.ELEVENLABS_API_KEY,voiceId:process.env.ELEVENLABS_VOICE_ID,modelId:process.env.ELEVENLABS_MODEL_ID||"eleven_multilingual_v2"});combineNarration(dir,build(dir,p));return;}
  if(cmd==="build"){build(dir,p);return;}
  const t=build(dir,p);
  if(cmd==="approve"){
    if(!args.includes("--reviewed"))throw Error("审核资料、版权、画面、音频及预览后，使用 approve <id> --reviewed 明确确认");
    assertReady(dir,p,t,{approved:false});writeJson(join(dir,"review.json"),{fingerprint:approvalFingerprint(dir,p,t),approvedAt:new Date().toISOString(),reviewer:"local-operator",scope:"操作者确认事实、版权、画面和音频"});console.log("已记录操作者审核确认");return;
  }
  if(["lint","check","preview"].includes(cmd)){hf(dir,[cmd]);return;}
  const final=args.includes("--final")||cmd==="export",out=join(dir,final?"final.mp4":"draft.mp4");
  const receipt=out+".json";
  const fingerprint=()=>approvalFingerprint(dir,p,t);
  function verify(){
    if(final)assertReady(dir,p,t);
    if(!existsSync(receipt))throw Error("缺少渲染记录，请重新渲染");
    const r=readJson(receipt);if(r.fingerprint!==fingerprint()||r.videoHash!==hash(readFileSync(out)))throw Error("成片或生产资料已变化，请重新渲染");
    const m=probeMedia(out),v=m.streams.find(s=>s.codec_type==="video"),a=m.streams.find(s=>s.codec_type==="audio"),duration=Number(m.format.duration);
    const [n,d]=(v?.r_frame_rate||"0/1").split("/").map(Number);
    if(!v||v.width<1280||v.height<720||!Number.isFinite(n/d)||n/d<24||!Number.isFinite(duration)||Math.abs(duration-t.duration)>1.5||(t.timing!=="planned-draft"&&!a))throw Error("成片时长、分辨率、帧率或音轨未通过验收");
    return {file:out,duration,width:v.width,height:v.height,fps:n/d,audio:!!a};
  }
  if(cmd==="render"){
    if(final)assertReady(dir,p,t);
    hf(dir,["render","--quality",final?"standard":"draft","--workers","1","--output",out]);
    writeJson(receipt,{fingerprint:fingerprint(),videoHash:hash(readFileSync(out)),quality:final?"standard":"draft"});console.log(out);return;
  }
  if(cmd==="verify"){console.log(JSON.stringify(verify(),null,2));return;}
  if(cmd==="voice-preview"){if(final)throw Error("本地语音仅用于草稿");verify();const r=createPreviewVoice(dir,t,out);writeJson(join(dir,"draft-local-voice.json"),r);console.log(JSON.stringify(r,null,2));return;}
  if(cmd==="export"){
    const metadata=verify(),target=join(dir,"delivery-"+fingerprint().slice(0,12)),tmp=target+".tmp";
    if(existsSync(target)||existsSync(tmp))throw Error("交付目录已存在，请检查现有文件: "+target);
    combineNarration(dir,t);
    mkdirSync(tmp,{recursive:true});
    try{
      const cover=imageFor(dir,"cover");
      const outputFiles=["final.mp4","final.mp4.json","topic-pack.json","资料.md","疑问.md","改稿.html","定稿.md","旁白稿.txt","旁白.mp3","旁白合成.json","字幕.srt","旁白对齐.json","发布.md","timeline.json","素材清单.json","review.json","index.html","导演分镜.json",cover];
      if(t.motionDesign)outputFiles.push("motion-design.json");
      for(const s of t.scenes){outputFiles.push(s.audio,"audio/"+s.id+".json");if(s.asset)outputFiles.push(s.asset);if(s.foreground)outputFiles.push(s.foreground);}
      for(const f of new Set(outputFiles)){const dst=join(tmp,f);mkdirSync(dirname(dst),{recursive:true});copyFileSync(join(dir,f),dst);}
      copyFileSync(join(dir,cover),join(tmp,"cover."+cover.split(".").at(-1)));
      writeJson(join(tmp,"验收.json"),metadata);renameSync(tmp,target);
    }catch(err){rmSync(tmp,{recursive:true,force:true});throw err;}
    console.log(target);return;
  }
  throw Error("未知命令 "+cmd);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
