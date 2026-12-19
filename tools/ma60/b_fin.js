// Run in a tab on https://mopsov.twse.com.tw/mops/web/t163sb04 . __END__ = YYYYMMDD (today, Taipei).
// Background-loads cumulative income statements (this ROC year and last, seasons 01-04, sii/otc/rotc)
// and the two latest monthly revenue reports, then sets window.FINDONE. Returns 'started'.
// Afterwards run b_fin_out.js with the codes to get per-stock rows.
(function(){
const END='__END__';
const Y=+END.slice(0,4)-1911, MON=+END.slice(4,6);
window.FIN={}; window.REV={}; window.FINLOG=[]; window.FINDONE=false;
const num=s=>{s=(s||'').replace(/,/g,'').trim(); if(s===''||s==='--')return null; const v=parseFloat(s); return isNaN(v)?null:v;};
const sleep=ms=>new Promise(s=>setTimeout(s,ms));
async function grab(mk,yr,se){
  for(let k=0;k<3;k++){
    const fd=new URLSearchParams({encodeURIComponent:1,step:1,firstin:1,off:1,isQuery:'Y',TYPEK:mk,year:String(yr),season:se});
    let t=''; try{ t=await fetch('/mops/web/ajax_t163sb04',{method:'POST',body:fd}).then(r=>r.text()); }catch(e){ t=''; }
    if(/頻繁|稍後/.test(t)||!t){ await sleep(6000); continue; }
    const d=new DOMParser().parseFromString(t,'text/html'); let cnt=0;
    for(const tb of d.querySelectorAll('table')){
      const trs=[...tb.querySelectorAll(':scope > tbody > tr, :scope > tr')]; if(!trs.length) continue;
      const H=[...trs[0].children].map(c=>c.textContent.replace(/\s/g,'')); if(!H.includes('公司代號')) continue;
      const col=names=>{for(const n of names){const i=H.indexOf(n); if(i>=0) return i;} return -1;};
      const ir=col(['營業收入','淨收益','收益','收入','利息淨收益']), ig=col(['營業毛利（毛損）淨額','營業毛利（毛損）']), io=col(['營業利益（損失）','營業利益']), ie=H.findIndex(h=>h.startsWith('基本每股盈餘'));
      for(const tr of trs.slice(1)){ const td=[...tr.children].map(x=>x.textContent.trim()); const c=td[0]; if(!/^\w{4,6}$/.test(c)) continue;
        (FIN[c] ||= {})[yr+'-'+se]={rev:ir>=0?num(td[ir]):null,gp:ig>=0?num(td[ig]):null,op:io>=0?num(td[io]):null,eps:ie>=0?num(td[ie]):null}; cnt++; }
    }
    FINLOG.push(mk+yr+se+' '+cnt); return;
  }
  FINLOG.push(mk+yr+se+' failed');
}
async function rev(mk,ry,m){
  try{ const r=await fetch('/nas/t21/'+mk+'/t21sc03_'+ry+'_'+m+'.html'); if(!r.ok){FINLOG.push('rev '+mk+ry+'_'+m+' '+r.status); return 0;}
    const t=new TextDecoder('big5').decode(await r.arrayBuffer()); const d=new DOMParser().parseFromString(t,'text/html'); let ind='',n=0;
    const w=d.createTreeWalker(d.body, NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    while(w.nextNode()){ const x=w.currentNode; if(x.nodeType===3){ const mm=x.textContent.match(/產業別：\s*(\S+)/); if(mm) ind=mm[1]; continue; }
      if(x.tagName==='TR'){ const td=[...x.children].filter(e=>e.tagName==='TD').map(e=>e.textContent.trim()); if(td.length>=10&&/^\w{4,6}$/.test(td[0])){ REV[td[0]]={ind,ym:ry+'_'+m,mom:td[5],yoy:td[6]}; n++; } } }
    FINLOG.push('rev '+mk+ry+'_'+m+' '+n); return n; }catch(e){ FINLOG.push('reverr '+mk+ry+'_'+m); return 0; }
}
(async()=>{
  for(const yr of [Y-1,Y]) for(const mk of ['sii','otc','rotc']) for(const se of ['01','02','03','04']){ await grab(mk,yr,se); await sleep(3500); }
  // two latest report months, older first so the newer one overwrites
  const ms=[]; for(let k=2;k>=1;k--){ const d=new Date(+END.slice(0,4), MON-1-k, 1); ms.push([d.getFullYear()-1911, d.getMonth()+1]); }
  for(const [ry,m] of ms) for(const mk of ['sii','otc','rotc']){ await rev(mk,ry,m); await sleep(1500); }
  window.FINDONE=true;
})();
return 'started';
})();
