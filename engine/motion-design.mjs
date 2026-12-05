// Trusted, local SVG artwork. No HTML or executable code is accepted from topic packs.
const C={ink:"#173342",muted:"#65808a",cream:"#fff9ed",paper:"#f3eee1",teal:"#168981",mint:"#a3d8c6",blue:"#507bce",gold:"#efb758",orange:"#dc7654",line:"#c8d5cf",white:"#fffdf7",navy:"#223f54"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rect=(x,y,w,h,fill=C.white,rx=18,stroke="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const line=(x,y,x2,y2,stroke=C.ink,w=5,dash="")=>`<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${dash?'stroke-dasharray="'+dash+'"':""}/>`;
const path=(d,stroke=C.ink,w=5,fill="none")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle=(x,y,r,fill=C.white,stroke="none",sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const txt=(x,y,v,size=34,fill=C.ink,weight=600,anchor="middle")=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="middle">${esc(v)}</text>`;
const g=(x,y,inner)=>`<g transform="translate(${x} ${y})">${inner}</g>`;
const shadow=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#173342" opacity=".09"/>`;
const track=(name,at,html,dx=0,dy=24)=>`<g data-mf-motion="${name}" data-mf-at="${at}" data-mf-dx="${dx}" data-mf-dy="${dy}">${html}</g>`;
const arrow=(x,y,x2,y2,color=C.teal)=>{const a=Math.atan2(y2-y,x2-x);return line(x,y,x2,y2,color,5)+path(`M${x2-15*Math.cos(a-.55)} ${y2-15*Math.sin(a-.55)}L${x2} ${y2}L${x2-15*Math.cos(a+.55)} ${y2-15*Math.sin(a+.55)}`,color,5);};
const chip=(x,y,label,fill=C.mint,w=200)=>rect(x,y,w,58,fill,29)+txt(x+w/2,y+29,label,27);
const check=(x,y,color=C.teal)=>circle(x,y,26,color)+path(`M${x-11} ${y}l8 9 16-19`,C.white,6);
function icon(kind,x,y,color=C.teal){
 let a="";
 if(kind==="map")a=path("M-34 -26L-12 -35 12 -26 34 -35 34 26 12 35 -12 26 -34 35Z",color,5,"none")+line(-12,-35,-12,26,color,4)+line(12,-26,12,35,color,4)+circle(12,0,8,C.orange);
 if(kind==="sun")a=circle(0,0,18,C.gold)+Array.from({length:8},(_,i)=>{const t=i*Math.PI/4;return line(Math.cos(t)*29,Math.sin(t)*29,Math.cos(t)*37,Math.sin(t)*37,C.gold,5)}).join("");
 if(kind==="list")a=rect(-30,-36,60,72,C.white,8,color,4)+[-19,0,19].map(z=>circle(-18,z,4,color)+line(-7,z,18,z,color,4)).join("");
 if(kind==="search")a=circle(-7,-7,24,"none",color,6)+line(11,11,34,34,color,8);
 if(kind==="calendar")a=rect(-34,-31,68,62,C.white,10,color,5)+line(-34,-11,34,-11,color,4)+[-16,0,16].map(z=>circle(z,9,3.5,color)).join("");
 if(kind==="calc")a=rect(-27,-36,54,72,C.white,8,color,5)+rect(-17,-26,34,15,C.mint,3)+[-6,11,26].map(z=>[-12,0,12].map(q=>circle(q,z,3.2,color)).join("")).join("");
 if(kind==="lock")a=rect(-27,-3,54,42,color,9)+path("M-17 -3V-18a17 17 0 0 1 34 0v15",color,6)+circle(0,15,5,C.white);
 if(kind==="mail")a=rect(-34,-23,68,46,C.white,8,color,4)+path("M-33 -22L0 3 33 -22",color,4);
 if(kind==="ticket")a=rect(-34,-23,68,46,C.white,8,color,4)+line(12,-20,12,20,color,3,"5 5")+line(-22,-7,0,-7,color,4)+line(-22,7,-7,7,color,4);
 if(kind==="coin")a=circle(0,0,28,C.gold,C.orange,4)+circle(0,0,19,"none",C.orange,3)+line(0,-12,0,12,C.orange,5);
 return g(x,y,a);
}
function tile(x,y,label,kind,w=210,h=140){return shadow(x+w/2,y+h+6,w*.43,13)+rect(x,y,w,h,C.white,19,C.line,2)+icon(kind,x+w/2,y+49)+txt(x+w/2,y+108,label,27);}
function bot(x,y,k=1){
 return `<g transform="translate(${x} ${y}) scale(${k})">${shadow(0,153,105,18)}${rect(-76,35,152,106,C.teal,32)}${rect(-54,53,108,65,C.mint,20)}${circle(0,85,20,C.white)}${path("M-8 86l6 7 13-16",C.teal,5)}${rect(-112,48,31,70,C.blue,15)}${rect(81,48,31,70,C.blue,15)}${rect(-57,136,45,23,C.navy,11)}${rect(12,136,45,23,C.navy,11)}${line(0,-109,0,-140,C.navy,7)}${circle(0,-146,12,C.gold)}${rect(-110,-103,220,151,C.navy,55)}${rect(-95,-87,190,117,C.white,43)}${circle(-39,-32,13,C.teal)}${circle(39,-32,13,C.teal)}${path("M-19 -2Q0 13 19 -2",C.teal,5)}${circle(-78,-12,8,C.gold)}${circle(78,-12,8,C.gold)}</g>`;
}
function person(x,y,k=1){
 return `<g transform="translate(${x} ${y}) scale(${k})">${shadow(0,140,76,15)}${rect(-51,10,102,117,C.blue,35)}${path("M-25 120v35M25 120v35",C.navy,20)}${path("M-48 40l-30 47M48 40l30 35",C.blue,20)}${circle(0,-45,58,"#f2c5a1")}${path("M-57 -51Q-66 -115 2 -113Q65 -105 56 -48L39 -70Q0 -45 -42 -74Z",C.navy,4,C.navy)}${circle(-19,-41,4,C.ink)}${circle(19,-41,4,C.ink)}${path("M-12 -17Q0 -8 12 -17",C.orange,4)}</g>`;
}
const node=(x,y,label,w=260,fill=C.white)=>shadow(x+w/2,y+90,w*.42,11)+rect(x,y,w,84,fill,20,C.line,2)+txt(x+w/2,y+42,label,30);
function agent(n){
 if(n===1)return track("person",.03,person(215,318,1.12),-35,0)+track("goal",.13,rect(375,100,650,116,C.navy,26)+txt(700,142,"班级春游",42,C.white,750)+txt(700,183,"一个真实的任务",24,C.mint))+track("map",.28,tile(375,275,"路线","map"),0,45)+track("weather",.43,tile(600,275,"天气","sun"),0,45)+track("list",.59,tile(825,275,"清单","list"),0,45);
 if(n===2)return track("agent",.02,bot(205,310,1.04),-40,0)+track("goal",.12,node(460,65,"安排春游",430,C.mint))+track("links",.27,path("M675 149V200M475 200H875M475 200V236M675 200V236M875 200V236",C.teal,5))+track("task-a",.38,node(390,236,"查天气",170),0,35)+track("task-b",.49,node(590,236,"定路线",170),0,35)+track("task-c",.60,node(790,236,"列清单",170),0,35)+track("plan",.74,chip(575,395,"计划形成",C.gold,200));
 if(n===3)return track("agent",.03,bot(605,265,.93))+track("links",.19,[arrow(490,220,360,140),arrow(720,220,850,140),arrow(490,310,360,405),arrow(720,310,850,405)].join(""))+track("search",.29,tile(130,55,"搜索","search",225,145),-35,0)+track("calendar",.42,tile(855,55,"日历","calendar",225,145),35,0)+track("route",.54,tile(130,335,"地图","map",225,145),-35,0)+track("calc",.67,tile(855,335,"计算器","calc",225,145),35,0);
 if(n===4)return track("execute",.05,node(145,75,"执行任务",320,C.mint))+track("arr1",.20,arrow(465,117,715,117))+track("result",.30,node(715,75,"读取结果",320))+track("judge",.43,path("M875 160L875 220",C.teal,5)+path("M875 220L1000 292 875 364 750 292Z",C.teal,4,C.white)+txt(875,292,"成功？",30))+track("retry",.57,path("M750 292H305V160",C.orange,5)+arrow(305,205,305,160,C.orange)+chip(432,259,"修正 / 重试",C.paper,210))+track("done",.73,arrow(875,364,875,415)+chip(775,415,"继续下一步",C.mint,200));
 if(n===5)return track("bot",.02,bot(185,300,.9))+track("requests",.18,tile(340,50,"订票","ticket",190,135)+tile(540,50,"付款","coin",190,135)+tile(740,50,"发消息","mail",190,135))+track("gate",.37,rect(345,225,585,225,C.navy,26)+icon("lock",410,287,C.gold)+txt(638,268,"等待人工确认",36,C.white,750)+txt(638,315,"检查权限和操作内容",24,C.mint)+rect(505,365,220,56,C.gold,28)+txt(615,393,"确认 / 拒绝",27))+track("person",.62,person(1040,315,.82),35,0);
 return track("bot",.03,bot(235,280,1.0),-35,0)+track("workflow",.22,node(420,80,"规划",220,C.mint)+arrow(640,122,705,122)+node(710,80,"工具",220,C.white)+arrow(820,165,820,220)+node(710,225,"反馈",220,C.white)+path("M710 267H530V165",C.teal,5)+arrow(530,210,530,165))+track("finish",.66,rect(425,368,505,90,C.navy,24)+check(480,413,C.teal)+txt(690,414,"任务完成，结果待确认",31,C.white));
}
function book(x,y,w=240){return shadow(x+w/2,y+125,w*.49,13)+rect(x,y+58,w,70,C.blue,8)+rect(x+5,y+12,w,64,C.gold,8)+rect(x+14,y+20,w-27,46,C.white,4)+line(x+20,y+44,x+w-20,y+44,C.line,3);}
function coin(x,y){return g(x,y,shadow(0,10,34,8)+rect(-31,-9,62,18,C.orange,9)+`<ellipse cx="0" cy="-8" rx="31" ry="12" fill="${C.gold}" stroke="${C.orange}" stroke-width="3"/>`+path("M-13 -8h26",C.orange,3));}
function bridge(x,y,folded=false,bend=0,scale=1,animated=false){const paper=folded?path("M230 21L265 -16 300 21 335 -16 370 21 405 -16 440 21 475 -16 510 21 545 -16 580 21 615 -16 650 21 685 -16 720 21 755 -16 790 21 825 -16 860 21",C.teal,7,C.cream):animated?`<path d="M220 21Q545 21 870 21" data-mf-morph="M220 21Q545 ${21+bend} 870 21" data-mf-morph-at=".40" fill="none" stroke="${C.teal}" stroke-width="10" stroke-linecap="round"/>`:path("M220 21Q545 "+(21+bend)+" 870 21",C.teal,10);return `<g transform="translate(${x} ${y}) scale(${scale})">${book(25,20,230)}${book(840,20,230)}${paper}</g>`;}
function paper(n){
 if(n===1)return track("bridge",.05,bridge(55,310,false,65,1,true))+track("coin",.36,coin(600,350),0,-105)+track("challenge",.61,chip(455,100,"会发生什么？",C.gold,290));
 if(n===2)return track("books",.03,bridge(55,320,false,150))+track("load",.29,arrow(600,125,600,340,C.orange)+txt(655,172,"重量",35,C.orange,700,"start"))+track("bend",.55,path("M340 342Q600 510 860 342",C.orange,4)+txt(600,492,"纸面发生形变",32,C.ink));
 if(n===3)return track("flat",.08,rect(160,90,880,85,C.white,15,C.line,2)+line(215,132,985,132,C.teal,8))+track("fold",.35,arrow(600,180,600,245,C.orange)+path("M190 320L260 260 330 320 400 260 470 320 540 260 610 320 680 260 750 320 820 260 890 320 960 260 1030 320",C.teal,9))+track("shape",.65,chip(420,405,"折面形成连续支撑",C.mint,360));
 if(n===4)return track("bridge",.05,bridge(55,310,true))+track("c1",.27,coin(600,270),0,-100)+track("c2",.45,coin(600,250),0,-100)+track("c3",.61,coin(600,230),0,-100)+track("note",.76,chip(390,100,"可能承受更多重量",C.gold,420));
 if(n===5)return track("truss",.07,rect(70,75,330,345,C.white,24,C.line,2)+path("M105 280H365M105 280L150 190 195 280 240 190 285 280 330 190 365 280",C.teal,8)+txt(235,350,"桥梁桁架",31))+track("roof",.30,rect(435,75,330,345,C.white,24,C.line,2)+path("M470 280L600 156 730 280Z",C.blue,8)+line(600,156,600,280,C.blue,6)+txt(600,350,"屋顶支撑",31))+track("box",.53,rect(800,75,330,345,C.white,24,C.line,2)+path("M835 190H1095M835 285H1095M835 285L868 190 901 285 934 190 967 285 1000 190 1033 285 1066 190 1095 285",C.orange,7)+txt(965,350,"瓦楞纸结构",31));
 return track("flat",.05,bridge(75,155,false,80,.45)+txt(320,260,"平纸",30))+track("folded",.25,bridge(640,155,true,0,.45)+txt(885,260,"折纸",30))+track("method",.52,node(115,355,"观察",280,C.mint)+arrow(395,397,460,397)+node(460,355,"比较",280)+arrow(740,397,805,397)+node(805,355,"改进",280,C.gold));
}
function cup(x,y,k=1){return `<g transform="translate(${x} ${y}) scale(${k})">${shadow(0,82,58,13)}${path("M-48 -43L-36 63Q0 78 36 63L48 -43Z",C.teal,5,C.mint)}${path("M45 -29Q102 -34 92 10Q86 42 42 31",C.teal,12)}<ellipse cx="0" cy="-43" rx="48" ry="15" fill="${C.white}" stroke="${C.teal}" stroke-width="5"/></g>`;}
function arm(x,y,pose=0){const tip=pose===1?[310,-108]:pose===2?[355,-64]:[220,-200],elbow=pose===2?[125,-200]:[95,-185];return g(x,y,shadow(0,16,110,18)+rect(-85,-25,170,38,C.navy,17)+path(`M0 -20L${elbow[0]} ${elbow[1]}L${tip[0]} ${tip[1]}`,C.blue,38)+path(`M0 -20L${elbow[0]} ${elbow[1]}L${tip[0]} ${tip[1]}`,"#b8cbea",14)+circle(0,-20,26,C.navy)+circle(elbow[0],elbow[1],25,C.navy)+circle(tip[0],tip[1],22,C.navy)+g(tip[0]+32,tip[1],path("M-20 -18H15L35 -3M-20 18H15L35 3",C.ink,9)));}
function embodied(n){
 if(n===1)return track("screen",.03,rect(105,60,440,330,C.navy,28)+rect(126,83,398,270,C.white,17)+cup(318,210,.87)+txt(325,423,"屏幕里的杯子",31))+track("real",.35,rect(670,320,390,35,C.gold,14)+cup(860,243,1.35)+txt(865,423,"真实的杯子",31))+track("arrow",.56,arrow(565,230,655,230));
 if(n===2)return track("agent",.04,bot(220,270,.85))+track("cone",.23,path("M335 220L815 95 815 410Z",C.blue,3,"#dce8f5")+path("M335 220L815 252",C.blue,4))+track("cup",.37,cup(850,252,1.16)+rect(765,140,190,228,"none",18,C.teal,4)+txt(850,390,"视觉感知",32));
 if(n===3)return track("table",.04,rect(85,55,1020,440,C.white,26,C.line,3)+rect(480,195,190,155,C.gold,18)+txt(575,271,"障碍",30)+circle(200,275,33,C.blue)+cup(970,275,.65))+track("route",.27,path("M240 275H355V125H790V275H905",C.teal,7)+arrow(850,275,905,275))+track("label",.65,chip(430,410,"规划避障路径",C.mint,340));
 if(n===4)return track("table",.02,rect(120,410,970,35,C.gold,15)+cup(880,330,1.0))+track("arm",.18,arm(455,410,2),-75,0)+track("sense",.60,check(985,138)+txt(945,190,"抓取状态",27));
 if(n===5)return track("first",.05,rect(90,80,480,365,C.white,25,C.line,2)+arm(185,380,0)+cup(455,308,.75)+chip(210,100,"滑动 / 未成功",C.paper,240))+track("second",.40,rect(630,80,480,365,C.white,25,C.line,2)+arm(710,380,1)+cup(1035,248,.7)+chip(750,100,"调整后再抓取",C.mint,240))+track("arrow",.62,arrow(570,257,630,257,C.orange));
 return track("arm",.04,rect(100,410,1000,35,C.gold,16)+arm(260,410,1)+cup(640,302,.85))+track("goal",.25,rect(825,265,200,145,C.mint,19,C.teal,3)+txt(925,335,"目标位置",30))+track("loop",.56,node(80,55,"感知",255,C.white)+arrow(335,97,390,97)+node(390,55,"行动",255,C.white)+arrow(645,97,700,97)+node(700,55,"反馈",255,C.mint)+check(1030,97));
}
const designRegistry=Object.freeze({"2026-ai-agent":agent,"2026-science-toys":paper,"2026-embodied-ai":embodied});
export const supportedDesigns=Object.freeze(Object.keys(designRegistry));
export function designFor(pack){
 if(!supportedDesigns.includes(pack.id)||pack.scenes.length!==6||pack.scenes.some((s,i)=>s.id!=="s0"+(i+1)))throw Error("没有对应的六镜头专业动画设计");
 return {version:1,style:"field-notes",topicId:pack.id,scenes:pack.scenes.map((s,i)=>({id:s.id,number:i+1}))};
}
export function svgScene(design,index){
 if(!design||!Object.hasOwn(designRegistry,design.topicId)||!Number.isInteger(index)||index<0||index>5)throw Error("未知动画场景");
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540" preserveAspectRatio="xMidYMid meet" role="img" aria-label="原创知识动画示意" class="mf-vector"><g opacity=".45">${[60,1140].map(x=>[32,508].map(y=>circle(x,y,4,C.muted)).join("")).join("")}</g>${designRegistry[design.topicId](index+1)}</svg>`;
}
