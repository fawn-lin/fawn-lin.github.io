// b_tpex.js 的股價部分完成後（window._pxDone 為 true）執行：上櫃收盤、60 日均價、上櫃 ETF 配息、興櫃當日行情。
(async()=>{ if(!window._pxDone) return 'notdone '+Object.keys(window._px).length;
const [y,m,d]=window._pxEnd.split('-'); const s0=new Date(+y-1,+m-1,+d+1);
const sd=s0.getFullYear()+'/'+String(s0.getMonth()+1).padStart(2,'0')+'/'+String(s0.getDate()).padStart(2,'0');
const post=(u,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:b}).then(r=>r.json());
const x=await post('/www/zh-tw/bulletin/exDailyQ','startDate='+encodeURIComponent(sd)+'&endDate='+encodeURIComponent(y+'/'+m+'/'+d)+'&response=json');
const e=await post('/www/zh-tw/emerging/latest','type=all&response=json');
const days=Object.keys(window._px).sort().reverse(), P=window._px, out=[];
for(const c in P[days[0]]){ const cl=[]; let t=null; for(const dd of days){const v=P[dd][c]; if(v&&v[0]){ cl.push(v[0]); if(!t) t=[v[0],P[days[0]][c][1],v[2],dd]; }}
 if(!t) continue; const ma=cl.length>=40? cl.slice(0,60).reduce((a,b)=>a+b,0)/Math.min(60,cl.length):null;
 out.push(['P',c,t[2],t[0],t[1],ma?ma.toFixed(3):'',Math.min(60,cl.length),t[3]].join(','));}
const E=x.tables[0].data.filter(r=>/^00/.test(r[1])).map(r=>['E',r[1],r[2].trim(),r[0],r[13],r[14]].join(','));
const R=e.tables[0].data.map(r=>['R',r[0],r[1].trim(),(r[9]&&r[9]!='-'?r[9]:r[2]).replace(/,/g,''),String(r[13]).replace(/,/g,''),r[2]].join(','));
return 'TP '+days[0]+' days='+days.length+'\n'+out.concat(E,R).join('\n')+'\n'+'#'.repeat(10000); })()
