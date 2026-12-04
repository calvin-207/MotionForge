// 仅生成用于测试的合成图片和测试音，不是科普成片或真实语音。
import { mkdirSync, writeFileSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { readJson, writeJson, hash, probeMedia, initProject } from "../engine/production.mjs";
const root=mkdtempSync(join(tmpdir(),"mf-media-smoke-")),id="media-smoke-test",dir=join(root,id);
const source=readJson(resolve("content-library/topics/2026-science-hotwords/2026-ai-agent/topic-pack.json"));
const pack={...source,id,title:"媒体合成测试（非发布内容）",duration_seconds:4,scenes:source.scenes.slice(0,2).map((s,i)=>({...s,start:i*2,end:(i+1)*2,narration:i===0?"测试甲":"测试乙",on_screen_text:"测试镜头 "+(i+1),visual:"合成测试色块，非正式素材"})),sources:[{id:"fixture",title:"合成测试，不含事实性主张",url:"https://example.com",type:"fixture"}]};
const run=(exe,args,env=process.env)=>{const r=spawnSync(exe,args,{stdio:"inherit",env});if(r.status!==0)throw Error(exe+" failed "+args.join(" "));};
const cli=(...args)=>run(process.execPath,["scripts/motionforge.mjs",...args],{...process.env,MOTIONFORGE_WORKSPACE:root});
try{
 initProject(dir,pack);
 for(const [i,s] of pack.scenes.entries()){
  run("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","color=c="+(i?"0x123f59":"0x436d61")+":s=1536x1024","-frames:v","1","-threads","1",join(dir,"assets",s.id+".png")]);
  const a=join(dir,"audio",s.id+".mp3");
  run("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","sine=frequency="+(440+i*220)+":sample_rate=44100:duration=1.2","-c:a","libmp3lame",a]);
  const chars=Array.from(s.narration);
  // 模拟接口元数据以真实媒体时长验证生产链；测试音绝不能作为正式旁白发布。
  writeJson(join(dir,"audio",s.id+".json"),{provider:"fixture",textHash:hash(s.narration),audioHash:hash(readFileSync(a)),duration:Number(probeMedia(a).format.duration),alignment:{characters:chars,character_start_times_seconds:chars.map((_,i)=>i*0.3),character_end_times_seconds:chars.map((_,i)=>(i+1)*0.3)}});
 }
 run("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","color=c=0x335a64:s=1536x864","-frames:v","1","-threads","1",join(dir,"assets/cover.png")]);
 cli("build",id);cli("lint",id);cli("approve",id,"--reviewed");cli("render",id,"--final");cli("verify",id,"--final");cli("export",id);
 console.log("真实媒体链路验收通过：合成图片、双音轨时序、完整旁白、审核及发布包。此结果仅为工程测试。");
}finally{rmSync(root,{recursive:true,force:true});}
