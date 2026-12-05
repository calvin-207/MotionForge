export const VIDEO = Object.freeze({id:"ai-math-proof",title:"AI数学冒险岛：证明题怎么做出来？",width:1920,height:1080,fps:30,duration:60});
export const FACTS = Object.freeze({
 model:"MiniCPM5-15B-A2.5B",score:123,maximum:126,
 recognition:"依照学生得奖标准获得官方金牌认定",
 event:"2026年全国中学生数学奥林匹克竞赛（CMO）决赛AI测试",
 source:"https://www.ncsti.gov.cn/kjdt/xwjj/202612/t20261204_267553.html",
 boundary:"这是特定模型在特定AI测试中的成绩；不能推导为AI能解决所有数学问题。画面中的推理链条是教学示意，不是模型真实内部思维记录。"
});
export const scenes=[
{id:"opening",start:0,end:10,stage:0,cardMode:null,chapter:"启程 · AI数学挑战赛",progress:"挑战开始",focus:{x:960,y:540},zoom:1,presenter:{x:82,y:690},robot:{x:0,y:0},cardTitle:"",cardCopy:"",footnote:"一项真实的公开测试",presenterText:"今天，我们看看AI怎样挑战数学证明题！",subtitle:"一款端侧AI模型，在数学竞赛测试中拿到了123分！",narration:"2026年CMO决赛AI测试中，MiniCPM5取得123分，满分126分，并获官方金牌认定。",visual:"数学冒险岛全景，AI小助手和讲解员共同出发"},
{id:"problem",start:10,end:20,stage:1,cardMode:"problem",chapter:"第一关 · 读懂证明题",progress:"第 1 关 / 4",focus:{x:510,y:720},zoom:1.38,presenter:{x:55,y:700},robot:{x:-15,y:-10},cardTitle:"证明题在问什么？",cardCopy:"CMO试题全部是证明题。答案之外，还要说明每一步为什么成立，最后推出结论。",footnote:"先读条件，再看目标",presenterText:"证明题不只看答案，还要把理由讲清楚。",subtitle:"证明题不只是算出答案，还要说明每一步为什么成立。",narration:"CMO试题全部是证明题。答案之外，还要说明每一步为什么成立，最后推出结论。",visual:"已知条件与待证结论并列出现，中间用箭头连接"},
{id:"decompose",start:20,end:30,stage:2,cardMode:"decompose",chapter:"第二关 · 拆解条件",progress:"第 2 关 / 4",focus:{x:960,y:485},zoom:1.42,presenter:{x:55,y:700},robot:{x:20,y:-18},cardTitle:"把题目拆成小问题",cardCopy:"模型先读懂题目，把已知条件、限制和目标分开，避免漏掉重要信息。",footnote:"条件 · 限制 · 目标",presenterText:"先把题目里的信息分分类。",subtitle:"先分清已知条件、限制关系和最终目标。",narration:"模型先读懂题目，把已知条件、限制和目标分开，避免漏掉重要信息。",visual:"三个条件卡片汇总到一个可验证的中间目标"},
{id:"reason",start:30,end:40,stage:3,cardMode:"reason",chapter:"第三关 · 构造推理",progress:"第 3 关 / 4",focus:{x:1450,y:700},zoom:1.36,presenter:{x:55,y:700},robot:{x:-5,y:-8},cardTitle:"找到中间结论",cardCopy:"再寻找中间结论，把复杂问题拆成小步骤，逐步连接已知条件与目标。",footnote:"每个箭头，都要讲得通",presenterText:"一步一步搭起推理的桥梁。",subtitle:"把复杂问题拆小，再逐步连接条件与结论。",narration:"再寻找中间结论，把复杂问题拆成小步骤，逐步连接已知条件与目标。",visual:"已知条件、中间结论、待证结论组成连续推理链"},
{id:"verify",start:40,end:50,stage:4,cardMode:"verify",chapter:"第四关 · 检查漏洞",progress:"第 4 关 / 4",focus:{x:960,y:540},zoom:1.18,presenter:{x:55,y:700},robot:{x:18,y:-12},cardTitle:"推导完成，还要检查",cardCopy:"推导完成后，还要逐步检查依据、连贯性和漏洞；发现问题就返回修正。",footnote:"发现问题，返回修正",presenterText:"如果中间有跳步，就补上依据再检查。",subtitle:"检查每一步有没有依据，前后推导是否连贯。",narration:"推导完成后，还要逐步检查依据、连贯性和漏洞；发现问题就返回修正。",visual:"三项检查逐一通过，发现跳步后补充依据"},
{id:"finish",start:50,end:60,stage:5,cardMode:null,chapter:"闯关完成 · 理性看待成绩",progress:"全部完成",focus:{x:960,y:540},zoom:1,presenter:{x:820,y:680},robot:{x:0,y:0},cardTitle:"",cardCopy:"",footnote:"成绩亮眼，边界也要清楚",presenterText:"成绩很亮眼，但仍要看清它适用的范围。",subtitle:"一次高分，不能说明AI能解决所有数学题。",narration:"123分是特定模型在特定测试中的成绩。它很亮眼，但不代表AI能解决所有数学题。",visual:"123/126分数与适用范围说明"}
];
export function validateStoryboard(){
 if(VIDEO.id!=="ai-math-proof"||VIDEO.duration!==60||scenes.length!==6)throw new Error("AI数学样片基础配置无效");
 if(scenes[0].start!==0||scenes.at(-1).end!==VIDEO.duration)throw new Error("分镜未覆盖完整时长");
 const ids=new Set();let cursor=0;
 for(const scene of scenes){
  if(ids.has(scene.id))throw new Error("镜头ID重复："+scene.id);ids.add(scene.id);
  if(scene.start!==cursor||scene.end<=scene.start)throw new Error("时间轴存在空隙或重叠："+scene.id);
  for(const key of ["chapter","progress","presenterText","subtitle","narration","visual","footnote"])if(typeof scene[key]!=="string"||!scene[key].trim())throw new Error("镜头缺少文案："+scene.id+"/"+key);
  if(!scene.focus||!Number.isFinite(scene.focus.x)||!Number.isFinite(scene.focus.y)||scene.zoom<1||scene.zoom>2)throw new Error("运镜参数无效："+scene.id);
  if(scene.stage>0&&scene.stage<5&&!["problem","decompose","reason","verify"].includes(scene.cardMode))throw new Error("知识卡片类型无效："+scene.id);
  cursor=scene.end;
 }
 if(FACTS.score!==123||FACTS.maximum!==126||!FACTS.source.startsWith("https://")||!FACTS.boundary.includes("特定模型"))throw new Error("事实数据或来源无效");
 return true;
}
validateStoryboard();
