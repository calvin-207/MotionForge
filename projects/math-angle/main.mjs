const root=document.querySelector('#root');
const $=s=>document.querySelector(s);
const tl=gsap.timeline({paused:true});
const presenter=$('#presenter'),camera=$('#map-camera');
for(let a=0;a<=180;a+=10){const r=a*Math.PI/180,x1=300+210*Math.cos(r),y1=190-165*Math.sin(r),x2=300+((a%30===0)?190:200)*Math.cos(r),y2=190-((a%30===0)?150:157)*Math.sin(r);const l=document.createElementNS('http://www.w3.org/2000/svg','line');Object.entries({x1,y1,x2,y2,stroke:'#729c91','stroke-width':a%30===0?4:2}).forEach(([k,v])=>l.setAttribute(k,v));$('#ticks').append(l)}
const beats=[
{t:0,d:6,title:'数学冒险岛',copy:'从一个点引出两条射线，就组成了一个角。',subtitle:'欢迎来到数学冒险岛！今天我们一起探索角的度量。',x:960,y:540,z:1,px:170,py:735,a:35},
{t:6,d:12,title:'第一关：认识角',copy:'角由一个顶点和两条边组成。角的大小取决于两边张开的程度。',subtitle:'第一关：观察这个图形。顶点在哪里？两条边又在哪里？',x:235,y:780,z:1.55,px:240,py:790,a:45},
{t:18,d:16,title:'第二关：使用量角器',copy:'中心对准顶点，零刻度线对准一条边，再读取另一条边对应的刻度。',subtitle:'第二关：先对中心、再对零线，最后读刻度。',x:960,y:190,z:1.55,px:960,py:260,a:60},
{t:34,d:14,title:'第三关：角的分类',copy:'锐角小于90°；直角等于90°；钝角大于90°且小于180°。',subtitle:'第三关：判断不同角的大小，看看你能否全部答对。',x:1680,y:770,z:1.55,px:1660,py:790,a:120},
{t:48,d:6,title:'闯关成功',copy:'记住：角的大小与两边张开的程度有关。',subtitle:'太棒了！下一次我们继续探索数学世界。',x:960,y:540,z:1,px:960,py:550,a:90}
];
const setBeat=(b)=>{ $('#chapter').textContent=b.title;$('#card-title').textContent=b.title;$('#card-copy').textContent=b.copy;$('#subtitle').textContent=b.subtitle;$('#progress').textContent='数学冒险岛 · '+b.t+'s'; };
beats.forEach((b,i)=>{
 const next=beats[i+1]||b;
 tl.call(()=>setBeat(b),[],b.t);
 tl.to(camera,{x:960-b.x*b.z,y:540-b.y*b.z,scale:b.z,duration:Math.min(2,b.d*.25),ease:'power2.inOut'},b.t);
 tl.to(presenter,{x:b.px-45,y:b.py-65,duration:Math.min(2,b.d*.25),ease:'power2.inOut'},b.t);
 tl.to('#knowledge',{autoAlpha:i===0||i===4?0:1,duration:.7},b.t+.5);
 tl.fromTo('#knowledge',{y:25},{y:0,duration:.6,ease:'back.out(1.5)'},b.t+.5);
 tl.to('#ray',{attr:{d:'M300 190L'+(300+210*Math.cos(b.a*Math.PI/180))+' '+(190-165*Math.sin(b.a*Math.PI/180))},duration:1.2,ease:'power2.inOut'},b.t+.7);
 tl.to('#degree',{textContent:b.a+'°',duration:.2},b.t+1.8);
 if(i===4)tl.to('#success',{autoAlpha:1,scale:1,duration:.8,ease:'back.out(1.5)'},b.t+.5);
});
window.__timelines=window.__timelines||{};
window.__timelines['math-angle']=tl;
