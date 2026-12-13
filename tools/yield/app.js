const META=window.META||{};
for(const [id,k] of [['mPdate','pdate'],['mWin','win'],['mRevm','revm'],['mRevnote','revnote'],['mUpd','updated'],['mQtr','qtr']]){const e=document.getElementById(id); if(e) e.textContent=META[k]||'';}
const MK=['全部','上市','上櫃','興櫃','ETF'];
const SRC=['上市','上櫃','興櫃','ETF'];
const st={tab:'全部',view:'div',sort:'ty',dir:-1,q:'',vol:0,hide:true,ma:'all',ind:'',grow:false,turn:false,limit:100,hidden:new Set()};
try{const s=localStorage.getItem('twyield_tab'); if(MK.includes(s)) st.tab=s; const v=localStorage.getItem('twyield_view'); if(['div','ops','all'].includes(v)) st.view=v;}catch(e){}
const roc=d=>{if(!d)return '';const p=d.split('/');return p.length===3?(+p[0]+1911)+'/'+p[1]+'/'+p[2]:d};
const fmt=(n,d=2)=>n==null||isNaN(n)?'–':n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const trimz=n=>{const s=fmt(n,4);return s.replace(/\.?0+$/,'')||'0'};
const NA='<span class="mute">–</span>';
// row: [c,n,p,v,cash,stk,face,shk,k,last,flag,mk,dist,ma,q,rr,ind]
// q: [per,eps,epsPrev,epsLY,revQoQ,revYoY,niQoQ,niYoY]  rr: [month,rev億,mom,yoy,cumYoY]
const ROWS={};
for(const m of SRC) ROWS[m]=DATA[m].map(r=>{
  const [c,n,p,v,cash,stk,face,shk,k,last,flag,mk,dist,ma,q,rr,ind]=r;
  const sh=face?stk/face:0, sv=sh*p, tot=cash+sv;
  const o={mkt:m,ind:ind||'',c,n,p,v,cash,stk,face,shk,k,last:roc(last),flag,mk,dist,ma,sv,tot,
    cy:cash/p*100, sy:sh*100, ty:tot/p*100, ny:(cash+stk)/p*100, perLotCash:cash*1000};
  if(q){[o.per,o.eps,o.epsP,o.epsL,o.rQ,o.rY,o.nQ,o.nY]=q;}
  if(rr){[o.rm,o.rv,o.mom,o.yoy,o.cyoy]=rr;}
  o.turnQ=o.eps>0&&o.epsP!=null&&o.epsP<0; o.turnY=o.eps>0&&o.epsL!=null&&o.epsL<0; o.turn=o.turnQ||o.turnY;
  return o;
});
ROWS['全部']=[...ROWS['上市'],...ROWS['上櫃'],...ROWS['興櫃']];
const pct=(v,d=1)=>v==null?NA:`<span class="${v>0?'up':v<0?'dn':''}">${v>0?'+':''}${fmt(v,d)}%</span>`;
const epsCell=(v,ref)=>{ if(v==null) return NA; let t='';
  if(ref!=null&&ref<0&&v>0) return `<span class="tposv">${fmt(v)}</span><span class="tag turn">轉盈</span>`; else if(ref!=null&&ref>0&&v<0) t='<span class="tag loss">轉虧</span>';
  return `<span class="${v<0?'dn':''}">${fmt(v)}</span>${t}`; };
const distCell=x=>{ if(x.dist==null) return NA; const v=x.dist, w=Math.min(50,Math.abs(v)/30*50);
  return `<span class="dist" title="60 日均價 ${fmt(x.ma)}">${pct(v,1)}<span class="gauge"><i style="${v>=0?`left:50%;width:${w}%;background:var(--cash)`:`right:50%;width:${w}%;background:#2fbf71`}"></i></span></span>`; };
const C={
 rk:{t:'#',cls:'rk',r:(x,i)=>i+1},
 c:{t:'名稱',cls:'l name',sort:'c',r:x=>`<a class="nm" href="https://www.wantgoo.com/stock/${st.tab==='ETF'?'etf/':''}${encodeURIComponent(x.c)}/technical-chart" target="_blank" rel="noopener" title="玩股網技術分析"><span class="code">${x.c}</span>${x.n}</a>${x.turn?`<span class="tbadge" title="${x.turnQ?'較前季':''}${x.turnQ&&x.turnY?'、':''}${x.turnY?'較去年同期':''}由虧轉盈">EPS轉正</span>`:''}${st.tab==='全部'?`<span class="mk mk${SRC.indexOf(x.mkt)}">${x.mkt}</span>`:x.mk?`<span class="mk">${x.mk}</span>`:''}${x.flag==='S'?'<span class="flag">類分割</span>':x.flag==='F'?'<span class="flag">面額變更</span>':''}${st.indInline&&x.ind?`<button type="button" class="indb indsub" data-ind="${x.ind}" title="只看${x.ind}">${x.ind}</button>`:''}`},
 ind:{t:'產業別',cls:'l indc',sort:'ind',r:x=>x.ind?`<button type="button" class="indb" data-ind="${x.ind}" title="只看${x.ind}">${x.ind}</button>`:NA},
 p:{t:'股價',sub:'元',sort:'p',r:x=>fmt(x.p)},
 dist:{t:'距季線',sub:'60MA',sort:'dist',r:distCell},
 ty:{t:'合計殖利率',sub:'換算 %',sort:'ty',cls:'y',r:x=>`<span class="${x.ty>=8?'up':''}">${fmt(x.ty)}%</span>`},
 tyE:{t:'殖利率',sub:'%',sort:'ty',cls:'y',r:x=>`<span class="${x.ty>=8?'up':''}">${fmt(x.ty)}%</span>`},
 cash:{t:'現金股利',sub:'元/股',sort:'cash',r:x=>x.cash?trimz(x.cash):NA},
 cashE:{t:'近12月配息',sub:'元/單位',sort:'cash',r:x=>trimz(x.cash)},
 perLot:{t:'每張配息',sub:'元',sort:'perLotCash',r:x=>fmt(x.perLotCash,0)},
 stk:{t:'股票股利',sub:'元/股',sort:'stk',r:x=>x.stk?`<span class="c-stock">${trimz(x.stk)}</span>${x.face!==10?`<span class="mute"> /面額${trimz(x.face)}</span>`:''}`:NA},
 shk:{t:'換算配股',sub:'股/張',sort:'shk',r:x=>x.shk?`<span class="c-stock">${fmt(x.shk,x.shk%1?2:0)}</span>`:NA},
 sv:{t:'股票股利價值',sub:'元/股',sort:'sv',r:x=>x.sv?`<span class="c-stock">${fmt(x.sv)}</span>`:NA},
 tot:{t:'合計股利',sub:'換算 元/股',sort:'tot',r:x=>fmt(x.tot)},
 cy:{t:'現金殖利率',sub:'%',sort:'cy',r:x=>fmt(x.cy)+'%'},
 sy:{t:'股票殖利率',sub:'換算 %',sort:'sy',r:x=>x.sy?`<span class="c-stock">${fmt(x.sy)}%</span>`:NA},
 bar:{t:'構成',sub:'現金｜股票',r:x=>{const max=window._max||12,w=v=>Math.min(100,v/max*100);return `<div class="bar" title="現金 ${fmt(x.cy)}%｜股票 ${fmt(x.sy)}%"><i class="bc" style="width:${w(x.cy)}%"></i><i class="bs" style="width:${Math.max(0,Math.min(100-w(x.cy),w(x.sy)))}%"></i></div>`}},
 ny:{t:'未換算',sub:'面額直加 %',sort:'ny',r:x=>`<span class="mute">${fmt(x.ny)}%</span>`},
 k:{t:'次數',sort:'k',r:x=>x.k},
 last:{t:'最近除權息',sort:'last',r:x=>`<span class="mute">${x.last}</span>`},
 v:{t:'成交量',sub:'張',sort:'v',r:x=>`<span class="${x.v<10?'mute':''}">${fmt(x.v,0)}</span>`},
 per:{t:'季別',sort:'per',cls:'sep',r:x=>x.per?`<span class="per">${x.per}</span>`:NA},
 eps:{t:'EPS',sub:'本期 元',sort:'eps',r:x=>x.turn?`<span class="tposv">${fmt(x.eps)}</span><span class="tag turn">轉盈</span>`:epsCell(x.eps,/H1|FY/.test(x.per||'')?x.epsL:x.epsP)},
 epsP:{t:'前季',sub:'EPS',sort:'epsP',r:x=>epsCell(x.epsP)},
 epsL:{t:'去年同期',sub:'EPS',sort:'epsL',r:x=>epsCell(x.epsL)},
 rQ:{t:'營收',sub:'季增',sort:'rQ',r:x=>pct(x.rQ)},
 rY:{t:'營收',sub:'年增',sort:'rY',r:x=>pct(x.rY)},
 nQ:{t:'淨利',sub:'季增',sort:'nQ',r:x=>pct(x.nQ)},
 nY:{t:'淨利',sub:'年增',sort:'nY',r:x=>pct(x.nY)},
 rm:{t:'月份',sort:'rm',cls:'sep',r:x=>x.rm?`<span class="per">${x.rm}</span>`:NA},
 rv:{t:'月營收',sub:'億元',sort:'rv',r:x=>x.rv==null?NA:fmt(x.rv)},
 mom:{t:'月增',sub:'MoM',sort:'mom',r:x=>pct(x.mom,2)},
 yoy:{t:'年增',sub:'YoY',sort:'yoy',r:x=>pct(x.yoy,2)},
 cyoy:{t:'累計年增',sub:'YTD',sort:'cyoy',r:x=>pct(x.cyoy,2)},
};
// 淨利由虧轉盈或由盈轉虧時，百分比沒有意義，改標轉盈／轉虧
for(const k of ['nQ','nY']){C[k].r=x=>{const ref=k==='nQ'?x.epsP:x.epsL; if(x.eps!=null&&ref!=null&&((x.eps>0&&ref<0)||(x.eps<0&&ref>0))) return x.eps>0?'<span class="tag turn">轉盈</span>':'<span class="tag loss">轉虧</span>'; return pct(x[k]);};}
const G_DIV=['cash','stk','shk','sv','tot','cy','sy','bar','ny','k','last'];
const G_Q=['per','eps','epsP','epsL','rQ','rY','nQ','nY'];
const G_M=['rm','rv','mom','yoy','cyoy'];
function layout(){
  if(st.tab==='ETF') return [{t:'',cols:['rk','c','p','dist','tyE','bar','cashE','perLot','k','last','v']}];
  const base={t:'',cols:st.indInline?['rk','c','p','dist','ty']:['rk','c','ind','p','dist','ty']}, tail={t:'',cols:['v']};
  if(st.view==='div') return [{t:'',cols:[...base.cols,...G_DIV,'v']}];
  if(st.view==='ops') return [base,{t:'最新季報',cols:G_Q},{t:'月營收',cols:G_M},tail];
  return [base,{t:'股利',cols:G_DIV},{t:'最新季報',cols:G_Q},{t:'月營收',cols:G_M},tail];
}
// 視窗不夠寬時依序隱藏的欄位（最先隱藏者在前）
const HIDE=['ny','last','k','bar','sv','tot','shk','perLot','cyoy','epsL','nQ','rv','rm','sy','stk','rQ','nY','epsP','cy','mom','per','cash','cashE','v','rY'];
const $=s=>document.querySelector(s);
function filtered(){ return sortRows(base().filter(x=>(!st.ind||x.ind===st.ind))); }
function base(){
  const q=st.q.trim().toLowerCase();
  return ROWS[st.tab].filter(x=>x.v>=st.vol && (!st.hide||!x.flag) && (!q||x.c.toLowerCase().includes(q)||x.n.toLowerCase().includes(q))
    && (st.ma==='all'||(x.dist!=null&&(st.ma==='above'?x.dist>=0:st.ma==='below'?x.dist<0:Math.abs(x.dist)<=3)))
    && (!st.grow||st.tab==='ETF'||(x.yoy!=null&&x.yoy>0))
    && (!st.turn||st.tab==='ETF'||x.turn));
}
function sortRows(r){
  const k=st.sort,d=st.dir;
  r.sort((a,b)=>{const A=a[k],B=b[k]; if(A==null&&B==null) return b.ty-a.ty; if(A==null) return 1; if(B==null) return -1;
    return (typeof A==='string'?A.localeCompare(B):(A-B))*d || (b.ty-a.ty);});
  return r;
}
function summary(all){
  const isE=st.tab==='ETF';
  const ys=all.map(x=>x.ty).sort((a,b)=>a-b); const med=ys.length?ys[Math.floor(ys.length/2)]:NaN;
  const top=[...all].sort((a,b)=>b.ty-a.ty)[0];
  const withMa=all.filter(x=>x.dist!=null), above=withMa.filter(x=>x.dist>=0).length;
  const withY=all.filter(x=>x.yoy!=null), gr=withY.filter(x=>x.yoy>0).length;
  $('#summary').innerHTML=`
   <div><span class="k">檔數</span><span class="v">${all.length}</span><span class="s">${isE?'近 12 月有配息':'近 12 月有配發股利'}</span></div>
   <div><span class="k">排行第一</span><span class="v up">${top?fmt(top.ty)+'%':'–'}</span><span class="s">${top?top.c+' '+top.n:''}</span></div>
   <div><span class="k">站上季線</span><span class="v">${withMa.length?Math.round(above/withMa.length*100)+'%':'–'}</span><span class="s">${above} / ${withMa.length} 檔</span></div>
   <div><span class="k">${isE?'殖利率中位數':'月營收年增'}</span><span class="v">${isE?fmt(med)+'%':(withY.length?Math.round(gr/withY.length*100)+'%':'–')}</span><span class="s">${isE?'依目前篩選':`${gr} / ${withY.length} 檔年增為正`}</span></div>`;
}
let ALL=[];
function draw(){
  const segs=layout().map(g=>({t:g.t,cols:g.cols.filter(k=>!st.hidden.has(k))})).filter(g=>g.cols.length);
  const cols=segs.flatMap(g=>g.cols);
  let head='';
  if(segs.length>1){ head+='<tr>'+segs.map((g,i)=>`<th class="grp${i>0&&g.t?' sep':''}" colspan="${g.cols.length}">${g.t}</th>`).join('')+'</tr>'; }
  head+='<tr>'+cols.map(k=>{const c=C[k];
    const s=c.sort&&st.sort===c.sort?` aria-sort="${st.dir<0?'descending':'ascending'}"`:'';
    const inner=c.sort?`<button type="button" data-s="${c.sort}">${c.t}${c.sub?`<em>${c.sub}</em>`:''}</button>`:`${c.t}${c.sub?`<br><em style="font-style:normal;font-size:10px;color:var(--dim)">${c.sub}</em>`:''}`;
    return `<th class="${(c.cls||'').replace('y','')}"${s}>${inner}</th>`;}).join('')+'</tr>';
  $('#tbl thead').innerHTML=head;
  $('#tbl tbody').innerHTML=ALL.slice(0,st.limit).map((x,i)=>`<tr${x.turn&&st.tab!=='ETF'?' class="turnrow"':''}>`+cols.map(k=>`<td class="${C[k].cls||''}">${C[k].r(x,i)}</td>`).join('')+'</tr>').join('')
    ||`<tr><td class="empty" colspan="${cols.length}">沒有符合條件的標的，請放寬篩選條件。</td></tr>`;
  return cols;
}
function fit(){
  const box=$('.tbox'), t=$('#tbl'); if(!box||!box.clientWidth) return;
  st.indInline=st.tab!=='ETF'&&box.clientWidth<760;
  st.hidden=new Set(); let cols=draw();
  for(const k of HIDE){ if(t.scrollWidth<=box.clientWidth+1) break; if(cols.includes(k)){ st.hidden.add(k); cols=draw(); } }
  const n=st.hidden.size; $('#hiddenNote').hidden=!n;
  $('#hiddenNote').textContent=n?`視窗寬度不足，已隱藏 ${n} 欄（${[...st.hidden].map(k=>C[k].t+(C[k].sub&&C[k].t.length<3?C[k].sub:'')).join('、')}）。放大視窗或切換「股利／營運」檢視可看到更多欄位。`:'';
}
function indUI(){
  const isE=st.tab==='ETF'; $('#indWrap').hidden=isE; $('#indSec').hidden=isE; if(isE){st.ind='';return;}
  const rows=base(); const g={};
  for(const x of rows){ if(!x.ind) continue; (g[x.ind]=g[x.ind]||[]).push(x); }
  if(st.ind&&!g[st.ind]) st.ind='';
  const list=Object.entries(g).map(([k,a])=>{const ys=a.map(x=>x.ty).sort((p,q)=>p-q); const top=a.reduce((m,x)=>x.ty>m.ty?x:m,a[0]);
    const ma=a.filter(x=>x.dist!=null), gr=a.filter(x=>x.yoy!=null);
    return {k,n:a.length,avg:ys.reduce((p,q)=>p+q,0)/ys.length,med:ys[Math.floor(ys.length/2)],up:ma.filter(x=>x.dist>=0).length,nma:ma.length,gr:gr.filter(x=>x.yoy>0).length,ngr:gr.length,turn:a.filter(x=>x.turn).length,top,
      mk:SRC.slice(0,3).map(m=>a.filter(x=>x.mkt===m).length)};}).sort((a,b)=>b.n-a.n||b.med-a.med);
  $('#ind').innerHTML='<option value="">全部產業（'+rows.length+'）</option>'+list.map(r=>`<option value="${r.k}"${r.k===st.ind?' selected':''}>${r.k}（${r.n}）</option>`).join('');
  const isAll=st.tab==='全部';
  $('#indTbl').innerHTML=`<thead><tr><th class="l">產業別</th><th>檔數</th>${isAll?'<th class="opt">上市｜上櫃｜興櫃</th>':''}<th>合計殖利率<br><em>中位數</em></th><th class="opt">平均</th><th>站上季線</th><th class="opt">月營收年增&gt;0</th><th class="opt">EPS轉正</th><th class="l">殖利率最高</th></tr></thead><tbody>`+
    list.map(r=>`<tr class="${r.k===st.ind?'sel':''}" data-ind="${r.k}" tabindex="0"><td class="l name">${r.k}</td><td>${r.n}</td>${isAll?`<td class="opt mute">${r.mk.join('｜')}</td>`:''}<td class="${r.med>=8?'up':''}">${fmt(r.med)}%</td><td class="opt mute">${fmt(r.avg)}%</td><td>${r.up}<span class="mute">/${r.nma}</span></td><td class="opt">${r.gr}<span class="mute">/${r.ngr}</span></td><td class="opt ${r.turn?'tposv':'mute'}">${r.turn||'–'}</td><td class="l name"><span class="code">${r.top.c}</span>${r.top.n} <span class="up">${fmt(r.top.ty)}%</span></td></tr>`).join('')+'</tbody>';
  $('#indCount').textContent=`${list.length} 個產業`;
}
function render(){
  const isE=st.tab==='ETF';
  $('#flagWrap').hidden=isE; $('#legend').hidden=isE||st.view==='ops'; $('#views').hidden=isE; $('#growWrap').hidden=isE; $('#turnWrap').hidden=isE;
  document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.view));
  $('#tabs').innerHTML=MK.map(m=>`<button role="tab" type="button" aria-selected="${m===st.tab}" data-m="${m}">${m}<span>${ROWS[m].length}</span></button>`).join('');
  indUI();
  ALL=filtered(); summary(ALL);
  window._max=Math.max(12,...ALL.slice(0,30).map(x=>x.ty));
  fit();
  const left=ALL.length-st.limit; $('#more').hidden=left<=0; $('#more').textContent=`顯示更多（還有 ${left} 檔）`;
}
let rz; window.addEventListener('resize',()=>{clearTimeout(rz); rz=setTimeout(fit,150);});
const save=()=>{try{localStorage.setItem('twyield_tab',st.tab);localStorage.setItem('twyield_view',st.view)}catch(e){}};
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.tab=b.dataset.m;st.limit=100;st.sort='ty';st.dir=-1;save();render();});
$('#views').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.view=b.dataset.v;save();render();});
$('#tbl thead').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;const s=b.dataset.s;if(st.sort===s)st.dir*=-1;else{st.sort=s;st.dir=(s==='c')?1:-1;}render();});
$('#q').addEventListener('input',e=>{st.q=e.target.value;st.limit=100;render();});
$('#vol').addEventListener('change',e=>{st.vol=+e.target.value;render();});
$('#ma').addEventListener('change',e=>{st.ma=e.target.value;st.limit=100;render();});
$('#turn').addEventListener('change',e=>{st.turn=e.target.checked;st.limit=100;render();});
$('#grow').addEventListener('change',e=>{st.grow=e.target.checked;st.limit=100;render();});
$('#hideFlag').addEventListener('change',e=>{st.hide=e.target.checked;render();});
const setInd=v=>{st.ind=st.ind===v&&v?'':v;st.limit=100;render();};
$('#ind').addEventListener('change',e=>{st.ind=e.target.value;st.limit=100;render();});
$('#indTbl').addEventListener('click',e=>{const tr=e.target.closest('tr[data-ind]');if(tr)setInd(tr.dataset.ind);});
$('#indTbl').addEventListener('keydown',e=>{const tr=e.target.closest('tr[data-ind]');if(tr&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setInd(tr.dataset.ind);}});
$('#tbl tbody').addEventListener('click',e=>{const b=e.target.closest('button.indb');if(b)setInd(b.dataset.ind);});
$('#more').addEventListener('click',()=>{st.limit+=200;render();});
render();
