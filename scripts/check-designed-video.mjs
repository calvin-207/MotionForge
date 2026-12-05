import { resolve,join } from "node:path";
import { spawnSync } from "node:child_process";
import { readJson,writeJson,hash } from "../engine/production.mjs";
const dir=resolve(process.argv[2]??"."),t=readJson(join(dir,"timeline.json")),video=join(dir,"draft.mp4");
if(!t.motionDesign||t.scenes.some(s=>!s.vector))throw Error("不是完整的专业动画工程");
function ff(args,options={}){const r=spawnSync("ffmpeg",["-hide_banner","-loglevel","error",...args],{maxBuffer:2000000,timeout:120000,...options});if(r.status!==0)throw Error(String(r.stderr));return r.stdout;}
function frame(time){return ff(["-ss",time.toFixed(3),"-i",video,"-frames:v","1","-vf","crop=1680:630:120:240,scale=160:60","-pix_fmt","rgb24","-f","rawvideo","-"]);}
function delta(a,b){if(a.length!==28800||b.length!==28800)throw Error("关键帧像素尺寸不匹配");return a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0)/a.length;}
const rows=t.scenes.map(s=>{const dur=s.end-s.start,a=frame(s.start+dur*.10),b=frame(s.start+dur*.80),change=delta(a,b);return {id:s.id,change:Number(change.toFixed(2)),lateFrame:hash(b),passed:change>1.5};});
if(rows.some(x=>!x.passed)||new Set(rows.map(x=>x.lateFrame)).size!==rows.length)throw Error("未检测到预期的镜头运动或发现重复画面: "+JSON.stringify(rows));
ff(["-y","-i",video,"-vf","fps=1/10:start_time=3,scale=640:-1,tile=3x2","-frames:v","1",join(dir,"contact.jpg")]);
writeJson(join(dir,"motion-check.json"),{method:"stage-only frame difference",rows,note:"证明画面发生变化，不代表审美或科学事实验收"});
console.log(JSON.stringify(rows,null,2));
