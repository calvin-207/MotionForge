// 规则导演和受限模型导演共用同一份可审计镜头契约。
export const layouts=["hero","split","reverse","detail","recap"];
export const motions=["push","pull","pan-left","pan-right","still"];
export function rulePlan(p){
 const shots=p.scenes.map((s,i)=>{
  const text=s.visual+" "+s.camera+" "+s.on_screen_text;
  let layout=i===0?"hero":i===p.scenes.length-1?"recap":/微距|特写|剖面|结构示意|细节/.test(text)?"detail":i%2===0?"reverse":"split";
  let motion=/拉远|拉开/.test(text)?"pull":/静止|固定/.test(text)?"still":i%3===1?"pan-left":i%3===2?"pan-right":"push";
  return {id:s.id,layout,motion,rationale:i===0?"用大画面建立问题":i===p.scenes.length-1?"收束知识结论":"依据画面语义与前后镜头构图变化安排",artDirection:"遵循既定风格，主体和关键动作清晰；"+(layout==="hero"?"预留左侧标题空间":layout==="detail"?"关键结构居中，减少背景干扰":"主体置于画面中央，四周保留裁切余量")};
 });
 return {version:1,method:"rules",shots};
}
export function validatePlan(p,plan){
 if(!plan||plan.version!==1||!["rules","model"].includes(plan.method)||!Array.isArray(plan.shots)||plan.shots.length!==p.scenes.length)throw Error("导演计划结构无效");
 for(let i=0;i<plan.shots.length;i++){const s=plan.shots[i];if(s.id!==p.scenes[i].id||!layouts.includes(s.layout)||!motions.includes(s.motion)||typeof s.rationale!=="string"||s.rationale.length>300||typeof s.artDirection!=="string"||s.artDirection.length>500)throw Error("导演镜头契约无效: "+p.scenes[i].id);}
 return plan;
}
export function captionCues(text,start,end,alignment){
 const chars=Array.from(text),groups=[];let first=0;
 for(let i=0;i<chars.length;i++){
  if((/[。！？；，、,.!?;]/u.test(chars[i])&&i-first>=7)||i-first>=21||i===chars.length-1){groups.push([first,i+1]);first=i+1;}
 }
 const span=end-start;
 // 仅当供应商返回逐 Unicode 字符时使用索引；否则退回比例估算并明确标记。
 const exact=alignment&&alignment.characters?.length===chars.length&&alignment.characters.every((c,i)=>c===chars[i]);
 return groups.map(([a,b])=>({text:chars.slice(a,b).join(""),start:start+(exact?alignment.character_start_times_seconds[a]:span*a/chars.length),end:Math.min(end,start+(exact?(b<chars.length?alignment.character_start_times_seconds[b]:alignment.character_end_times_seconds[b-1]):span*b/chars.length)),timing:exact?"aligned":"estimated"})).filter(c=>c.end>c.start);
}

export function knowledgeGraphic(text){
 const separator=text.includes("→")?"→":text.includes("·")?"·":null;
 if(!separator)return null;
 const labels=text.split(separator).map(x=>x.trim()).filter(Boolean);
 if(labels.length<2||labels.length>4||labels.some(x=>Array.from(x).length>12))return null;
 return {type:separator==="→"?"flow":"list",labels};
}
