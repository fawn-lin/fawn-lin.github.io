// b_twse.js 完成後（window._pxDone 為 true）執行。輸出上市收盤、60 日均價與 ETF 配息（近 12 個月）。
(async()=>{ if(!window._pxDone) return 'notdone '+Object.keys(window._px).length;
const [y,m,d]=window._pxEnd.split('-');
const s0=new Date(+y-1,+m-1,+d+1), sd=s0.getFullYear()+String(s0.getMonth()+1).padStart(2,'0')+String(s0.getDate()).padStart(2,'0');
const ex=await fetch(`/rwd/zh/exRight/TWT49U?startDate=${sd}&endDate=${y+m+d}&response=json`).then(r=>r.json());
const days=Object.keys(window._px).sort().reverse(), P=window._px, out=[];
for(const c in P[days[0]]){ const cl=[]; let t=null; for(const dd of days){const v=P[dd][c]; if(v&&v[0]){ cl.push(v[0]); if(!t) t=[v[0],P[days[0]][c][1],v[2],dd]; }}
 if(!t) continue; const ma=cl.length>=40? cl.slice(0,60).reduce((a,b)=>a+b,0)/Math.min(60,cl.length):null;
 out.push(['P',c,t[2],t[0],t[1],ma?ma.toFixed(3):'',Math.min(60,cl.length),t[3]].join(','));}
const E=(ex.data||[]).filter(x=>/^00/.test(x[1])).map(x=>['E',x[1],x[2].trim(),x[0],x[5],x[6]].join(','));
return 'TW '+days[0]+' days='+days.length+' ex='+ex.stat+'\n'+out.concat(E).join('\n')+'\n'+'#'.repeat(20000); })()
