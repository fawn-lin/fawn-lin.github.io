import json,re
from urllib.parse import unquote
from collections import Counter,defaultdict
d=json.load(open('tools/lookup/dump.json'));rb=json.load(open('tools/lookup/robot.json'))
C=[('asic','ASIC・IP','半導體'),('icdesign','IC設計','半導體'),('tsmc','台積電','半導體'),('wafer','矽晶圓','半導體'),('osat','封測','半導體'),('memory','記憶體・硬碟','半導體'),('powersemi','功率元件・電源管理','半導體'),('chem','特化','半導體'),
('pcb','PCB','電子零組件與通訊'),('passive','被動元件','電子零組件與通訊'),('cooling','散熱','電子零組件與通訊'),('cpo','CPO 光通訊','電子零組件與通訊'),('network','網通','電子零組件與通訊'),
('robot','機器人','新興科技'),('drone','無人機與軍工','新興科技'),('satellite','低軌衛星','新興科技'),('pqc','資安與 PQC','新興科技'),('quantum','量子電腦','新興科技'),('ces','CES','新興科技'),
('power','重電儲能核能','能源・民生・金融'),('rare','稀土','能源・民生・金融'),('steel','鋼鐵','能源・民生・金融'),('construction','營建','能源・民生・金融'),('enviro','環保','能源・民生・金融'),('dining','餐飲','能源・民生・金融'),('tourism','觀光餐旅','能源・民生・金融'),('biotech','生技醫療','能源・民生・金融'),('finance','金融保險','能源・民生・金融'),('shipping','航空海運','能源・民生・金融'),
('geo','地緣政治','事件與股權關係'),('group','集團','事件與股權關係'),('natlab','國家研究院','事件與股權關係')]
def key(h):
    h=unquote(h)
    if 'tw.stock.yahoo' in h or h.rstrip('/').endswith('/profile') or 'cnyes' in h: return
    m=re.search(r'wantgoo\.com/stock/(etf/)?([0-9]{4,6}[A-Za-z]?)(/|$)',h)
    if m:return 'tw',m[2].upper()
    m=re.search(r'finance\.yahoo\.com/quote/([^/?]+)',h)
    if m:
        s=m[1].upper();c,_,x=s.rpartition('.')
        M={'T':'jp','KS':'kr','KQ':'kr','SS':'cn','SZ':'cn','BJ':'cn','HK':'hk','TW':'tw','TWO':'tw'}
        if c and x in M:return M[x],(c.lstrip('0').zfill(4) if x=='HK' else c)
        return 'us',s
    m=re.search(r'eastmoney\.com/(?:\w+/)?(sh|sz|bj|hk)?/?(\d+)',h)
    if m:return ('hk',m[2].lstrip('0').zfill(4)) if m[1]=='hk' or len(m[2])==5 else ('cn',m[2])
    m=re.search(r'tradingview\.com/.*symbol=(?:(\w+):)?([\w.]+)',h)
    if m:
        M={'TSE':'jp','KRX':'kr','SSE':'cn','SZSE':'cn','HKEX':'hk','TWSE':'tw','TPEX':'tw'}
        mk=M.get(m[1],'us');return mk,(m[2].lstrip('0').zfill(4) if mk=='hk' else m[2])
DESC=['相關業務與近況','無人機／軍工相關業務','業務與近況','為什麼相關','題材與最新動態','布局與最新動態','與台積電的關係','與研究機構的關係','歸入集團的依據','展出內容／受惠理由','資安／PQC 布局','低軌衛星布局','鈣鈦礦布局','QKD 布局','說明','布局','重點','特色','內容與特色','看點與攤位','合作內容','2026 年獎項','跟本頁的關係','機器人相關業務','網通資安做了什麼','邊緣資安做了什麼','硬體資安產品','為這個產業做什麼','做了什麼','做什麼']
CAT=['類別','環節','層級','集團','機構','主題','投資方向','報告歸類','角色','與啟碁的關係','PQC 硬核']
S={};mem=defaultdict(dict);skipped=[]
def cut(s,n=120):
    s=re.sub(r'\s+',' ',s).strip()
    if len(s)<=n:return s
    k=max(s.rfind(x,40,n) for x in '。；');return s[:k+1] if k>0 else s[:n]+'…'
U={};W={}
def add(p,k,name,board,cat,desc,lead,etf,url='',site=''):
    if k[1]=='—':return
    if url:U.setdefault(k,url)
    if site:W.setdefault(k,site)
    s=S.setdefault(k,{'n':Counter(),'b':Counter(),'e':etf});s['n'][name]+=1
    if board:s['b'][board]+=1
    if etf:s['e']=True
    o=mem[k].get(p)
    if o:
        if cat and cat not in o[1]:o[1].append(cat)
        o[0]|=lead
    else:mem[k][p]=[lead,[cat] if cat else [],cut(desc)]
SKIP={('pqc',x) for x in 'call hw loc vert net edge robot three idauth'.split()}|{('biotech','fat'),('finance','fhc')}
for p,_,_ in C:
    for t in d[p]['tables']:
        th=[re.sub(r'\s*[↕▲▼⇅]\s*','',x).strip() for x in t['th']]
        for r in t['rows']:
            row=dict(zip(th,r['c']))
            ks=[(key(h),a) for a,h in r['a'] if key(h)]
            if not ks and p=='quantum' and '代號' in row:
                ks=[(('us',row['代號'].split('\n')[0].replace('龍頭','')),row['代號'])]
            if not ks and p=='asic' :skipped.append((p,r['c'][:3]));continue
            if not ks:skipped.append((p,t['h'],r['c'][:3]));continue
            k=ks[0][0]
            if (p,t['sec']) in SKIP:
                if k in mem and p in mem[k]:continue
                if p!='pqc':skipped.append(('extra',p,r['c'][:3]));continue
            etf=t['sec']=='etf' or t['id']=='etft' or 'ETF' in t['h'] or 'ETF' in th
            cell=row.get('公司') or row.get('名稱') or row.get('ETF') or ''
            nm=[a for a,h in r['a'] if a and not key(h) and a.strip('★ ') and a.replace('龍頭','') in cell and a!=k[1]]
            nm=nm[0] if nm else cell
            nm=re.split(r'\n|★|龍頭',nm)[0].strip()
            if nm.endswith(k[1]) and len(nm)>len(k[1]):nm=nm[:-len(k[1])].strip()
            board=(row.get('交易所') or row.get('板別') or row.get('掛牌') or row.get('市場') or '').split(' ')[0].split('\n')[0]
            cat=next((row[x] for x in CAT if row.get(x)),'').split('\n')[0]
            h=t['h']
            if p=='satellite':
                for w,l in (('鈣鈦礦','鈣鈦礦'),('日股・韓股・陸股：日本押','鈣鈦礦'),('QKD','QKD 量子金鑰'),('啟碁','啟碁合作連動')):
                    if h.startswith(w):cat=l+'・'+cat if w!='啟碁' else l
            desc=next((row[x] for x in DESC if row.get(x)),'')
            if p in('tsmc','natlab') and row.get('產品'):desc=row['產品']+'｜'+desc
            if p=='group':desc=row['本業'].replace('\n','｜')+'｜'+desc.replace('\n','，')
            if not desc:desc=row.get('PQC') or r['c'][-1]
            lead='龍頭' in r['c'][th.index('代號')] if '代號' in th else '龍頭' in cell
            if p=='quantum':lead|='龍頭' in cell
            u=next((h for a,h in r['a'] if key(h)==k),'');st=[h for a,h in r['a'] if h.startswith('http') and not key(h) and not re.search('yahoo|cnyes|wantgoo|ic\\.tpex|sec\\.gov|fugle',h) and a and a.strip('★ ') in cell]
            add(p,k,nm,board,cat,desc,lead,etf,u,st[0] if st else '')
LD=set(re.findall(r'龍頭',''))
for mk,rows in (('cn',rb['CN']),('jp',rb['JP']),('kr',rb['KR']),('us',rb['US'])):
    for x in rows:
        k=('hk',x[0].lstrip('0').zfill(4)) if x[2].startswith('港') else (mk,x[0])
        c=k[1];u={'hk':f'https://finance.yahoo.com/quote/{c}.HK','jp':f'https://finance.yahoo.com/quote/{c}.T','kr':f"https://finance.yahoo.com/quote/{c}.{'KS' if x[2]=='KOSPI' else 'KQ'}",'us':f'https://finance.yahoo.com/quote/{c}','cn':f"https://quote.eastmoney.com/{'sh' if c[0] in '56' else 'bj' if c[0] in '489' else 'sz'}{c}.html"}[k[0]]
        add('robot',k,x[1],x[2],x[3],x[5],False,False,u,x[7] if len(x)>7 and str(x[7]).startswith('http') else '')
for mk,rows in rb['ETF'].items():
    for x in rows:add('robot',(mk if mk!='hk' else 'hk',x['c']),x['n'],x['tag'],'相關 ETF',x['note'] or x['idx'],False,True,'' if mk=='tw' else f"https://quote.eastmoney.com/{'sh' if x['c'][0]=='5' else 'sz'}{x['c']}.html")
for a,h,txt in d['pcb']['loose']:
    k=key(h);L=[y for y in txt.split('\n') if y.strip()]
    if k:add('pcb',k,re.sub(r'(PCB 主題|間接.*|直接.*)$','',L[0].replace(a,'')).strip(),'','相關 ETF',L[1] if len(L)>1 else '',False,True,h)
if __name__=='__main__':
    print('stocks',len(S),Counter(k[0]+('/etf' if s['e'] else '') for k,s in S.items()))
    print('memb',sum(len(v) for v in mem.values()))
    print('SKIPPED',len(skipped));[print('  ',x) for x in skipped]
    print('BOARD CONFLICT');[print('  ',k,s['n'].most_common(2),dict(s['b'])) for k,s in S.items() if k[0]=='tw' and not s['e'] and len({b for b in s['b'] if b in('上市','上櫃','興櫃')})>1]
    print('BOARD odd');print(Counter(b for k,s in S.items() if k[0]=='tw' and not s['e'] for b in s['b']))
    print('NAME CONFLICT TW');[print('  ',k[1],dict(s['n'])) for k,s in S.items() if k[0]=='tw' and len(s['n'])>1]
    print('empty',[k for k,s in S.items() if '' in s['n']][:40]);print('odd ids',[k for k in S if not re.match(r'^[\w.\-=]+$',k[1]) or (k[0]=='us' and re.match(r'\d',k[1]))])
    for q in [('tw','2330'),('tw','3491'),('tw','3529'),('us','NVDA'),('jp','6861'),('tw','2454')]:print(q,S.get(q),json.dumps(mem.get(q),ensure_ascii=False)[:1800])
