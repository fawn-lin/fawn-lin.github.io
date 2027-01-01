import json,os
from playwright.sync_api import sync_playwright
P="asic tsmc osat pcb cpo wafer memory passive powersemi cooling network robot drone satellite pqc quantum power rare chem biotech finance shipping geo group natlab ces".split()+['icdesign','steel','enviro','dining','tourism','construction']
out={}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for p in P:
        pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        pg.on('pageerror',lambda e:errs.append(str(e)[:80]))
        pg.goto('file://'+os.path.abspath(f'{p}/index.html'),wait_until='load')
        pg.wait_for_timeout(400)
        out[p]=pg.evaluate('''()=>{const T=e=>e?(e.innerText??e.textContent).trim():'';
        const head=t=>{let e=t;while(e&&e!==document.body){let s=e;while(s=s.previousElementSibling){if(/^H[1-4]$/.test(s.tagName))return T(s);const h=[...s.querySelectorAll('h1,h2,h3,h4')].pop();if(h)return T(h)}e=e.parentElement}return ''};
        const tables=[...document.querySelectorAll('table')].map(t=>({id:t.id,sec:t.closest('section,div[id]')?.id,h:head(t),th:[...t.querySelectorAll('thead th')].map(T),
          rows:[...t.querySelectorAll('tbody tr')].map(r=>({c:[...r.cells].map(T),a:[...r.querySelectorAll('a')].map(a=>[T(a),a.href]),html:r.outerHTML.length}))}));
        const loose=[...document.querySelectorAll('a[href*="wantgoo"],a[href*="finance.yahoo"],a[href*="eastmoney"],a[href*="tradingview"]')].filter(a=>!a.closest('table')).map(a=>[T(a),a.href,T(a.parentElement?.parentElement).slice(0,160)]);
        return {tables,loose,title:document.title,date:(document.body.innerText.match(/(整理日期|更新|資料日)[^\\n]{0,30}/)||[''])[0]}}''')
        o=out[p];print('=====',p,o['title'],errs,o['date'],'loose',len(o['loose']))
        for t in o['tables']:
            print('  T',t['id'],t['sec'],'|',t['h'][:30],'|',len(t['rows']),t['th'])
            for r in t['rows'][:1]: print('     ',[c[:28] for c in r['c']])
        for l in o['loose'][:2]: print('   L',l[0],l[1],l[2][:100].replace('\n','⏎'))
        pg.close()
json.dump(out,open('tools/lookup/dump.json','w'),ensure_ascii=False)
