import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, renameSync, rmSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { readJson, writeJson, validatePack, safeId, initProject, makeTimeline, writeDocuments, assertReady, approvalFingerprint, probeMedia, imageFor, hash, combineNarration } from "../engine/production.mjs";
import { composition, reviewPage } from "../engine/composition.mjs";
import { synthesize } from "../engine/elevenlabs.mjs";
import { generateArt } from "../engine/art.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const work=resolve(process.env.MOTIONFORGE_WORKSPACE||join(root,".motionforge"));
const [cmd,id,...args]=process.argv.slice(2);
const index=()=>readJson(join(root,"content-library/index.json"));
const help=()=>console.log("MotionForge: topics | init <id> | import <topic-pack.json> | build <id> | art <id> --paid [--scene <scene-id>] [--regenerate] | voice <id> --paid | approve <id> | lint <id> | check <id> | preview <id> | render <id> [--final] | verify <id> [--final] | export <id>");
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
  if(cmd==="topics"){for(const t of index().topics)console.log(t.id+"\t"+t.title+"\t"+t.priority);return;}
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
  if(cmd==="art"){
    if(!args.includes("--paid"))throw Error("此命令可能产生图片费用，请明确添加 --paid");
    const i=args.indexOf("--scene");if(i>=0&&!args[i+1])throw Error("--scene 需要镜头 ID");
    const result=await generateArt(dir,p,{apiKey:process.env.OPENAI_API_KEY,model:process.env.OPENAI_IMAGE_MODEL||"gpt-image-2",quality:process.env.OPENAI_IMAGE_QUALITY||"high",size:process.env.OPENAI_IMAGE_SIZE||"1536x1024",coverSize:process.env.OPENAI_COVER_SIZE||"1536x864",regenerate:args.includes("--regenerate"),only:i>=0?args[i+1]:null});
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
  if(cmd==="export"){
    const metadata=verify(),target=join(dir,"delivery-"+fingerprint().slice(0,12)),tmp=target+".tmp";
    if(existsSync(target)||existsSync(tmp))throw Error("交付目录已存在，请检查现有文件: "+target);
    combineNarration(dir,t);
    mkdirSync(tmp,{recursive:true});
    try{
      const cover=imageFor(dir,"cover");
      const outputFiles=["final.mp4","final.mp4.json","topic-pack.json","资料.md","疑问.md","改稿.html","定稿.md","旁白稿.txt","旁白.mp3","旁白合成.json","字幕.srt","旁白对齐.json","发布.md","timeline.json","素材清单.json","review.json","index.html",cover];
      for(const s of t.scenes)outputFiles.push(s.asset,s.audio,"audio/"+s.id+".json");
      for(const f of new Set(outputFiles)){const dst=join(tmp,f);mkdirSync(dirname(dst),{recursive:true});copyFileSync(join(dir,f),dst);}
      copyFileSync(join(dir,cover),join(tmp,"cover."+cover.split(".").at(-1)));
      writeJson(join(tmp,"验收.json"),metadata);renameSync(tmp,target);
    }catch(err){rmSync(tmp,{recursive:true,force:true});throw err;}
    console.log(target);return;
  }
  throw Error("未知命令 "+cmd);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
