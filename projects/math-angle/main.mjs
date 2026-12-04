import {sample,lerp,ease} from '../../engine/timeline.mjs';
import {scenes} from './storyboard.mjs';
const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';
for(let a=0;a<=180;a+=5){const r=a*Math.PI/180;const el=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:150+125*Math.cos(r),y1:150-125*Math.sin(r),x2:150+(a%10===0?112:119)*Math.cos(r),y2:150-(a%10===0?112:119)*Math.sin(r),stroke:'#7299a0'}))el.setAttribute(k,v);$('ticks').append(el)}
for(let i=0;i<70;i++){const el=document.createElementNS(ns,'path');el.setAttribute('d','M'+(i*137%960)+' '+(i*73%540)+'q10 -3 20 0');el.setAttribute('stroke','#b5e4e8');el.setAttribute('opacity','.3');el.setAttribute('fill','none');$('waves').append(el)}
let time=0,playing=false,last=0;
export function renderAt(t){const {scene,index,progress,time:now}=sample(scenes,t);const prev=scenes[Math.max(0,index-1)];const f=ease(progress*5);const x=lerp(prev.x,scene.x,f),y=lerp(prev.y,scene.y,f),z=lerp(prev.zoom,scene.zoom,f);$('world').style.transform='translate('+((480-x*z)/960*100)+'%,'+((270-y*z)/540*100)+'%) scale('+z+')';$('presenter').setAttribute('transform','translate('+x+' '+y+')');$('chapter').textContent=scene.title;$('progress').textContent='闯关 '+Math.min(index,3)+'/3';$('title').textContent=scene.title;$('card').style.opacity=index===0||index===4?0:f;$('subtitle').textContent=scene.subtitle;const a=lerp(prev.angle,scene.angle,ease(progress*3)),r=a*Math.PI/180;$('ray').setAttribute('d','M150 150L'+(150+125*Math.cos(r))+' '+(150-125*Math.sin(r)));$('degrees').textContent=Math.round(a)+'°';$('seek').value=now;$('clock').value=now.toFixed(1)+'s';}
window.renderAt=renderAt;
function tick(ts){if(playing){if(last)time=Math.min(54,time+(ts-last)/1000);renderAt(time);if(time>=54){playing=false;$('play').textContent='播放'}}last=ts;requestAnimationFrame(tick)}
$('play').onclick=()=>{if(time>=54)time=0;playing=!playing;$('play').textContent=playing?'暂停':'播放'};
$('seek').oninput=e=>{time=Number(e.target.value);renderAt(time)};
renderAt(0);requestAnimationFrame(tick);