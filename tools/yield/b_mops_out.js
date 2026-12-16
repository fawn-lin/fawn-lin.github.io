// b_mops.js 完成後（window._Y.done 為 true）執行。把 __PART__ 換成 fin1、fin2、div、rev1、rev2、ind、bc1、bc2、codes 其中之一，每個各執行一次。
// 結果很長，會被存成檔案；用 ld.py 解出。
(()=>{const W=window._Y; if(!W||!W.done) return 'notdone '+(W?W.log.length:'');
if(!W.out){
 const F=W.fin, r2=v=>v==null?'':Math.round(v*100)/100, Y=+W.end.slice(0,4)-1911, out=[];
 const codes=new Set(); for(const k in F) for(const c in F[k]) codes.add(c);
 for(const c of codes){ let T=null; for(const t of ['sii','otc','rotc']) for(const y of [Y,Y-1]) for(const s of ['01','02','03','04']) if(!T&&F[t+y+s]?.[c]) T=t; if(!T) continue;
  const cum=(y,s)=>F[T+y+'0'+s]?.[c];
  const sg=(y,s,i)=>{const a=cum(y,s); if(!a||a[i]==null) return null; if(s===1) return a[i]; const b=cum(y,s-1); if(!b||b[i]==null) return null; return a[i]-b[i];};
  let per=null,vals=[];
  for(const [y,s] of [[Y,4],[Y,3],[Y,2],[Y,1],[Y-1,4],[Y-1,3],[Y-1,2],[Y-1,1]]){
   if(!cum(y,s)) continue;
   if(s===1||cum(y,s-1)){ per=y+'Q'+s; const py=s===1?y-1:y, ps=s===1?4:s-1;
     for(const i of [0,1,2]) vals.push(sg(y,s,i),sg(py,ps,i),sg(y-1,s,i)); break; }
   if(s===2){ per=y+'H1'; for(const i of [0,1,2]) vals.push(cum(y,2)[i],null,cum(y-1,2)?.[i]??null); break; }
   if(s===4){ per=y+'FY'; for(const i of [0,1,2]) vals.push(cum(y,4)[i],null,cum(y-1,4)?.[i]??null); break; }
  }
  if(!per) continue;
  out.push([c,T,per,...vals.map(r2)].join(','));
 }
 const [ey,em,ed]=W.end.split('-').map(Number), lo=(ey-1912)*10000+em*100+ed+1, hi=(ey-1911)*10000+em*100+ed;
 const toN=s=>parseFloat((s||'').replace(/,/g,''))||0;
 const inWin=d=>{ if(!d) return false; const [y,m,dd]=d.split('/').map(Number); const v=y*10000+m*100+dd; return v>=lo && v<=hi; };
 const seen=new Set(), agg={};
 for(const [k,rows] of Object.entries(W.div)){ const mkt=k.replace(/\d+/,'');
  for(const r of rows){ const key=r[0]+'|'+r[3]+'|'+r[2]; if(seen.has(key)) continue; seen.add(key);
   const stk=toN(r[4])+toN(r[5]), cash=toN(r[7])+toN(r[8]); if(!stk && !cash) continue;
   const exS=r[6]||r[3], exC=r[10]||r[3];
   const face=toN(((r[18]||'').match(/[\d.]+/)||['10'])[0])||10;
   const a=agg[r[0]]||(agg[r[0]]={n:r[1],m:mkt,c:0,s:0,f:face,k:0,last:'',fs:new Set()});
   if(cash && inWin(exC)){a.c+=cash;a.k++; a.fs.add(face); if(exC>a.last)a.last=exC;}
   if(stk && inWin(exS)){a.s+=stk;a.k++; a.fs.add(face); a.f=face; if(exS>a.last)a.last=exS;}
  }}
 const div=Object.entries(agg).filter(([c,a])=>a.c||a.s);
 W.out={fin:out, div:div.map(([c,a])=>[c,a.n,a.m,+a.c.toFixed(4),+a.s.toFixed(4),a.f,a.k,a.last,a.fs.size].join(',')),
   rev:Object.values(W.rev).map(r=>r.join(',')), codes:div.filter(([c,a])=>a.m==='rotc').map(([c])=>c)};
 // 負債比與現金流：每家公司取最新一期（今年 Q4→Q1，再來去年 Q4）
 const bc=[], qk=[[Y,'04'],[Y,'03'],[Y,'02'],[Y,'01'],[Y-1,'04']], B=W.bs||{}, CF=W.cf||{};
 const bcodes=new Set(); for(const k in B) for(const c in B[k]) bcodes.add(c);
 for(const c of bcodes){ let b=null,bp='',f=null,fp='';
  for(const T of ['sii','otc','rotc']) for(const [y,s] of qk){ const k=T+y+s;
   if(!b&&B[k]?.[c]){b=B[k][c];bp=y+'Q'+(+s);} if(!f&&CF[k]?.[c]){f=CF[k][c];fp=y+'Q'+(+s);} }
  if(!b) continue; const v=x=>x==null?'':x;
  bc.push([c,bp,...b.map(v),fp,...(f||[null,null]).map(v)].join(',')); }
 W.out.bc=bc;
}
const O=W.out, P='__PART__', pad='\n'+'#'.repeat(40000);
if(P==='fin1') return 'FIN\n'+O.fin.slice(0,1200).join('\n')+pad;
if(P==='fin2') return 'FIN\n'+O.fin.slice(1200).join('\n')+pad;
if(P==='div') return 'DIV\n'+O.div.join('\n')+pad;
if(P==='rev1') return 'REV\n'+O.rev.slice(0,1200).join('\n')+pad;
if(P==='rev2') return 'REV\n'+O.rev.slice(1200).join('\n')+pad;
if(P==='bc1') return 'BC\n'+(O.bc||[]).slice(0,1200).join('\n')+pad;
if(P==='bc2') return 'BC\n'+(O.bc||[]).slice(1200).join('\n')+pad;
if(P==='ind') return 'IND'+JSON.stringify(W.ind)+pad;
if(P==='codes') return O.codes.join(',');
})()
