// 在 https://www.tpex.org.tw/zh-tw/mainboard/trading/info/pricing.html 分頁執行。__END__ 換成資料日 YYYY-MM-DD；__CODES__ 換成 b_mops_out.js codes 的輸出（逗號分隔的興櫃代號）。
window._px={}; window._pxLog=[]; window._pxDone=false; window._em={}; window._emDone=false; window._pxEnd='__END__';
window._codes='__CODES__'.split(',').filter(Boolean);
(async()=>{const sleep=t=>new Promise(r=>setTimeout(r,t));
 const [y,m,dd]=window._pxEnd.split('-').map(Number); let d=new Date(y,m-1,dd), tries=0;
 while(Object.keys(window._px).length<62 && tries<120){
  const wd=d.getDay(); const ds=d.getFullYear()+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0');
  d.setDate(d.getDate()-1); if(wd===0||wd===6) continue; tries++;
  try{ const q=await fetch('/www/zh-tw/afterTrading/dailyQuotes',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'date='+encodeURIComponent(ds)+'&id=&response=json'}).then(r=>r.json());
   const t=q.tables&&q.tables[0]; if(t&&t.data&&t.data.length>500&&q.date===ds.replace(/\//g,'')){ const o={}; for(const x of t.data){ if(/^(\d{4}|00\w{2,4})$/.test(x[0])) o[x[0]]=[parseFloat(x[2].replace(/,/g,''))||null, Math.round((parseFloat(x[8].replace(/,/g,''))||0)/1000), x[1].trim()]; } window._px[ds]=o; window._pxLog.push(ds+':'+Object.keys(o).length);} else window._pxLog.push(ds+':'+(q.date||q.stat));
  }catch(e){window._pxLog.push(ds+':ERR'); await sleep(6000);}
  await sleep(2000);
 } window._pxDone=true;
 const mons=[]; for(let i=0;i<4;i++){ const x=new Date(y,m-1-i,1); mons.push(i===0?window._pxEnd.replace(/-/g,'/'):x.getFullYear()+'/'+String(x.getMonth()+1).padStart(2,'0')+'/01'); }
 for(const c of window._codes){ const rows=[];
  for(const q of mons){
   try{const j=await fetch('/www/zh-tw/emerging/historical',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'date='+encodeURIComponent(q)+'&code='+c+'&id='+c+'&response=json'}).then(r=>r.json());
    for(const r of (j.tables?.[0]?.data||[])) rows.push([r[0],parseFloat(r[5].replace(/,/g,''))||0]);}catch(e){}
   await sleep(900);
  }
  window._em[c]=rows;
 } window._emDone=true;})();
'started'
