import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { hash, voiceFor, alignmentValid, probeMedia, writeJson } from "./production.mjs";
export async function synthesize(dir,pack,{apiKey,voiceId,modelId="eleven_multilingual_v2",fetcher=fetch,probe=probeMedia}={}) {
  if(!apiKey||!voiceId)throw Error("请配置 ELEVENLABS_API_KEY 与 ELEVENLABS_VOICE_ID");
  if(!/^[A-Za-z0-9_-]+$/.test(voiceId))throw Error("无效 voice ID");
  mkdirSync(join(dir,"audio"),{recursive:true});
  for(const s of pack.scenes) {
    const configHash=hash(JSON.stringify({voiceId,modelId,text:s.narration}));
    const cached=voiceFor(dir,s);
    if(cached?.configHash===configHash)continue;
    const resp=await fetcher("https://api.elevenlabs.io/v1/text-to-speech/"+encodeURIComponent(voiceId)+"/with-timestamps?output_format=mp3_44100_128",{
      method:"POST",headers:{"xi-api-key":apiKey,"Content-Type":"application/json"},body:JSON.stringify({text:s.narration,model_id:modelId}),signal:AbortSignal.timeout(120000)
    });
    if(!resp.ok)throw Error("ElevenLabs HTTP "+resp.status+"，镜头 "+s.id+"；不自动重试付费请求");
    const data=await resp.json();
    if(!data.audio_base64||!alignmentValid(data.alignment,s.narration))throw Error("语音服务未返回有效原文字符对齐: "+s.id);
    const audio=Buffer.from(data.audio_base64,"base64"),dest=join(dir,"audio",s.id+".mp3"),tmp=dest+".tmp.mp3";
    try {
      writeFileSync(tmp,audio);
      const media=probe(tmp),duration=Number(media.format.duration);
      if(!Number.isFinite(duration)||duration<=0||!media.streams.some(x=>x.codec_type==="audio")||data.alignment.character_end_times_seconds.at(-1)>duration+0.15)throw Error("音频无效或对齐超过时长");
      renameSync(tmp,dest);
      writeJson(join(dir,"audio",s.id+".json"),{provider:"elevenlabs",configHash,textHash:hash(s.narration),audioHash:hash(audio),duration,alignment:data.alignment});
    }finally{if(existsSync(tmp))rmSync(tmp);}
  }
}
