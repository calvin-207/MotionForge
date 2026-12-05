import { designFor, svgScene } from "./motion-design.mjs";
import { rulePlan, validatePlan, captionCues, knowledgeGraphic } from "./director.mjs";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
export const readJson = p => JSON.parse(readFileSync(p,"utf8"));
export const writeJson = (p,v) => writeFileSync(p,JSON.stringify(v,null,2)+"\n");
export const hash = v => createHash("sha256").update(v).digest("hex");
export const safeId = id => { if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(id ?? "")) throw Error("非法项目 ID"); return id; };
const nonempty = s => typeof s==="string" && s.trim().length>0;
export const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function validatePack(p) {
  safeId(p.id);
  if(!nonempty(p.title)||!nonempty(p.hook)||!Array.isArray(p.scenes)||!p.scenes.length||!Array.isArray(p.sources)||!p.sources.length||!p.asset_direction||!p.cover||!p.publishing||!Array.isArray(p.fact_guardrails)||!p.fact_guardrails.length) throw Error("主题包缺少必要内容");
  let t=0; const ids=new Set();
  for(const s of p.scenes) {
    safeId(s.id); if(ids.has(s.id)) throw Error("重复镜头: "+s.id); ids.add(s.id);
    if(s.start!==t||!Number.isFinite(s.end)||s.end<=s.start) throw Error("时间轴不连续: "+s.id);
    for(const k of ["narration","visual","on_screen_text","asset_prompt","camera","sound"]) if(!nonempty(s[k])) throw Error("缺少 "+k+": "+s.id);
    t=s.end;
  }
  if(t!==p.duration_seconds) throw Error("主题包时长不一致");
  for(const s of p.sources) {if(!nonempty(s.title)||!/^https:\/\//.test(s.url??"")) throw Error("来源缺失或格式错误");}
  return p;
}
export function probeMedia(path) {
  const r=spawnSync("ffprobe",["-v","error","-show_entries","format=duration:stream=codec_type,width,height,r_frame_rate,pix_fmt","-of","json",path],{encoding:"utf8"});
  if(r.status!==0) throw Error("ffprobe 无法读取 "+path+": "+(r.stderr||r.error?.message||""));
  return JSON.parse(r.stdout);
}
export function imageFor(dir,id) {
  for(const ext of ["webp","png","jpg","jpeg"]) {
    const name="assets/"+id+"."+ext, path=join(dir,name);
    if(existsSync(path)&&statSync(path).isFile()&&statSync(path).size>0) return name;
  }
  return null;
}
export function alignmentValid(a,text) {
  if(!a||!Array.isArray(a.characters)||!Array.isArray(a.character_start_times_seconds)||!Array.isArray(a.character_end_times_seconds))return false;
  const {characters:c,character_start_times_seconds:s,character_end_times_seconds:e}=a;
  return c.length>0&&c.length===s.length&&s.length===e.length&&c.join("")===text&&s.every((v,i)=>Number.isFinite(v)&&v>=0&&Number.isFinite(e[i])&&e[i]>=v&&(i===0||v>=s[i-1]));
}
export function voiceFor(dir,scene) {
  const path=join(dir,"audio",scene.id+".json"), audio=join(dir,"audio",scene.id+".mp3");
  if(!existsSync(path)||!existsSync(audio))return null;
  const m=readJson(path);
  if(m.textHash!==hash(scene.narration)||m.audioHash!==hash(readFileSync(audio))||!Number.isFinite(m.duration)||m.duration<=0||!alignmentValid(m.alignment,scene.narration)||m.alignment.character_end_times_seconds.some(end=>end>m.duration+0.15))return null;
  return m;
}
export function activeDesign(dir,pack){
  const file=join(dir,"motion-design.json");
  if(!existsSync(file))return null;
  const stored=readJson(file);
  if(stored.packHash!==hash(JSON.stringify(pack)))return null;
  const expected=designFor(pack);
  if(JSON.stringify(stored.design)!==JSON.stringify(expected))throw Error("专业动画设计记录无效");
  return expected;
}
export function makeTimeline(pack,dir) {
  validatePack(pack);
  const planFile=join(dir,"director.json");
  const stored=existsSync(planFile)?readJson(planFile):null;
  const plan=stored?.packHash===hash(JSON.stringify(pack))?validatePlan(pack,stored.plan):rulePlan(pack);
  const motionDesign=activeDesign(dir,pack);
  const voices=pack.scenes.map(s=>voiceFor(dir,s));
  const voiced=voices.every(Boolean);
  let cursor=0;
  const scenes=pack.scenes.map((s,i)=>{
    const v=voiced?voices[i]:null;
    const frames=Math.ceil((v?v.duration+0.45:s.end-s.start)*30);
    const start=cursor/30; cursor+=frames;
    return {...s,start,end:cursor/30,asset:motionDesign?null:imageFor(dir,s.id),vector:!!motionDesign,audio:v?"audio/"+s.id+".mp3":null,audioDuration:v?.duration??null,direction:plan.shots[i],foreground:motionDesign?null:imageFor(dir,s.id+"-foreground"),graphic:knowledgeGraphic(s.on_screen_text),captions:captionCues(s.narration,start,v?start+v.duration:cursor/30,v?.alignment)};
  });
  return {motionDesign,directorMethod:plan.method,id:pack.id,title:pack.title,category:pack.category,width:1920,height:1080,fps:30,duration:cursor/30,timing:voiced?"elevenlabs-character-alignment":"planned-draft",scenes};
}
function stamp(t) { const ms=Math.round(t*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,"0")).join(":")+","+String(ms%1000).padStart(3,"0"); }
export function subtitles(t) {return t.scenes.flatMap(s=>s.captions??[{text:s.narration,start:s.start,end:s.end}]).map((s,i)=>[i+1,stamp(s.start)+" --> "+stamp(s.end),s.text].join("\n")).join("\n\n")+"\n";}
export function approvalFingerprint(dir,p,t) {
  return hash(JSON.stringify({pack:p,timing:t.timing,composition:existsSync(join(dir,"index.html"))?hash(readFileSync(join(dir,"index.html"))):null,cover:imageFor(dir,"cover")?hash(readFileSync(join(dir,imageFor(dir,"cover")))):null,images:t.scenes.map(s=>[s.asset?hash(readFileSync(join(dir,s.asset))):null,s.foreground?hash(readFileSync(join(dir,s.foreground))):null]),audio:t.scenes.map(s=>s.audio?[hash(readFileSync(join(dir,s.audio))),hash(readFileSync(join(dir,"audio",s.id+".json")))]:null)}));
}
export function assertReady(dir,p,t,{approved=true}={}) {
  const missing=t.scenes.filter(s=>!s.asset&&!s.vector).map(s=>s.id);
  if(missing.length)throw Error("缺少正式美术: "+missing.join(", "));
  const cover=imageFor(dir,"cover");if(!cover)throw Error("缺少正式封面 assets/cover.webp");
  const coverStream=probeMedia(join(dir,cover)).streams.find(x=>x.codec_type==="video");
  if(!coverStream||coverStream.width<1280||coverStream.height<720)throw Error("封面尺寸不足 1280×720");
  if(t.timing!=="elevenlabs-character-alignment")throw Error("缺少完整且与脚本一致的配音及字符时间戳");
  for(const s of t.scenes) {
    if(s.vector){if(!activeDesign(dir,p)||!svgScene(t.motionDesign,p.scenes.findIndex(x=>x.id===s.id)))throw Error("专业动画设计失效");}
    else {
    const image=probeMedia(join(dir,s.asset)).streams.find(x=>x.codec_type==="video");
    if(!image||image.width<1280||image.height<720)throw Error("美术尺寸不足 1280×720: "+s.id);
    if(s.foreground){const fg=probeMedia(join(dir,s.foreground)).streams.find(x=>x.codec_type==="video");if(!fg||fg.width!==image.width||fg.height!==image.height||!/(rgba|bgra|argb|abgr|yuva|gbrap|ya8)/i.test(fg.pix_fmt??""))throw Error("前景须与底图同尺寸且包含透明通道: "+s.id);}
    }
    const media=probeMedia(join(dir,s.audio));
    if(!media.streams.some(x=>x.codec_type==="audio")||Math.abs(Number(media.format.duration)-s.audioDuration)>0.15)throw Error("音频元数据不匹配: "+s.id);
  }
  if(approved) {
    const f=join(dir,"review.json");
    if(!existsSync(f)||readJson(f).fingerprint!==approvalFingerprint(dir,p,t))throw Error("正式渲染需要人工审核，或审核后素材已经变化");
  }
}
export function writeDocuments(dir,p,t) {
  writeJson(join(dir,"timeline.json"),t);
  writeJson(join(dir,"导演分镜.json"),{method:t.directorMethod,motionDesign:t.motionDesign,shots:t.scenes.map(s=>({id:s.id,start:s.start,end:s.end,...s.direction,captions:s.captions}))});
  writeFileSync(join(dir,"资料.md"),"# "+p.title+"\n\n选题依据（待发布前复核）：\n\n"+(p.trend_basis??[]).join("\n\n")+"\n\n## 来源待核验\n"+p.sources.map(s=>"- ["+s.title+"]("+s.url+")："+(s.used_for??"")).join("\n")+"\n");
  writeFileSync(join(dir,"疑问.md"),"# 审稿检查\n\n核心问题："+(p.core_question??"")+"\n\n"+p.fact_guardrails.map(s=>"- [ ] "+s).join("\n")+"\n- [ ] 核验来源、发布时间与表述\n- [ ] 检查版权、角色一致性及实际镜头\n");
  writeFileSync(join(dir,"定稿.md"),"# "+p.title+"\n\n> 由 topic-pack.json 生成；未审核时为待审稿。\n\n"+t.scenes.map(s=>"## "+s.id+"｜"+s.start.toFixed(2)+"–"+s.end.toFixed(2)+"s\n\n"+s.narration+"\n\n画面："+s.visual).join("\n\n")+"\n");
  writeFileSync(join(dir,"旁白稿.txt"),p.scenes.map(s=>s.narration).join("\n")+"\n");
  writeFileSync(join(dir,"字幕.srt"),subtitles(t));
  writeJson(join(dir,"素材清单.json"),{style:p.asset_direction,cover:{...p.cover,expected:"assets/cover.webp",asset:imageFor(dir,"cover")},scenes:t.scenes.map(s=>({id:s.id,asset:s.asset,mode:s.vector?"authored-vector":"raster",expected:s.vector?null:"assets/"+s.id+".webp",foreground:{optional:true,expected:"assets/"+s.id+"-foreground.png",asset:s.foreground,prompt:"如需视差：额外提供透明背景的前景 PNG，使用同一构图坐标与背景分辨率，不添加文字；底图需先移除该主体。"},prompt:s.asset_prompt,visual:s.visual,negative:p.asset_direction.negative_prompt}))});
  writeFileSync(join(dir,"发布.md"),"# 发布资料\n\n"+p.publishing.title_options.map(x=>"- "+x).join("\n")+"\n\n"+p.publishing.description+"\n\n"+p.publishing.hashtags.map(x=>"#"+x).join(" ")+"\n\n"+p.publishing.cta+"\n");
  writeJson(join(dir,"旁白对齐.json"),{timing:t.timing,scenes:t.scenes.map(s=>({id:s.id,start:s.start,end:s.end,alignment:s.audio?voiceFor(dir,s).alignment:null}))});
}
export function initProject(dir,p) {
  validatePack(p);
  if(existsSync(dir))throw Error("项目目录已存在；使用 build，避免覆盖用户素材");
  mkdirSync(join(dir,"assets"),{recursive:true});mkdirSync(join(dir,"audio"),{recursive:true});
  writeJson(join(dir,"topic-pack.json"),p);
}

export function combineNarration(dir,t){
  if(t.timing!=="elevenlabs-character-alignment"||t.scenes.some(s=>!s.audio))throw Error("缺少完整配音");
  const out=join(dir,"旁白.mp3"),receipt=join(dir,"旁白合成.json");
  const fingerprint=hash(JSON.stringify(t.scenes.map(s=>({hash:hash(readFileSync(join(dir,s.audio))),start:s.start,end:s.end}))));
  if(existsSync(out)&&existsSync(receipt)){
    const r=readJson(receipt);if(r.fingerprint===fingerprint&&r.audioHash===hash(readFileSync(out)))return out;
  }
  const inputs=t.scenes.flatMap(s=>["-i",join(dir,s.audio)]);
  const filters=t.scenes.map((s,i)=>"["+i+":a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,apad,atrim=duration="+(s.end-s.start).toFixed(6)+",asetpts=PTS-STARTPTS[a"+i+"]");
  filters.push(t.scenes.map((s,i)=>"[a"+i+"]").join("")+"concat=n="+t.scenes.length+":v=0:a=1[out]");
  const r=spawnSync("ffmpeg",["-hide_banner","-loglevel","error","-y",...inputs,"-filter_complex",filters.join(";"),"-map","[out]","-c:a","libmp3lame","-q:a","3",out],{encoding:"utf8"});
  if(r.status!==0)throw Error("旁白合成失败: "+(r.stderr||r.error?.message||""));
  const m=probeMedia(out);
  if(!m.streams.some(s=>s.codec_type==="audio")||Math.abs(Number(m.format.duration)-t.duration)>0.15)throw Error("合成旁白时长与时间轴不一致");
  writeJson(receipt,{fingerprint,audioHash:hash(readFileSync(out)),duration:Number(m.format.duration)});
  return out;
}
