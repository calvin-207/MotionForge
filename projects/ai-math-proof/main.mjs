import { VIDEO, scenes, validateStoryboard } from "./storyboard.mjs";
validateStoryboard();
const $ = selector => document.querySelector(selector);
const timeline = gsap.timeline({ paused: true });
const camera = $("#map-camera");
const pose = scene => ({x:VIDEO.width/2-scene.focus.x*scene.zoom,y:VIDEO.height/2-scene.focus.y*scene.zoom,scale:scene.zoom});
timeline.fromTo("#sea-glow-a",{x:-90,y:0,autoAlpha:.28},{x:1640,y:-80,autoAlpha:.52,duration:VIDEO.duration,ease:"none",immediateRender:false},0);
timeline.fromTo("#sea-glow-b",{x:380,y:0,autoAlpha:.2},{x:-1080,y:70,autoAlpha:.4,duration:VIDEO.duration,ease:"none",immediateRender:false},0);
timeline.set("#knowledge",{autoAlpha:0,y:28,scale:.97},0);
timeline.set(".visual-stage",{autoAlpha:0},0);
timeline.set("#success",{autoAlpha:0,scale:.86},0);
timeline.set("#hero-title",{autoAlpha:1,y:0},0);
timeline.set("#presenter",{x:0,y:0,scale:.88},0);
timeline.set("#robot-buddy",{autoAlpha:1,x:0,y:0,rotation:0},0);
const pins={1:"#pin-one .pin-dot",2:"#pin-two .pin-dot",3:"#pin-three .pin-dot",4:"#pin-four .pin-dot"};
for(const scene of scenes){
 const at=scene.start,p=cameraPose(scene);
 timeline.set("#chapter",{textContent:scene.chapter},at);
 timeline.set("#progress-label",{textContent:scene.progress},at);
 timeline.set("#presenter-dialog",{textContent:scene.presenterText},at);
 timeline.set("#subtitle",{textContent:scene.subtitle},at);
 timeline.set("#card-footnote",{textContent:scene.footnote},at);
 timeline.set("#card-number",{textContent:String(Math.max(1,Math.min(4,scene.stage)))},at);
 timeline.set("#card-title",{textContent:scene.cardTitle},at);
 timeline.set("#card-copy",{textContent:scene.cardCopy},at);
 timeline.to(camera,{x:p.x,y:p.y,scale:p.scale,duration:scene.stage===0||scene.stage===5?1.1:1.35,ease:"power2.inOut"},at);
 timeline.to("#presenter",{x:scene.presenter.x,y:scene.presenter.y,scale:1,duration:.82,ease:"power2.out"},at+.12);
 timeline.to("#robot-buddy",{x:scene.robot.x,y:scene.robot.y,rotation:scene.stage%2===0?3:-3,duration:.9,ease:"power2.inOut"},at+.22);
 timeline.to("#robot-buddy",{y:scene.robot.y-8,duration:.8,yoyo:true,repeat:1,ease:"sine.inOut"},at+1.2);
 timeline.fromTo("#subtitle",{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.55,ease:"power3.out",immediateRender:false},at+.15);
 if(scene.stage===0)timeline.to("#hero-title",{autoAlpha:1,y:0,duration:.45},at);
 else timeline.to("#hero-title",{autoAlpha:0,y:-28,duration:.55},at);
 timeline.set(".visual-stage",{autoAlpha:0},at);
 if(scene.cardMode){
  timeline.set("#"+scene.cardMode+"-visual",{autoAlpha:1},at+.28);
  timeline.fromTo("#knowledge",{autoAlpha:0,y:32,scale:.97},{autoAlpha:1,y:0,scale:1,duration:.72,ease:"back.out(1.12)",immediateRender:false},at+.24);
 }else timeline.to("#knowledge",{autoAlpha:0,y:22,scale:.98,duration:.42},at);
 for(let stage=1;stage<=4;stage++)timeline.set("#seg-"+stage,{className:stage<=Math.min(scene.stage,4)?"progress-segment active":"progress-segment"},at);
 if(scene.stage>=1&&scene.stage<=4)timeline.to(pins[scene.stage],{scale:1.18,duration:.32,yoyo:true,repeat:3,ease:"power1.inOut"},at+.38);
 if(scene.stage===1){
  timeline.fromTo("#problem-given",{autoAlpha:0,x:-38,scale:.94},{autoAlpha:1,x:0,scale:1,duration:.62,ease:"power2.out",immediateRender:false},at+1);
  timeline.fromTo("#problem-goal",{autoAlpha:0,x:38,scale:.94},{autoAlpha:1,x:0,scale:1,duration:.62,ease:"power2.out",immediateRender:false},at+1.28);
  timeline.fromTo("#problem-arrow-line",{strokeDasharray:150,strokeDashoffset:150},{strokeDashoffset:0,duration:.7,ease:"power1.out",immediateRender:false},at+1.8);
 }
 if(scene.stage===2){
  timeline.fromTo(".condition-chip",{autoAlpha:0,y:28,scale:.94},{autoAlpha:1,y:0,scale:1,duration:.5,stagger:.2,ease:"back.out(1.2)",immediateRender:false},at+.95);
  timeline.fromTo("#decompose-arrow",{autoAlpha:0,y:-12},{autoAlpha:1,y:0,duration:.45,ease:"power2.out",immediateRender:false},at+2);
  timeline.fromTo("#middle-target",{autoAlpha:0,y:20,scale:.96},{autoAlpha:1,y:0,scale:1,duration:.65,ease:"back.out(1.15)",immediateRender:false},at+2.35);
 }
 if(scene.stage===3){
  timeline.fromTo(".proof-node",{autoAlpha:0,y:24,scale:.94},{autoAlpha:1,y:0,scale:1,duration:.55,stagger:.25,ease:"power2.out",immediateRender:false},at+.95);
  timeline.fromTo("#proof-line-1",{strokeDasharray:100,strokeDashoffset:100},{strokeDashoffset:0,duration:.55,ease:"power1.out",immediateRender:false},at+1.55);
  timeline.fromTo("#proof-line-2",{strokeDasharray:100,strokeDashoffset:100},{strokeDashoffset:0,duration:.55,ease:"power1.out",immediateRender:false},at+2.15);
 }
 if(scene.stage===4){
  timeline.fromTo(".check-row",{autoAlpha:0,x:-26},{autoAlpha:1,x:0,duration:.48,stagger:.45,ease:"power2.out",immediateRender:false},at+.9);
  timeline.fromTo("#gap-warning",{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.42,ease:"power2.out",immediateRender:false},at+3);
  timeline.fromTo("#fix-check",{autoAlpha:0,y:12,scale:.96},{autoAlpha:1,y:0,scale:1,duration:.5,ease:"back.out(1.15)",immediateRender:false},at+4.2);
 }
 if(scene.stage===5){
  timeline.to("#robot-buddy",{autoAlpha:0,scale:.86,duration:.45},at+.2);
  timeline.fromTo("#success",{autoAlpha:0,scale:.86},{autoAlpha:1,scale:1,duration:.9,ease:"back.out(1.18)",immediateRender:false},at+.45);
  timeline.fromTo("#success-stars",{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.6,ease:"back.out(1.4)",immediateRender:false},at+1.25);
 }
}
window.__timelines=window.__timelines||{};
window.__timelines[VIDEO.id]=timeline;
