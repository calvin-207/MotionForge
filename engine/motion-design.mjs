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

function humanoidFigure(x,y,pose=0,k=1){
 const lean=pose===1?-8:pose===2?7:0,footL=pose===1?-68:pose===2?-26:-45,footR=pose===1?28:pose===2?68:45;
 return '<g transform="translate('+x+' '+y+') rotate('+lean+') scale('+k+')">'+shadow(0,178,100,15)+path('M-27 25L-48 112L'+footL+' 143',C.blue,23)+path('M27 25L48 112L'+footR+' 143',C.blue,23)+rect(footL-25,132,54,19,C.navy,9)+rect(footR-25,132,54,19,C.navy,9)+circle(-48,112,13,C.gold,C.navy,4)+circle(48,112,13,C.gold,C.navy,4)+rect(-55,-78,110,120,C.mint,25,C.navy,5)+rect(-30,-48,60,48,C.white,13,C.teal,4)+circle(0,-24,12,C.gold)+path('M-49 -56L-83 -5L-68 35',C.blue,20)+path('M49 -56L83 -5L68 35',C.blue,20)+circle(-83,-5,12,C.gold,C.navy,3)+circle(83,-5,12,C.gold,C.navy,3)+rect(-52,-163,104,78,C.navy,24)+rect(-41,-151,82,54,C.white,17)+circle(-19,-124,8,C.teal)+circle(19,-124,8,C.teal)+path('M-13 -103Q0 -94 13 -103',C.orange,4)+line(0,-163,0,-186,C.navy,5)+circle(0,-190,8,C.gold)+circle(-43,-84,5,C.orange)+circle(43,-84,5,C.orange)+'</g>';
}
function humanoid(n){
 if(n===1)return track('human',.04,person(260,345,.72),-30,0)+track('robot',.24,humanoidFigure(845,290,0,.82),0,35)+track('compare',.57,chip(430,80,'双足行走，需要控制平衡',C.gold,380));
 if(n===2)return track('robot',.03,humanoidFigure(300,290,0,.78),-25,0)+track('vision',.22,path('M390 140L830 45 830 430Z',C.blue,4,'#dce8f5')+path('M390 140L830 245',C.teal,5)+circle(830,245,22,C.gold,C.orange,4))+track('sensors',.53,tile(815,65,'视觉传感器','search',245,150)+tile(815,300,'姿态传感器','calc',245,150),30,0);
 if(n===3)return track('controller',.04,rect(390,70,420,110,C.navy,22)+txt(600,125,'运动控制器',37,C.white,750),0,-25)+track('signals',.25,path('M600 180V235M270 235H930M270 235V285M600 235V285M930 235V285',C.teal,6)+arrow(270,250,270,285)+arrow(600,250,600,285)+arrow(930,250,930,285))+track('joints',.43,node(135,285,'髋关节',270,C.mint)+node(465,285,'膝关节',270)+node(795,285,'踝关节',270,C.gold),0,35);
 if(n===4)return track('floor',.03,rect(90,420,1020,24,C.gold,12)+line(160,444,1040,444,C.line,4))+track('robot',.22,humanoidFigure(610,300,1,.83),-25,0)+track('balance',.51,line(610,115,610,390,C.orange,4,'9 9')+circle(610,225,17,C.orange)+arrow(520,240,590,240,C.teal)+arrow(700,240,630,240,C.teal)+chip(430,70,'调整重心，避免倾倒',C.mint,360));
 if(n===5)return track('robot',.04,humanoidFigure(250,300,2,.62),-20,0)+track('terrain',.25,rect(430,90,650,330,C.white,24,C.line,3)+path('M470 340L620 340 670 290 735 340 800 250 880 340 1040 340',C.teal,8)+rect(470,350,570,28,C.gold,12)+txt(755,145,'地面变化',31))+track('tests',.55,tile(455,190,'坡面','map',170,135)+tile(650,190,'软垫','list',170,135)+tile(845,190,'障碍','search',170,135),0,25);
 return track('robot',.03,humanoidFigure(300,300,0,.72),-25,0)+track('checklist',.23,rect(565,75,500,330,C.white,24,C.line,3)+check(630,150)+txt(825,150,'稳定行走',31)+check(630,235)+txt(825,235,'安全避障',31)+check(630,320)+txt(825,320,'长期可靠',31))+track('lab',.58,chip(430,440,'工程测试 · 持续改进',C.gold,360));
}
function digitalFace(x,y,k=1){
 return '<g transform="translate('+x+' '+y+') scale('+k+')">'+rect(-120,-105,240,210,C.navy,25)+rect(-105,-90,210,180,C.white,16)+circle(0,-25,47,'#f2c5a1')+path('M-48 -31Q-54 -91 0 -91Q54 -88 49 -28L30 -49Q0 -31 -31 -53Z',C.navy,4,C.navy)+circle(-16,-25,4,C.ink)+circle(16,-25,4,C.ink)+path('M-13 -4Q0 5 13 -4',C.orange,4)+rect(-66,42,132,35,C.mint,14)+txt(0,60,'合成示意',19,C.ink,700)+'</g>';
}
function ethics(n){
 if(n===1)return track('screen',.04,rect(85,70,470,365,C.white,28,C.line,3)+digitalFace(320,255,.9),-20,0)+track('wave',.25,path('M650 260L690 260 710 205 735 315 760 175 785 330 810 230 835 260 1080 260',C.teal,8))+track('label',.55,chip(690,95,'图片、声音、视频都可能合成',C.gold,390));
 if(n===2)return track('photo',.04,tile(115,125,'图像','search',250,190),-20,0)+track('audio',.28,rect(475,125,250,190,C.white,22,C.line,3)+Array.from({length:9},(_,i)=>line(520+i*22,220,520+i*22,220+Math.sin(i*1.7)*48+50,C.teal,8)).join('')+txt(600,275,'声音',27))+track('video',.5,rect(835,125,250,190,C.white,22,C.line,3)+rect(875,165,170,105,C.navy,12)+path('M940 190L940 245 990 218Z',C.gold,4,C.gold)+txt(960,290,'视频',27));
 if(n===3)return track('share',.03,rect(100,120,320,230,C.paper,20,C.line,2)+icon('mail',260,220,C.blue)+txt(260,315,'转发截图',28))+track('search',.28,icon('search',600,230,C.teal)+circle(600,230,88,'none',C.teal,5)+arrow(685,300,770,375))+track('origin',.53,rect(785,105,315,260,C.white,22,C.line,3)+check(845,170)+txt(960,170,'原始出处',30)+txt(945,245,'账号 · 日期 · 上下文',22,C.muted));
 if(n===4)return track('source-a',.04,rect(115,100,390,280,C.white,22,C.line,3)+icon('search',210,185,C.blue)+txt(350,185,'可靠来源 A',30)+line(165,255,455,255,C.line,4)+txt(310,315,'核对原始信息',25,C.muted),-20,0)+track('source-b',.28,rect(695,100,390,280,C.white,22,C.line,3)+icon('search',790,185,C.teal)+txt(930,185,'可靠来源 B',30)+line(745,255,1035,255,C.line,4)+txt(890,315,'检查独立证据',25,C.muted),20,0)+track('verify',.57,check(600,240,C.teal)+chip(480,330,'交叉核验',C.gold,240));
 if(n===5)return track('data',.03,rect(115,110,390,300,C.white,22,C.line,3)+icon('mail',205,200,C.blue)+txt(350,200,'个人资料',30)+line(165,270,455,270,C.line,4)+txt(310,330,'照片 · 声音 · 证件',24,C.muted))+track('lock',.3,icon('lock',650,245,C.teal)+circle(650,245,95,'none',C.teal,5))+track('shield',.58,path('M890 130L1010 175V265Q1010 345 950 385Q890 345 890 265Z',C.mint,5)+check(950,250,C.teal)+txt(950,320,'谨慎授权',25));
 return track('pause',.04,rect(90,135,300,225,C.navy,24)+rect(185,205,28,75,C.gold,6)+rect(235,205,28,75,C.gold,6)+txt(240,315,'暂停',30,C.white))+track('check',.28,rect(450,135,300,225,C.white,24,C.line,3)+icon('search',600,220,C.teal)+txt(600,315,'查证',30))+track('share',.52,rect(810,135,300,225,C.mint,24)+icon('mail',960,220,C.navy)+txt(960,315,'再分享',30));
}
function asteroid(x,y,k=1){
 return '<g transform="translate('+x+' '+y+') scale('+k+')">'+shadow(0,105,105,18)+path('M-102 -30L-66 -91 -5 -104 61 -74 105 -20 84 48 28 92 -44 80 -97 34Z','#7e8f88',7,'#b8c1ad')+circle(-48,-34,13,'#84958c')+circle(35,-52,18,'#91a094')+circle(55,36,10,'#7e8f88')+path('M-70 22L-35 5 -5 25 28 8 70 28',C.muted,5)+'</g>';
}
function probe(x,y,k=1){
 return '<g transform="translate('+x+' '+y+') scale('+k+')">'+shadow(0,72,100,13)+rect(-32,-35,64,70,C.gold,9,C.navy,4)+rect(-120,-25,76,50,C.blue,5,C.navy,3)+rect(44,-25,76,50,C.blue,5,C.navy,3)+[-100,-80,-60,-40,60,80,100].map((z)=>line(z,-23,z,23,'#c6ddf2',2)).join('')+line(0,-35,0,-88,C.navy,5)+circle(0,-96,18,C.white,C.teal,4)+path('M-16 -96Q0 -124 16 -96',C.teal,4)+line(0,35,0,65,C.navy,5)+path('M-20 65L0 82 20 65',C.orange,5)+'</g>';
}
function tianwen(n){
 if(n===1)return track('orbit',.03,path('M110 270C280 30 900 30 1090 270',C.blue,5,'none')+path('M110 300C360 510 850 510 1090 300',C.orange,4,'none'))+track('probe',.25,probe(330,250,.62),-25,0)+track('target',.55,asteroid(930,265,.82),25,0);
 if(n===2)return track('earth',.03,circle(190,270,92,'#4d91c9',C.white,5)+path('M120 270Q190 190 265 260',C.mint,8)+txt(190,395,'地球',30))+track('trajectory',.28,path('M280 265C430 60 750 70 900 230',C.gold,7,'none')+arrow(820,150,900,230,C.gold))+track('probe',.56,probe(560,165,.55),0,35)+track('asteroid',.72,asteroid(1000,260,.55),20,0);
 if(n===3)return track('target',.03,asteroid(820,265,1.0),25,0)+track('probe',.28,probe(310,270,.55),-30,0)+track('navigation',.54,path('M500 270H1100M820 55V475',C.teal,3,'10 10')+circle(820,265,115,'none',C.orange,4)+circle(820,265,65,'none',C.orange,4)+circle(820,265,12,C.orange));
 if(n===4)return track('asteroid',.03,asteroid(820,280,1.05),20,0)+track('probe',.28,probe(470,275,.72),-35,0)+track('approach',.55,arrow(600,250,700,250,C.gold)+chip(425,90,'抵近观测，保持安全距离',C.mint,390));
 if(n===5)return track('surface',.03,rect(85,90,470,340,C.white,22,C.line,3)+circle(320,255,112,'#b8c1ad',C.muted,5)+path('M220 220L275 190 330 230 395 190 430 255 380 320 300 305 245 345',C.muted,5)+txt(320,390,'表面形貌',27))+track('spectrum',.32,rect(645,90,470,340,C.navy,22)+Array.from({length:8},(_,i)=>line(710+i*45,330,710+i*45,330-((i*37)%150+35),C.mint,12))+line(700,330,1060,330,C.white,3)+txt(880,150,'光谱分析',32,C.white))+track('data',.62,chip(400,455,'形貌 · 成分 · 内部结构',C.gold,400));
 return track('earth',.03,circle(145,270,72,'#4d91c9',C.white,4)+txt(145,385,'地球',25))+track('mission',.25,probe(520,265,.5)+asteroid(970,265,.52))+track('stages',.58,node(210,80,'长期飞行',230,C.mint)+arrow(440,122,500,122)+node(500,80,'抵近探测',230)+arrow(730,122,790,122)+node(790,80,'分析数据',230,C.gold));
}

const designRegistry=Object.freeze({"2026-ai-agent":agent,"2026-science-toys":paper,"2026-embodied-ai":embodied,"2026-humanoid-robot":humanoid,"2026-ai-ethics":ethics,"2026-tianwen2":tianwen});
export const supportedDesigns=Object.freeze(Object.keys(designRegistry));
export function designFor(pack){
 if(!supportedDesigns.includes(pack.id)||pack.scenes.length!==6||pack.scenes.some((s,i)=>s.id!=="s0"+(i+1)))throw Error("没有对应的六镜头专业动画设计");
 return {version:1,style:"field-notes",topicId:pack.id,scenes:pack.scenes.map((s,i)=>({id:s.id,number:i+1}))};
}
export function svgScene(design,index){
 if(!design||!Object.hasOwn(designRegistry,design.topicId)||!Number.isInteger(index)||index<0||index>5)throw Error("未知动画场景");
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540" preserveAspectRatio="xMidYMid meet" role="img" aria-label="原创知识动画示意" class="mf-vector"><g opacity=".45">${[60,1140].map(x=>[32,508].map(y=>circle(x,y,4,C.muted)).join("")).join("")}</g>${designRegistry[design.topicId](index+1)}</svg>`;
}
