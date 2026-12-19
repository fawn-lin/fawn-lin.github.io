// Run in the mopsov tab after window.FINDONE. __CODES__ = comma-separated stock codes (no ETFs).
// Returns JSON rows: [code, industry, period, rev, gp, op, eps, prevEps, mom%, yoy%, revYM]  (amounts in NT$ thousand, single quarter)
(function(){
const codes='__CODES__'.split(',').filter(Boolean);
const sub=(a,b)=>(a==null||b==null)?null:a-b;
const diff=(A,B)=>({rev:sub(A.rev,B.rev),gp:sub(A.gp,B.gp),op:sub(A.op,B.op),eps:A.eps==null||B.eps==null?null:+(A.eps-B.eps).toFixed(2)});
const pf=s=>{if(s==null)return null; const v=parseFloat(String(s).replace(/,/g,'')); return isNaN(v)?null:v;};
const yrs=[...new Set(Object.values(FIN).flatMap(o=>Object.keys(o).map(k=>+k.split('-')[0])))].sort((a,b)=>b-a);
const out=[];
for(const c of codes){ const F=FIN[c]||{}; let per=null,cur=null,prev=null;
  const g=(y,s)=>F[y+'-'+s];
  outer: for(const y of yrs){
    for(const s of ['04','03','02','01']){ const X=g(y,s); if(!X) continue;
      const q=+s;
      if(q>1 && g(y,'0'+(q-1))){ per=y+'Q'+q; cur=diff(X,g(y,'0'+(q-1)));
        if(q>2) prev=g(y,'0'+(q-2))?diff(g(y,'0'+(q-1)),g(y,'0'+(q-2))):null; else prev=g(y,'01');
      } else if(q===1){ per=y+'Q1'; cur=X; prev=(g(y-1,'04')&&g(y-1,'03'))?diff(g(y-1,'04'),g(y-1,'03')):null;
      } else if(q===2){ per=y+'H1'; cur=X; prev=(g(y-1,'04')&&g(y-1,'02'))?diff(g(y-1,'04'),g(y-1,'02')):null;
      } else if(q===4){ per=y+'FY'; cur=X; prev=null;
      } else { continue; }
      break outer; } }
  const R=REV[c]||{}; let ind=R.ind||null; if(ind) ind=ind.split('（')[0];
  out.push([c,ind,per,cur?cur.rev:null,cur?cur.gp:null,cur?cur.op:null,cur?cur.eps:null,prev?prev.eps:null,pf(R.mom),pf(R.yoy),R.ym||null]);
}
return JSON.stringify(out);
})();
