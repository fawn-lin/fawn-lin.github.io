// Run in a tab on https://www.twse.com.tw/ (TPEx endpoints are fetched cross-origin; CORS is allowed).
// Starts background loaders for TWSE (上市+ETF) and TPEx (上櫃+ETF+興櫃) closes on the trading days needed for
// 60-day / 60-week / 60-month moving averages, then returns 'started'. Poll window.P (see b_px_out.js).
// __END__ = last date to consider, YYYYMMDD (normally today in Taipei).
(function(){
const END='__END__';
const P=window.P={tw:{},tp:{},ntw:0,ntp:0,log:[],twdone:false,tpdone:false};
const sleep=ms=>new Promise(s=>setTimeout(s,ms));
const ok=c=>/^(?:[1-9]\d{3}|00\w{2,4})$/.test(c);
const fmt=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
const pd=s=>new Date(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6,8));
async function twDay(ds){
  for(let k=0;k<3;k++){ try{
    const r=await fetch('/rwd/zh/afterTrading/MI_INDEX?date='+ds+'&type=ALLBUT0999&response=json').then(r=>r.json());
    if(r.stat!=='OK') return [];
    const t=(r.tables||[]).find(t=>t.fields&&t.fields[0]==='證券代號'); if(!t) return [];
    const ci=t.fields.indexOf('收盤價');
    return t.data.map(x=>[String(x[0]).trim(),String(x[1]).trim(),x[ci]]).filter(x=>ok(x[0]));
  }catch(e){ P.log.push('tw '+ds+' '+e); await sleep(6000);} }
  return null;
}
async function tpDay(ds){
  for(let k=0;k<3;k++){ try{
    const y=ds.slice(0,4),m=ds.slice(4,6),d=ds.slice(6,8);
    const r=await fetch('https://www.tpex.org.tw/www/zh-tw/afterTrading/otc?date='+y+'%2F'+m+'%2F'+d+'&type=EW&response=json').then(r=>r.json());
    const t=(r.tables||[])[0];
    if(!(t&&t.data&&t.data.length&&r.date===ds)) return [];
    const otc=t.data.map(x=>[String(x[0]).trim(),String(x[1]).trim(),x[2],'上櫃']).filter(x=>ok(x[0]));
    let em=[];
    try{ const b=await fetch('https://www.tpex.org.tw/www/zh-tw/emerging/dailyDl?name=EMdes010.'+ds+'-C.csv').then(r=>r.arrayBuffer());
      const txt=new TextDecoder('big5').decode(b);
      for(const line of txt.split(/\r?\n/)){ if(!line.startsWith('BODY,')) continue; const f=[...line.slice(5).matchAll(/"([^"]*)"/g)].map(x=>x[1].trim()); if(/^[1-9]\d{3}$/.test(f[0])) em.push([f[0],f[1],f[10],'興櫃']); }
    }catch(e){ P.log.push('em '+ds); }
    return otc.concat(em);
  }catch(e){ P.log.push('tp '+ds+' '+e); await sleep(6000);} }
  return null;
}
// One planner shared by both markets: daily (66 trading days back), weekly (last trading day of 63 weeks), monthly (last trading day of 62 months).
async function run(store,getDay,gap,doneKey,cntKey){
  const has=ds=>store[ds]&&store[ds].length;
  const get=async ds=>{ if(!(ds in store)){ store[ds]=await getDay(ds)||[]; P[cntKey]++; await sleep(gap);} return has(ds); };
  const end=pd(END);
  // daily
  let n=0; for(let d=new Date(end); n<66 && d>new Date(end.getTime()-140*864e5); d.setDate(d.getDate()-1)){ if(!(d.getDay()%6)) continue; if(await get(fmt(d))) n++; }
  // weekly: Monday of END's week back 63 weeks
  const mon=new Date(end); mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
  for(let w=0; w<63; w++){ const m=new Date(mon); m.setDate(m.getDate()-7*w);
    for(let i=4;i>=0;i--){ const d=new Date(m); d.setDate(d.getDate()+i); if(d>end) continue; if(await get(fmt(d))) break; } }
  // monthly
  for(let k=0;k<62;k++){ const last=new Date(end.getFullYear(), end.getMonth()-k+1, 0); const cap=k===0?end:last;
    for(let i=0;i<12;i++){ const d=new Date(cap); d.setDate(cap.getDate()-i); if(!(d.getDay()%6)) continue; if(await get(fmt(d))) break; } }
  P[doneKey]=true;
}
run(P.tw,twDay,2300,'twdone','ntw');
run(P.tp,tpDay,900,'tpdone','ntp');
return 'started';
})();
