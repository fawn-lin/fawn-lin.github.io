"""一次跑完重新合併：python3 tools/lookup/update.py（在 repo 根目錄執行）
離開碼：0 有更新、3 沒有變動、1 檢查沒過（已還原，不要上傳）"""
import json,re,subprocess,sys,datetime
from collections import Counter
OUT='lookup/stocks.json';D='tools/lookup/'
old_txt=open(OUT).read();old=json.loads(old_txt)
def stop(msg):
    open(OUT,'w').write(old_txt);print('檢查沒過：'+msg);sys.exit(1)
for f in ('dump','robot','build','out'):
    r=subprocess.run([sys.executable,D+f+'.py'],capture_output=True,text=True)
    if r.returncode:stop(f'{f}.py 失敗\n'+r.stderr[-1500:])
new_txt=open(OUT).read();new=json.loads(new_txt)
html=open('lookup/index.html').read();NAMES=re.findall(r'\["([^"]+)","[^"]+","[a-z0-9]+/"\]',html)
# 新增概念時索引會位移：把舊資料的索引依名稱對到新索引再比較
_h=subprocess.run(['git','show','HEAD:lookup/index.html'],capture_output=True,text=True).stdout
ON=re.findall(r'\["([^"]+)","[^"]+","[a-z0-9]+/"\]',_h) or NAMES
if ON!=NAMES:
    for r in old:r[8]=[[NAMES.index(ON[k[0]]),*k[1:]] for k in r[8] if ON[k[0]] in NAMES]
PATHS=re.findall(r'\["[^"]+","[^"]+","([a-z0-9]+)/"\]',html)
errs=[x for x in json.load(open(D+'dump.json')) if x not in PATHS]
if errs or len(PATHS)!=len(set(PATHS)):stop(f'概念清單不一致 {errs}')
cnt=lambda J:Counter(k[0] for r in J for k in r[8]);a,b=cnt(old),cnt(new)
for i,n in enumerate(NAMES):
    if b[i]<a[i]*.8:stop(f'{n} 從 {a[i]} 檔掉到 {b[i]} 檔，可能是網頁改版讀不到')
if len(new)<len(old)*.95:stop(f'總檔數從 {len(old)} 掉到 {len(new)}')
if any(not r[1] or not r[2] for r in new):stop('有股票缺代號或名稱')
# 新的概念股網頁還沒納入時提醒
hub=open('stock/index.html').read()
for p,t in re.findall(r'href="\.\./([a-z0-9]+)/"><p class="t">([^<]*概念股)</p>',hub):
    if p not in PATHS:print(f'注意：{t}（/{p}/）還沒納入總查詢')
if new_txt==old_txt:print('沒有變動');sys.exit(3)
O={(r[0],r[1]):r for r in old};N={(r[0],r[1]):r for r in new};s=lambda r:{k[0] for k in r[8]}
print('新增：','、'.join(f'{N[k][2]}（{k[1]}）' for k in N if k not in O) or '無')
print('移除：','、'.join(f'{O[k][2]}（{k[1]}）' for k in O if k not in N) or '無')
for k in N:
    if k in O and s(O[k])!=s(N[k]):
        print(f'概念變動：{N[k][2]}（{k[1]}）','＋'+'、'.join(NAMES[i] for i in s(N[k])-s(O[k])) if s(N[k])-s(O[k]) else '','－'+'、'.join(NAMES[i] for i in s(O[k])-s(N[k])) if s(O[k])-s(N[k]) else '')
tw=sum(r[0]=='tw' and not r[5] for r in new);day=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=8)).strftime('%Y/%m/%d')
html,n1=re.subn(r'概念股網頁 \d{4}/\d\d/\d\d ?\S{0,2}的內容',f'概念股網頁 {day} 的內容',html)
hub,n2=re.subn(r'合併 \d+ 個概念股網頁、[\d,]+ 檔（台股 [\d,]+ 檔',f'合併 {len(PATHS)} 個概念股網頁、{len(new):,} 檔（台股 {tw:,} 檔',hub)
if n1!=1 or n2!=1:stop(f'找不到要更新的日期或檔數文字 {n1} {n2}')
open('lookup/index.html','w').write(html);open('stock/index.html','w').write(hub)
print(f'完成：共 {len(new):,} 檔，台股 {tw:,} 檔')
