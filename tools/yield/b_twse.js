// 在 https://www.twse.com.tw/zh/trading/historical/bwibbu-day.html 分頁執行。把 __END__ 換成資料日 YYYY-MM-DD。
window._px={}; window._pxLog=[]; window._pxDone=false; window._pxEnd='__END__';
(async()=>{const sleep=t=>new Promise(r=>setTimeout(r,t));
 const [y,m,dd]=window._pxEnd.split('-').map(Number); let d=new Date(y,m-1,dd), tries=0;
 while(Object.keys(window._px).length<62 && tries<120){
  const wd=d.getDay(); const ds=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  d.setDate(d.getDate()-1); if(wd===0||wd===6) continue; tries++;
  try{ const r=await fetch(`/rwd/zh/afterTrading/MI_INDEX?date=${ds}&type=ALLBUT0999&response=json`).then(r=>r.json());
   const t=r.stat==='OK'&&r.tables&&r.tables.find(x=>x.fields&&x.fields.includes('收盤價')&&x.data&&x.data.length>500);
   if(t){const iC=t.fields.indexOf('收盤價'),iV=t.fields.indexOf('成交股數'); const o={}; for(const x of t.data){ if(/^(\d{4}|00\w{2,4})$/.test(x[0])) o[x[0]]=[parseFloat(x[iC].replace(/,/g,''))||null, Math.round((parseFloat(x[iV].replace(/,/g,''))||0)/1000), x[1].trim()]; } window._px[ds]=o; window._pxLog.push(ds+':'+Object.keys(o).length);}
   else window._pxLog.push(ds+':'+r.stat);
  }catch(e){window._pxLog.push(ds+':ERR')}
  await sleep(2200);
 } window._pxDone=true;})();
'started'
