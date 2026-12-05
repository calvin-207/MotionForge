// Authored demonstrations: exact narration binding prevents stale diagrams after edits.
// No inferred quantities, model-generated markup, network requests or arbitrary code.
const recipes = [
 ["2026-ai-agent","s02","智能体会先理解目标，再把大任务拆成一连串可以执行的小步骤。","task"],
 ["2026-ai-agent","s04","每完成一步，它还要读取结果，判断是否成功，再决定下一步怎么做。","feedback"],
 ["2026-humanoid-robot","s04","如果身体向一边倾斜，它就要快速调整重心，避免失去平衡。","balance"],
 ["2026-science-toys","s01","先来一个小挑战：把一张平整的纸架在两本书之间，放上硬币看看会怎样。","flat"],
 ["2026-science-toys","s03","现在把纸折成手风琴一样的波浪，再放回两本书中间。","fold-build"],
 ["2026-science-toys","s04","你会发现，它可能承受更多硬币。折痕让纸形成连续的支撑结构。","fold"]
];
export function demoFor(topicId,scene){
 const row=recipes.find(r=>r[0]===topicId&&r[1]===scene.id&&r[2]===scene.narration);
 return row?row[3]:null;
}
const label=(x,y,t,size=34,fill="#f8f4e8")=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+fill+'" font-weight="700">'+t+'</text>';
const node=(x,y,w,t,step)=>'<g data-step="'+step+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="88" rx="20" fill="#24525d" stroke="#91c9bf" stroke-width="3"/>'+label(x+w/2,y+55,t)+'</g>';
const line=(d,step)=>'<path data-step="'+step+'" d="'+d+'" fill="none" stroke="#f4d697" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
const coin=(x,y,step)=>'<g data-step="'+step+'"><ellipse cx="'+x+'" cy="'+y+'" rx="38" ry="14" fill="#d9a74b" stroke="#f4d697" stroke-width="3"/></g>';
const paper=(folded)=>folded?'M200 280 L240 240 L280 280 L320 240 L360 280 L400 240 L440 280 L480 240 L520 280 L560 240 L600 280 L640 240 L680 280 L720 240 L760 280 L800 240':'M200 260 Q500 260 800 260';
export function demoMarkup(kind){
 let body="";
 switch(kind){
 case "task":
  body=node(345,75,310,"目标",0)+line("M500 163V215H170V270 M500 215V270 M500 215H830V270",1)+node(45,270,250,"查天气",2)+node(375,270,250,"查路线",3)+node(705,270,250,"列清单",4)+label(500,485,"把大任务拆成可执行的小步骤",30,"#a2d6c7");break;
 case "feedback":
  body=node(55,125,250,"执行",0)+line("M305 169H360 M342 151L360 169 342 187",1)+node(360,125,250,"读结果",1)+line("M610 169H665 M647 151L665 169 647 187",2)+node(665,125,280,"判断",2)+line("M805 213V305H500V365 M805 305H850V365",3)+node(350,365,300,"修正后重试",4)+node(700,365,260,"继续下一步",4)+line("M350 409H180V230 M162 248L180 230 198 248",5);break;
 case "balance":
  body='<path d="M130 435H870" stroke="#91c9bf" stroke-width="5"/><rect x="350" y="432" width="300" height="14" rx="7" fill="#d9a74b"/><g data-motion="balance"><circle cx="500" cy="117" r="53" fill="#b1dbd3"/><rect x="425" y="175" width="150" height="140" rx="36" fill="#4f9695"/><path d="M435 305L386 423H455 M565 305L615 423H548 M425 197L350 288 M575 197L650 288" fill="none" stroke="#b1dbd3" stroke-width="24" stroke-linecap="round"/><circle cx="500" cy="235" r="15" fill="#f4d697"/><path d="M500 250V418" stroke="#f4d697" stroke-width="4" stroke-dasharray="10 10"/></g>'+label(500,490,"调整姿态与支撑",32,"#a2d6c7");break;
 case "flat":case "fold":case "fold-build":
  body='<rect x="115" y="280" width="105" height="145" rx="9" fill="#6b9d9c"/><rect x="780" y="280" width="105" height="145" rx="9" fill="#6b9d9c"/><path data-motion="'+(kind==="flat"?"sag":kind==="fold-build"?"fold":"none")+'" d="'+(kind==="fold-build"?"M200 260 L240 260 L280 260 L320 260 L360 260 L400 260 L440 260 L480 260 L520 260 L560 260 L600 260 L640 260 L680 260 L720 260 L760 260 L800 260":paper(kind==="fold"))+'" fill="none" stroke="#f8f4e8" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>'+ (kind==="flat"?coin(500,243,1):kind==="fold-build"?"":coin(480,224,1)+coin(480,205,2))+label(500,485,kind==="flat"?"平纸受力发生弯曲":"折面改变支撑结构",32,"#a2d6c7");break;
 default:throw Error("Unknown demonstration");
 }
 return '<svg class="knowledge-demo" data-demo="'+kind+'" data-layout-ignore viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="1000" height="560" rx="24" fill="#163940"/>'+label(500,40,"原理示意 · 非实测",23,"#a2d6c7")+body+'</svg>';
}
