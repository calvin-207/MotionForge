const validNum=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
export function rankTopics(index,{signals=[],metrics=[],asOf=new Date().toISOString().slice(0,10),published=[]}={}){
 const now=Date.parse(asOf+"T00:00:00Z");
 if(!Number.isFinite(now)||!/^\d{4}-\d{2}-\d{2}$/.test(asOf))throw Error("asOf 日期无效");
 const ids=new Set(index.topics.map(t=>t.id)),seen=new Set();
 for(const s of signals){
  if(!ids.has(s.topicId)||typeof s.source!=="string"||!s.source.trim()||typeof s.url!=="string"||!/^https:\/\//.test(s.url)||!validNum(s.strength,0,100)||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!Number.isFinite(Date.parse(s.date))||Date.parse(s.date)>now)throw Error("热点信号无效");
  const key=[s.topicId,s.url,s.date].join("|");if(seen.has(key))throw Error("重复热点信号");seen.add(key);
 }
 seen.clear();
 for(const m of metrics){
  if(!ids.has(m.topicId)||typeof m.platform!=="string"||!m.platform.trim()||typeof m.videoId!=="string"||!m.videoId.trim()||!validNum(m.views,1,1e12)||!Number.isInteger(m.views)||!validNum(m.completions,0,m.views)||!validNum(m.interactions,0,m.views)||!Number.isInteger(m.completions)||!Number.isInteger(m.interactions))throw Error("运营指标无效");
  const key=m.platform+"|"+m.videoId;if(seen.has(key))throw Error("重复视频指标；请导入最新快照而非累计重复计数");seen.add(key);
 }
 const rows=index.topics.map(t=>{
  const ss=signals.filter(s=>s.topicId===t.id),ms=metrics.filter(m=>m.topicId===t.id);
  const trend=ss.length?Math.max(...ss.map(s=>s.strength*Math.pow(.5,(now-Date.parse(s.date))/86400000/14))):null;
  const views=ms.reduce((a,m)=>a+m.views,0),completed=ms.reduce((a,m)=>a+m.completions,0),interactions=ms.reduce((a,m)=>a+m.interactions,0);
  // 保守平滑，避免极小样本凭偶然的100%完播率占据首位。
  const performance=views?100*(.8*(completed+150)/(views+500)+.2*Math.min(1,5*(interactions+15)/(views+500))):null;
  let sum=t.priority*.55,weight=.55;if(trend!==null){sum+=trend*.25;weight+=.25;}if(performance!==null){sum+=performance*.20;weight+=.20;}
  return {...t,score:Math.round(sum/weight*10)/10,editorial:t.priority,trend:trend===null?null:Math.round(trend*10)/10,performance:performance===null?null:Math.round(performance*10)/10,views,signals:ss.length,published:published.includes(t.id)};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return {asOf,method:"editorial + dated signals + smoothed observed metrics",rows,note:"未接入平台后台；数据由操作者导入，趋势强度为编辑判断，不是平台热度或爆款预测。"};
}
export function calendar(ranked,count=7,start=ranked.asOf){
 if(!Number.isInteger(count)||count<1||count>30)throw Error("排期数量必须1–30");
 const pool=ranked.rows.filter(x=>!x.published),out=[];let last=null;
 while(pool.length&&out.length<count){
  let i=pool.findIndex(x=>x.category!==last);if(i<0)i=0;
  const item=pool.splice(i,1)[0];const d=new Date(start+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+out.length);last=item.category;
  out.push({date:d.toISOString().slice(0,10),id:item.id,title:item.title,category:item.category,score:item.score,reason:"综合优先级并尽量避免连续同类主题"});
 }
 return out;
}
