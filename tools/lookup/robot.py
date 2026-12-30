from playwright.sync_api import sync_playwright
import json,re
h=open('robot/index.html').read()
def lit(k):
    i=h.index(k)+len(k);return h[i:h.index('\n]',i)+2] if h[i]=='[' else h[i:h.index('\n]};',i)+3]
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page();r={}
    for k in ['CN','JP','KR','US','ETF']:
        try:r[k]=pg.evaluate('('+lit(f'const {k}=')+')')
        except Exception as e:print(k,str(e)[:200])
json.dump(r,open('tools/lookup/robot.json','w'),ensure_ascii=False)
print({k:len(v) for k,v in r.items()});print({k:len(v) for k,v in r.get('ETF',{}).items()});print(r['ETF'].get('us',[None])[0],r['ETF'].get('cn',[None])[0])
print({x[2] for x in r['CN']})
