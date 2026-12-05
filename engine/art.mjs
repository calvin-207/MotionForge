import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { hash, imageFor, probeMedia, writeJson, readJson, validatePack } from "./production.mjs";

const mime=path=>path.endsWith(".webp")?"image/webp":path.endsWith(".png")?"image/png":"image/jpeg";
export async function generateArt(dir,p,{apiKey,model="gpt-image-2",quality="high",size="1536x1024",coverSize="1536x864",regenerate=false,only=null,direction=null,revision=null,fetcher=fetch,probe=probeMedia}={}) {
  validatePack(p);
  if(!apiKey)throw Error("请配置 OPENAI_API_KEY");
  if(!["low","medium","high","auto"].includes(quality))throw Error("无效图片质量配置");
  if(only&&!p.scenes.some(s=>s.id===only)&&only!=="cover")throw Error("未知素材 ID: "+only);
  mkdirSync(join(dir,"assets"),{recursive:true});
  const manifestPath=join(dir,"assets","generation.json"),manifest=existsSync(manifestPath)?readJson(manifestPath):{version:1,assets:{}};
  const style=p.asset_direction;
  const jobs=[...p.scenes.map(s=>({id:s.id,prompt:"主题："+p.title+"。镜头："+s.asset_prompt+"。画面说明："+s.visual})),{id:"cover",prompt:p.cover.prompt}];
  const result=[];
  for(const job of jobs){
    if(only&&job.id!==only)continue;
    const existing=imageFor(dir,job.id),anchor=job.id===p.scenes[0].id?null:imageFor(dir,p.scenes[0].id);
    const ref=anchor?readFileSync(join(dir,anchor)):null;
    const prompt=[style.style,style.continuity,job.prompt,direction?.shots?.find(x=>x.id===job.id)?.artDirection??"",revision??"",ref?"参考图仅用作美术风格、角色特征与材质连续性；请根据当前镜头重新设计构图和动作，不要照搬原画。":"建立明确且可复用的视觉风格。","负面要求："+style.negative_prompt,"构图主体明确，留足裁切空间，不绘制文字、公式或标签；由程序叠加。"].join("\n");
    const params={model,quality,size:job.id==="cover"?coverSize:size,output_format:"webp",output_compression:90,n:1,prompt};
    const configHash=hash(JSON.stringify({params,reference:ref?hash(ref):null}));
    const previous=manifest.assets[job.id];
    if(existing&&!regenerate){
      const matched=previous?.configHash===configHash&&previous?.file===existing&&previous?.fileHash===hash(readFileSync(join(dir,existing)));
      result.push({id:job.id,status:matched?"cached":"existing-unmodified",path:existing});continue;
    }
    let body,headers={Authorization:"Bearer "+apiKey},url="https://api.openai.com/v1/images/generations";
    if(ref){
      url="https://api.openai.com/v1/images/edits";body=new FormData();
      for(const [k,v] of Object.entries(params))body.append(k,String(v));
      body.append("image[]",new Blob([ref],{type:mime(anchor)}),anchor.split("/").at(-1));
    }else{headers["Content-Type"]="application/json";body=JSON.stringify(params);}
    const resp=await fetcher(url,{method:"POST",headers,body,signal:AbortSignal.timeout(240000)});
    if(!resp.ok)throw Error("图片服务 HTTP "+resp.status+"，素材 "+job.id+"；不自动重试付费请求");
    const data=await resp.json(),encoded=data.data?.[0]?.b64_json;
    if(typeof encoded!=="string"||!encoded)throw Error("图片服务未返回有效图像: "+job.id);
    const buffer=Buffer.from(encoded,"base64"),file="assets/"+job.id+".webp",dest=join(dir,file),tmp=dest+".tmp.webp";
    try{
      if(buffer.length<12||buffer.subarray(0,4).toString()!=="RIFF"||buffer.subarray(8,12).toString()!=="WEBP")throw Error("返回文件不是 WebP: "+job.id);
      writeFileSync(tmp,buffer);const stream=probe(tmp).streams.find(s=>s.codec_type==="video");
      if(!stream||stream.width<1280||stream.height<720)throw Error("生成图片尺寸不足: "+job.id);
      renameSync(tmp,dest);
      manifest.assets[job.id]={provider:"openai-image",model,quality,prompt,configHash,reference:anchor,file,fileHash:hash(buffer),width:stream.width,height:stream.height};
      writeJson(manifestPath,manifest);
      result.push({id:job.id,status:"generated",path:file});
    }finally{if(existsSync(tmp))rmSync(tmp);}
  }
  return result;
}
