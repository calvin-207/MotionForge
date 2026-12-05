import {spawnSync} from "node:child_process";
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
import {VIDEO,scenes} from "../projects/ai-math-proof/storyboard.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const project=join(root,"projects","ai-math-proof"),audioDir=join(project,"audio"),assetsDir=join(project,"assets");
const temp=mkdtempSync(join(tmpdir(),"mf-ai-math-"));
mkdirSync(audioDir,{recursive:true});mkdirSync(assetsDir,{recursive:true});
function run(cmd,args){const r=spawnSync(cmd,args,{encoding:"utf8",maxBuffer:1024*1024});if(r.error)throw r.error;if(r.status!==0)throw new Error(cmd+"执行失败："+(r.stderr||r.stdout));return r.stdout||"";}
function duration(path){return Number(run("ffprobe",["-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",path]).trim());}
function available(cmd){const r=spawnSync(cmd,["--version"],{encoding:"utf8"});return !r.error&&r.status===0;}
const speech=process.env.ESPEAK_BIN||(available("espeak-ng")?"espeak-ng":"espeak");
const segments=[];
try{
 for(let i=0;i<scenes.length;i++){
  const scene=scenes[i],slot=scene.end-scene.start,wav=join(temp,"voice-"+(i+1)+".wav");
  let spoken=false;
  for(const speed of [180,195,210]){
   run(speech,["-v","zh","-s",String(speed),"-p","48","-w",wav,scene.narration]);
   if(duration(wav)<=slot-.25){spoken=true;break;}
  }
  if(!spoken)throw new Error("旁白超出镜头时长："+scene.id);
  const padded=join(temp,"segment-"+(i+1)+".wav");
  run("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",wav,"-af","loudnorm=I=-18:TP=-2:LRA=7,apad,atrim=duration="+slot.toFixed(3)+",afade=t=out:st="+Math.max(0,slot-.28).toFixed(3)+":d=0.28","-ar","44100","-ac","1","-c:a","pcm_s16le",padded]);
  segments.push(padded);
 }
 const list=join(temp,"concat.txt");
 writeFileSync(list,segments.map(p=>"file '"+p+"'").join("\n")+"\n");
 const narration=join(audioDir,"narration.mp3");
 run("ffmpeg",["-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",list,"-t",String(VIDEO.duration),"-ar","44100","-ac","1","-c:a","libmp3lame","-b:a","128k",narration]);
 const ambient=join(assetsDir,"ambient-bed.mp3");
 const source="aevalsrc=0.018*sin(2*PI*130.81*t)+0.012*sin(2*PI*164.81*t)+0.010*sin(2*PI*196*t)+0.006*sin(2*PI*261.63*t):s=44100:d="+VIDEO.duration;
 run("ffmpeg",["-hide_banner","-loglevel","error","-y","-f","lavfi","-i",source,"-af","lowpass=f=1400,tremolo=f=0.10:d=0.18,afade=t=in:st=0:d=2,afade=t=out:st=56:d=4","-c:a","libmp3lame","-b:a","96k","-ar","44100",ambient]);
 const meta={provider:speech,formal:false,duration:VIDEO.duration,scenes:scenes.map(s=>({id:s.id,start:s.start,end:s.end,narration:s.narration})),note:"本地中文机械语音，仅用于节奏与音画同步预览；不是正式配音或人工审听结果。"};
 writeFileSync(join(audioDir,"voice-preview.json"),JSON.stringify(meta,null,2)+"\n");
 console.log(JSON.stringify({narration,ambient,duration:VIDEO.duration,provider:speech},null,2));
}finally{rmSync(temp,{recursive:true,force:true});}
