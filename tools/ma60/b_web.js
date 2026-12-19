// Company websites. Run once in a tab on https://openapi.twse.com.tw/ (上市) and once in a tab on
// https://www.tpex.org.tw/openapi/ (上櫃+興櫃). __CODES__ = comma-separated codes to keep.
// Returns JSON {code: url-as-published}. Codes without a website are omitted.
(async()=>{
  const m={};
  if(location.host.includes('twse')){
    const j=await fetch('/v1/opendata/t187ap03_L').then(r=>r.json());
    j.forEach(x=>{const u=String(x['網址']||'').replace(/[\s　]/g,''); if(u.includes('.')) m[String(x['公司代號']).trim()]=u;});
  } else {
    for(const p of ['mopsfin_t187ap03_O','mopsfin_t187ap03_R']){
      const j=await fetch('/openapi/v1/'+p).then(r=>r.json());
      j.forEach(x=>{const u=String(x.WebAddress||'').replace(/[\s　]/g,''); if(u.includes('.')) m[String(x.SecuritiesCompanyCode).trim()]=u;});
    }
  }
  const keep=new Set('__CODES__'.split(','));
  return JSON.stringify(Object.fromEntries(Object.entries(m).filter(([c])=>keep.has(c))));
})();
