// 用法：node dsl_rows.js ../../yield/index.html > syms.txt
// 依頁面算法輸出代號：個股（上市、上櫃、興櫃，排除分割配股／面額變更）依合計殖利率由高到低，再接 ETF。
const {chromium} = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => { console.error('pageerror', e.message); process.exitCode = 1; });
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForTimeout(1500);
  const out = await p.evaluate(() => {
    const srt = a => a.filter(r => !r.flag).sort((x, y) => (y.ty || 0) - (x.ty || 0) || x.c.localeCompare(y.c));
    const sx = r => r.c + (r.mkt === '興櫃' ? '.TE' : '.TW');
    return srt(ROWS['全部']).map(sx).concat(srt(ROWS['ETF']).map(sx));
  });
  console.log(out.join('\n')); await b.close();
})();
