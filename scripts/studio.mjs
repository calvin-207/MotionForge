import { supportedDesigns } from "../engine/motion-design.mjs";
import { createServer } from "node:http";
import { readFileSync, existsSync, readdirSync, statSync, realpathSync } from "node:fs";
import { resolve, join, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { safeId, readJson, escapeHtml as e } from "../engine/production.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),work=resolve(process.env.MOTIONFORGE_WORKSPACE||join(root,".motionforge"));
const port=Number(process.env.MOTIONFORGE_PORT||4317);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error("无效端口");
const origin="http://127.0.0.1:"+port;
const mime={html:"text/html; charset=utf-8",json:"application/json; charset=utf-8",md:"text/plain; charset=utf-8",txt:"text/plain; charset=utf-8",srt:"text/plain; charset=utf-8",webp:"image/webp",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",mp3:"audio/mpeg"};
const headers={"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Cache-Control":"no-store","X-Frame-Options":"SAMEORIGIN"};
const send=(res,status,type,body)=>{res.writeHead(status,{"Content-Type":type,...headers});res.end(body);};
const css="body{margin:0;padding:36px;background:#f3f5f0;color:#1b343b;font:16px system-ui;max-width:1150px;margin:auto}h1{font-size:36px}h2{font-size:22px}p{line-height:1.6}section{background:#fff;border:1px solid #dde5dc;border-radius:14px;padding:18px;margin:12px 0}button,a{color:#176767}button{background:#176767;color:white;border:0;border-radius:8px;padding:10px 16px;cursor:pointer}code{background:#e7eeea;padding:3px}a{margin-right:12px}small{color:#687e82}iframe{border:0;width:100%;aspect-ratio:16/9;background:#102b35}input[type=range]{width:100%}";
const page=(title,body)=>'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+'</title><style>'+css+'</style>'+body+'</html>';
function projectList(){return existsSync(work)?readdirSync(work,{withFileTypes:true}).filter(d=>d.isDirectory()&&/^[a-z0-9][a-z0-9-]{1,79}$/.test(d.name)&&existsSync(join(work,d.name,"topic-pack.json"))).map(d=>d.name):[];}
function dashboard(){
 const lib=readJson(join(root,"content-library/index.json")),projects=new Set(projectList());
 const cards=lib.topics.map(t=>'<section><strong>'+e(t.title)+'</strong><p><small>'+e(t.category)+' · '+e(t.id)+' · 编辑优先级 '+t.priority+'</small></p>'+(projects.has(t.id)?'<a href="/project/'+t.id+'">打开工程</a>':'<form method="post" action="/init/'+t.id+'"><button>创建视频工程</button></form>')+'</section>').join("");
 const extra=[...projects].filter(id=>!lib.topics.some(t=>t.id===id)).map(id=>'<section><a href="/project/'+id+'">'+e(id)+'</a></section>').join("");
 return page("MotionForge Studio",'<h1>MotionForge Studio</h1><p>本地内容工作台 · 选择选题、创建工程、审稿和查看视觉草稿。素材生成、配音、正式审核和渲染使用 CLI。</p><h2>选题库</h2>'+cards+(extra?'<h2>导入的项目</h2>'+extra:''));
}
function project(id){
 const dir=join(work,id),p=readJson(join(dir,"topic-pack.json")),t=readJson(join(dir,"timeline.json"));
 const base="/files/"+id+"/",assets=t.scenes.filter(s=>s.asset||s.vector).length;
 return page(p.title,'<p><a href="/">← 选题库</a></p><h1>'+e(p.title)+'</h1><p>美术 '+assets+'/'+t.scenes.length+' · '+e(t.timing)+' · '+t.duration.toFixed(2)+' 秒</p><section><form method="post" action="/build/'+id+'"><button>重新构建</button></form>'+(supportedDesigns.includes(id)?'<form method="post" action="/'+(t.motionDesign?"design-off":"design")+'/'+id+'"><button>'+(t.motionDesign?"切换通用图片模式":"启用专业原创动画")+'</button></form>':"")+'<form method="post" action="/direct/'+id+'"><button>生成导演计划</button></form><form method="post" action="/quality/'+id+'"><button>执行本地素材质检</button></form><p><a target="_blank" href="'+base+encodeURIComponent("导演分镜.json")+'">导演分镜</a><a target="_blank" href="'+base+'quality.json">质检报告（运行后）</a><a target="_blank" href="'+base+encodeURIComponent("改稿.html")+'">改稿</a><a target="_blank" href="'+base+encodeURIComponent("定稿.md")+'">定稿</a><a target="_blank" href="'+base+encodeURIComponent("素材清单.json")+'">素材清单</a><a target="_blank" href="'+base+encodeURIComponent("资料.md")+'">资料</a></p><p>编辑后下载 JSON 并覆盖项目中的 topic-pack.json，再重新构建。工作目录：<code>'+e(dir)+'</code></p></section><h2>视觉预览（仅画面，正式音画预览使用 HyperFrames）</h2><div style="width:100%;aspect-ratio:16/9;position:relative;overflow:hidden"><iframe id="preview" title="分镜预览" src="'+base+'index.html" style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></iframe></div><input id="time" type="range" min="0" max="'+t.duration+'" step="0.033333" value="0"><output id="timeLabel">0.00s</output><script>const f=document.getElementById("preview"),s=document.getElementById("time"),l=document.getElementById("timeLabel");function fit(){f.style.transform="scale("+f.parentElement.clientWidth/1920+")";}function seek(){l.textContent=Number(s.value).toFixed(2)+"s";const tl=f.contentWindow.__timelines?.['+JSON.stringify(id)+'];if(tl)tl.seek(Number(s.value),false);}f.onload=()=>{fit();seek();};s.oninput=seek;window.onresize=fit;fit();</script><section><h2>生产命令</h2><p><code>npm run mf -- produce '+id+' --draft</code> · 自动编排并输出草稿</p><p><code>npm run mf -- art '+id+' --paid</code></p><p><code>npm run mf -- voice '+id+' --paid</code></p><p><code>npm run mf -- preview '+id+'</code></p><p><code>npm run mf -- render '+id+'</code></p><p>正式发布步骤请查看 docs/PRODUCTION.md。</p></section>');
}
const cli=(cmd,id)=>{const r=spawnSync(process.execPath,[join(root,"scripts/motionforge.mjs"),cmd,id],{cwd:root,env:{...process.env,MOTIONFORGE_WORKSPACE:work},encoding:"utf8"});if(r.status!==0)throw Error(r.stderr||r.error?.message||"命令失败");};
function filePath(id,name){
 safeId(id);
 const allowed=["导演分镜.json","quality.json","quality-model.json","workflow.json","repair.json","index.html","改稿.html","定稿.md","资料.md","疑问.md","素材清单.json","旁白稿.txt","字幕.srt","发布.md","timeline.json","旁白对齐.json"];
 if(!allowed.includes(name)&&!/^assets\/[a-z0-9-]+\.(webp|png|jpg|jpeg)$/.test(name)&&!/^audio\/[a-z0-9-]+\.mp3$/.test(name))throw Error("不允许访问此文件");
 const dir=realpathSync(join(work,id)),file=realpathSync(join(dir,name));if(!file.startsWith(dir+sep)||!dir.startsWith(realpathSync(work)+sep)||!statSync(file).isFile())throw Error("无效文件");return file;
}
createServer((req,res)=>{
 try{
  if(req.headers.host!=="127.0.0.1:"+port){send(res,403,"text/plain","Forbidden host");return;}
  const u=new URL(req.url,origin),parts=u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if(req.method==="GET"&&parts.length===0){send(res,200,mime.html,dashboard());return;}
  if(req.method==="POST"&&parts.length===2&&["init","build","direct","quality","design","design-off"].includes(parts[0])){
   if(req.headers.origin!==origin){send(res,403,"text/plain","Forbidden origin");return;}
   const id=safeId(parts[1]);cli(parts[0],id);res.writeHead(303,{Location:"/project/"+id,...headers});res.end();return;
  }
  if(req.method==="GET"&&parts.length===2&&parts[0]==="project"){send(res,200,mime.html,project(safeId(parts[1])));return;}
  if(req.method==="GET"&&parts.length>=3&&parts[0]==="files"){const path=filePath(parts[1],parts.slice(2).join("/"));send(res,200,mime[path.split(".").at(-1)]||"application/octet-stream",readFileSync(path));return;}
  send(res,404,"text/plain; charset=utf-8","未找到页面");
 }catch(err){send(res,400,"text/plain; charset=utf-8",String(err.message));}
}).listen(port,"127.0.0.1",()=>console.log("MotionForge Studio: "+origin));
