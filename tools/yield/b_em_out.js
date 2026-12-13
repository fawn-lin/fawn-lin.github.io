// b_tpex.js 的興櫃部分完成後（window._emDone 為 true）執行：興櫃 60 日均價（日均價、無成交日不計）。
(()=>{ if(!window._emDone) return 'notdone '+Object.keys(window._em).length;
const o={}; for(const [c,rows] of Object.entries(window._em)){ const m={}; for(const r of rows) if(r[1]>0) m[r[0]]=r[1]; const ds=Object.keys(m).sort().reverse(); const cl=ds.slice(0,60).map(d=>m[d]); o[c]=cl.length>=20?[+(cl.reduce((a,b)=>a+b,0)/cl.length).toFixed(3),cl.length,ds[0]]:null; }
return JSON.stringify(o)+'\n'+'#'.repeat(60000); })()
