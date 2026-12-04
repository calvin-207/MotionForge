export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export function sample(scenes,time){if(!scenes.length)throw Error('缺少场景');const t=clamp(time,0,scenes.at(-1).end);const i=scenes.findIndex(s=>t<s.end);const index=i<0?scenes.length-1:i;const scene=scenes[index];return {scene,index,progress:clamp((t-scene.start)/(scene.end-scene.start)),time:t};}
