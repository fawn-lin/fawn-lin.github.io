from build import *
WEAK={'間接相關','其他關聯','關鍵金屬回收（非稀土）'}
CJ=re.compile(r'[\u4e00-\u9fff]')
FIX={'00904':'台新臺灣半導體30','5347':'世界先進'}
def name(k,s):
    if k[1] in FIX and k[0]=='tw':return FIX[k[1]]
    L=s['n'].most_common()
    if k[0]=='tw':return max(L,key=lambda x:(x[1],'（' not in x[0],len(x[0])))[0]
    return max(L,key=lambda x:(bool(CJ.search(x[0])),bool(re.search('[A-Za-z]{3}',x[0])),'（' not in x[0],x[1]))[0]
idx={c[0]:i for i,c in enumerate(C)};rows=[]
for k,s in S.items():
    m=[]
    for p,(l,cats,desc) in mem[k].items():
        w=bool(cats) and all(c in WEAK or c.startswith(('鈣鈦礦','QKD','啟碁')) for c in cats) and not s['e']
        m.append([idx[p],(1 if l else 0)|(2 if w else 0),'、'.join(dict.fromkeys(cats)),desc])
    m.sort(key=lambda x:x[0]);n=name(k,s);mk=k[0]
    if mk=='us' and re.search(r'\.\w+$',k[1]):mk='ot'
    b=s['b'].most_common(1)[0][0] if s['b'] else ''
    if k[0]=='tw':b='ETF' if s['e'] else ('上市' if '創新板' in b else b)
    else:b=''
    rows.append([mk,k[1],n,' '.join([x for x in s['n'] if x!=n]+(['hynix'] if '海力士' in n else [])),b,int(s['e']),'' if k[0]=='tw' else U.get(k,''),W.get(k,''),m])
O=['tw','us','jp','kr','cn','hk','ot'];rows.sort(key=lambda r:(-sum(not x[1]&2 for x in r[8]),O.index(r[0]),r[5],r[1]))
import os
open('lookup/stocks.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
print(len(rows),os.path.getsize('lookup/stocks.json'),'nourl',[r[:3] for r in rows if r[0]!='tw' and not r[6]],'nosite tw',sum(not r[7] for r in rows if r[0]=='tw'),'nosite',sum(not r[7] for r in rows))
print([r[1:4] for r in rows if len(r[8])>5 and r[0]!='tw'],[ (r[1],r[2],sum(not x[1]&2 for x in r[8])) for r in rows[:14]])
print(json.dumps([[c[1],c[2],c[0]] for c in C],ensure_ascii=False)); print(sum(len(r[8]) for r in rows),Counter(r[0] for r in rows))
