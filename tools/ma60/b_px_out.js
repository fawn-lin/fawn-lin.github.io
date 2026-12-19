// Run in the same twse tab after b_px.js finished (window.P.twdone && window.P.tpdone).
// Returns JSON: {last, n:{daily,weekly,monthly}, cnt:{上市|上櫃|興櫃|ETF:{total,nh,pass}}, splits:[codes], rows:[[market,code,name,close,ma60d,ma60w,ma60m,dist%d,dist%w,dist%m,upD,upW,upM],...]}
(function(){
const P=window.P;
const okd=Object.keys(P.tw).filter(ds=>(P.tw[ds]||[]).length).sort();
const last=okd[okd.length-1];
const val=p=>{const v=parseFloat(String(p).replace(/,/g,'')); return v>0?v:null;};
const rows=ds=>{const a=(P.tw[ds]||[]).map(r=>[r[0],r[1],r[2],'上市']); const have=new Set(a.map(r=>r[0])); return a.concat((P.tp[ds]||[]).filter(r=>!have.has(r[0])));};
// ETF share splits: an integer price ratio (2..20, within 8%) between consecutive samples
const all={}; for(const ds of okd) for(const r of rows(ds)){ const v=val(r[2]); if(v!=null) (all[r[0]] ||= []).push([ds,v]); }
const splits={};
for(const c in all){ if(!c.startsWith('00')) continue; const s=all[c]; for(let i=1;i<s.length;i++){ const k=s[i-1][1]/s[i][1]; const kr=Math.round(k); if(kr>=2&&kr<=20&&Math.abs(k-kr)/kr<0.08) (splits[c] ||= []).push([s[i][0],kr]); } }
const factor=(c,ds)=>{let f=1; for(const [sd,k] of (splits[c]||[])) if(ds<sd) f*=k; return f;};
const wk=d=>{const t=new Date(Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8))); t.setUTCDate(t.getUTCDate()-((t.getUTCDay()+6)%7)); return t.toISOString().slice(0,10);};
const daily=okd.slice(-66);
const W={}; okd.forEach(d=>{const k=wk(d); if(!W[k]||d>W[k]) W[k]=d;}); const weekly=Object.keys(W).sort().slice(-63).map(k=>W[k]);
const M={}; okd.forEach(d=>{const k=d.slice(0,6); if(!M[k]||d>M[k]) M[k]=d;}); const monthly=Object.keys(M).sort().slice(-62).map(k=>M[k]);
const series=dates=>{const S={}; for(const ds of dates){ const seen=new Set(); for(const r of rows(ds)){ let v=val(r[2]); if(v==null) continue; v=v/factor(r[0],ds); const k=r[0]; seen.add(k); (S[k] ||= {v:[]}).v.push(v); if(ds===last){S[k].last=v;S[k].n=r[1];S[k].m=r[3];} } for(const k in S){ if(!seen.has(k)) S[k].v.push(S[k].v[S[k].v.length-1]); } } return S;};
const D=series(daily),Wk=series(weekly),Mo=series(monthly);
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const ma=v=>v.length>=61?[avg(v.slice(-60)),avg(v.slice(-61,-1))]:(v.length>=60?[avg(v.slice(-60)),null]:null);
const out=[]; const cnt={};
for(const c in D){ const d=D[c]; if(d.last==null) continue; const g=(c.startsWith('00')?'ETF':d.m); (cnt[g] ||= {total:0,nh:0,pass:0}).total++;
  const a=ma(d.v), b=Wk[c]&&ma(Wk[c].v), e=Mo[c]&&ma(Mo[c].v); if(!a||!b||!e){cnt[g].nh++;continue;}
  const p=d.last; if(p>a[0]&&p>b[0]&&p>e[0]){ cnt[g].pass++; const r2=x=>+x.toFixed(2);
    out.push([d.m,c,d.n,r2(p),r2(a[0]),r2(b[0]),r2(e[0]),r2((p/a[0]-1)*100),r2((p/b[0]-1)*100),r2((p/e[0]-1)*100),+(a[1]!=null&&a[0]>a[1]),+(b[1]!=null&&b[0]>b[1]),+(e[1]!=null&&e[0]>e[1])]); } }
window.PXOUT={last, first_month:monthly[Math.max(0,monthly.length-60)], n:{daily:daily.length,weekly:weekly.length,monthly:monthly.length}, cnt, splits:Object.keys(splits), rows:out};
return JSON.stringify(window.PXOUT);
})();
