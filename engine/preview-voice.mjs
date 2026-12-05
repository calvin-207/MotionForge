// 本地 eSpeak NG 只用于低成本听感预览，不生成正式配音、字符对齐或审核凭据。
import { mkdtempSync,rmSync,existsSync,renameSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { probeMedia } from "./production.mjs";
const run=(exe,args)=>{const r=spawnSync(exe,args,{encoding:"utf8",timeout:180000,maxBuffer:2000000});if(r.status!==0)throw Error(exe+" 执行失败: "+(r.error?.message||r.stderr||"").slice(0,600));return r.stdout;};
export function createPreviewVoice(dir,t,input,{voice="cmn",speed=175}={}){
 if(t.timing!=="planned-draft")throw Error("已有正式配音，无需生成本地预览语音");
 if(!/^[a-zA-Z0-9_-]+$/.test(voice)||!Number.isInteger(speed)||speed<90||speed>220)throw Error("语音参数无效");
 const tmp=mkdtempSync(join(dir,".preview-voice-"));
 try{
  const tracks=[];
  for(const s of t.scenes){
   const wav=join(tmp,s.id+".wav"),out=join(tmp,s.id+"-fit.wav"),duration=s.end-s.start;
   run("espeak-ng",["-v",voice,"-s",String(speed),"-w",wav,"--",s.narration]);
   const d=Number(probeMedia(wav).format.duration);
   if(!Number.isFinite(d)||d<=0)throw Error("本地语音时长无效");
   const ratio=Math.max(1,d/Math.max(.2,duration-.15));if(ratio>2)throw Error("本地语音过长，请调整脚本或计划时长");
   run("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",wav,"-af","atempo="+ratio.toFixed(6)+",aresample=44100,apad,atrim=duration="+duration.toFixed(6),"-ac","1","-c:a","pcm_s16le",out]);tracks.push(out);
  }
  const audio=join(tmp,"preview.mp3"),args=tracks.flatMap(p=>["-i",p]),filter=tracks.map((_,i)=>"["+i+":a]").join("")+"concat=n="+tracks.length+":v=0:a=1[a]";
  run("ffmpeg",["-hide_banner","-loglevel","error","-y",...args,"-filter_complex",filter,"-map","[a]","-c:a","libmp3lame","-q:a","4",audio]);
  const video=join(tmp,"preview.mp4");
  run("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",input,"-i",audio,"-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-b:a","128k","-t",String(t.duration),"-movflags","+faststart",video]);
  const media=probeMedia(video);if(!media.streams.some(s=>s.codec_type==="audio")||!media.streams.some(s=>s.codec_type==="video")||Math.abs(Number(media.format.duration)-t.duration)>.5)throw Error("预览视频验收失败");
  const target=join(dir,"draft-local-voice.mp4");renameSync(video,target);
  return {file:target,duration:Number(media.format.duration),provider:"espeak-ng",formal:false,note:"本地机械语音；字幕仅按计划估算，不是正式配音或强制对齐"};
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
