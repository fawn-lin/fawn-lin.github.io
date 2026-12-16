// 在 https://mopsov.twse.com.tw/mops/web/t163sb04 分頁執行。把 __END__ 換成資料日 YYYY-MM-DD。啟動背景工作後立即返回。
window._Y={end:'__END__',div:{},fin:{},rev:{},ind:{},bs:{},cf:{},log:[],done:false};
(async()=>{const W=window._Y, sleep=t=>new Promise(r=>setTimeout(r,t));
 const post=(u,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:b}).then(r=>r.text());
 const num=s=>{s=(s||'').replace(/,/g,'');const v=parseFloat(s);return isNaN(v)?null:v};
 const [ey,em]=W.end.split('-').map(Number); const Y=ey-1911;
 for(const T of ['sii','otc','rotc']) for(const y of [Y-1,Y]){
  const h=await post('/mops/web/ajax_t108sb27',`encodeURIComponent=1&step=1&firstin=1&off=1&TYPEK=${T}&year=${y}`);
  const doc=new DOMParser().parseFromString(h,'text/html');
  W.div[T+y]=[...doc.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.textContent.replace(/ /g,'').trim())).filter(r=>/^\w{4,6}$/.test(r[0])&&r.length>=15);
  W.log.push('div'+T+y+':'+W.div[T+y].length); await sleep(2500);
 }
 for(const T of ['sii','otc','rotc']) for(const y of [Y,Y-1,Y-2]) for(const s of ['01','02','03','04']){
  let h=''; for(let a=0;a<3;a++){ h=await post('/mops/web/ajax_t163sb04',`encodeURIComponent=1&step=1&firstin=1&off=1&isQuery=Y&TYPEK=${T}&year=${y}&season=${s}`); if(h.includes('hasBorder')&&!/頻繁|稍後/.test(h)) break; if(/查詢無資料|查無|無應編製/.test(h)) break; await sleep(7000);}
  const doc=new DOMParser().parseFromString(h,'text/html'); const m={};
  for(const t of doc.querySelectorAll('table')){ const rows=[...t.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim())); const hd=rows.find(r=>r[0]==='公司代號'); if(!hd) continue;
    const ri=hd.findIndex(x=>/^(營業收入|營業收入合計|收益合計|收入合計|淨收益|收益|營業收入淨額)$/.test(x));
    const ni=hd.findIndex(x=>/歸屬於母公司業主/.test(x)&&/淨利|淨損/.test(x)&&!/綜合/.test(x));
    const ni2=hd.findIndex(x=>/^本期淨利/.test(x)||/^本期稅後淨利/.test(x));
    const ei=hd.findIndex(x=>/基本每股盈餘/.test(x));
    for(const r of rows){ if(!/^\w{4,6}$/.test(r[0])||r===hd) continue; m[r[0]]=[ri>=0?num(r[ri]):null, ni>=0?num(r[ni]):(ni2>=0?num(r[ni2]):null), ei>=0?num(r[ei]):null]; }
  }
  W.fin[T+y+s]=m; W.log.push('fin'+T+y+s+':'+Object.keys(m).length); await sleep(3000);
 }
 // 資產負債表（t163sb05）與現金流量表（t163sb20）：今年各季＋去年第四季，數字為仟元，現金流為年初至今累計
 const qget=async(P,T,y,s)=>{let h=''; for(let a=0;a<3;a++){ h=await post('/mops/web/ajax_'+P,`encodeURIComponent=1&step=1&firstin=1&off=1&isQuery=Y&TYPEK=${T}&year=${y}&season=${s}`); if(h.includes('hasBorder')&&!/頻繁|稍後/.test(h)) break; if(/查詢無資料|查無|無應編製/.test(h)) break; await sleep(7000);} return new DOMParser().parseFromString(h,'text/html');};
 const qs=[[Y,'04'],[Y,'03'],[Y,'02'],[Y,'01'],[Y-1,'04']];
 for(const T of ['sii','otc','rotc']) for(const [y,s] of qs){
  let doc=await qget('t163sb05',T,y,s), m={};
  for(const t of doc.querySelectorAll('table')){ const rows=[...t.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim())); const hd=rows.find(r=>r[0]==='公司代號'); if(!hd) continue;
    const ix=re=>hd.findIndex(x=>re.test(x)); const ia=ix(/^資產總(計|額)$/), il=ix(/^負債總(計|額)$/), ica=ix(/^流動資產$/), icl=ix(/^流動負債$/);
    for(const r of rows){ if(!/^\w{4,6}$/.test(r[0])||r===hd) continue; m[r[0]]=[ia>=0?num(r[ia]):null, il>=0?num(r[il]):null, ica>=0?num(r[ica]):null, icl>=0?num(r[icl]):null]; } }
  W.bs[T+y+s]=m; W.log.push('bs'+T+y+s+':'+Object.keys(m).length); await sleep(3000);
  doc=await qget('t163sb20',T,y,s); m={};
  for(const t of doc.querySelectorAll('table')){ const rows=[...t.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim())); const hd=rows.find(r=>r[0]==='公司代號'); if(!hd) continue;
    const io=hd.findIndex(x=>/^營業活動之淨現金/.test(x)), ii=hd.findIndex(x=>/^投資活動之淨現金/.test(x));
    for(const r of rows){ if(!/^\w{4,6}$/.test(r[0])||r===hd) continue; m[r[0]]=[io>=0?num(r[io]):null, ii>=0?num(r[ii]):null]; } }
  W.cf[T+y+s]=m; W.log.push('cf'+T+y+s+':'+Object.keys(m).length); await sleep(3000);
 }
 const get=async u=>{const r=await fetch(u);if(!r.ok)return '';return new TextDecoder('big5').decode(await r.arrayBuffer())};
 const months=[]; let yy=ey,mm=em; for(let i=0;i<2;i++){ mm--; if(mm===0){mm=12;yy--;} months.push([yy-1911,mm]); }
 for(const [ry,m] of months) for(const T of ['sii','otc','rotc']) for(const s of ['0','1']){
  const t=await get(`/nas/t21/${T}/t21sc03_${ry}_${m}_${s}.html`); await sleep(800); if(!t) continue;
  for(const p of t.split('產業別：').slice(1)){ const name=p.slice(0,40).replace(/<[^>]*>/g,'').split(/單位|\s/)[0].trim().split('（')[0].replace(/單$/,'');
    for(const mm2 of p.matchAll(/<td[^>]*>\s*([0-9A-Z]{4,6})\s*<\/td>/g)) if(!W.ind[mm2[1]]) W.ind[mm2[1]]=(name==='金融業'?'金融保險業':name); }
  const doc=new DOMParser().parseFromString(t,'text/html'); let n=0;
  for(const tr of doc.querySelectorAll('tr')){ const c=[...tr.children].map(td=>td.textContent.trim()); if(c.length<10||!/^\w{4,6}$/.test(c[0])) continue;
    if(W.rev[c[0]]) continue; W.rev[c[0]]=[c[0],T,(ry+1911)+'/'+String(m).padStart(2,'0'),...c.slice(2,10).map(x=>x.replace(/,/g,''))]; n++; }
  W.log.push('rev'+ry+'/'+m+T+s+':'+n);
 }
 W.done=true;})();
'started'
