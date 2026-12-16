import json,collections,sys
def num(s):
    try: return float(str(s).strip())
    except: return None
def lines(f,tag): return [l.split(',') for l in open(f).read().split('\n') if l.startswith(tag+',')]
price={}
for r in lines('tw.txt','P'):
    if num(r[3]): price[r[1]]=dict(mk='上市',n=r[2],p=num(r[3]),v=int(num(r[4]) or 0),ma=num(r[5]))
for r in lines('tp.txt','P'):
    if num(r[3]) and r[1] not in price: price[r[1]]=dict(mk='上櫃',n=r[2],p=num(r[3]),v=int(num(r[4]) or 0),ma=num(r[5]))
emma=json.load(open('emma.json'))
for r in lines('tp.txt','R'):
    p=num(r[3]) or num(r[5])
    if p and r[1] not in price:
        e=emma.get(r[1])
        price[r[1]]=dict(mk='興櫃',n=r[2],p=p,v=int((num(r[4]) or 0)/1000),ma=e[0] if e else None)
rev={}
for l in open('rev.txt').read().split('\n')[1:]:
    c=l.split(',')
    if len(c)<11: continue
    rev[c[0]]=dict(m=c[2] if '/' in c[2] else '2026/'+c[2].zfill(2),r=num(c[3]),mom=num(c[6]),yoy=num(c[7]),cy=num(c[10]))
fin={}
for l in open('fin.txt').read().split('\n')[1:]:
    c=l.split(',')
    if len(c)<12: continue
    v=[num(x) for x in c[3:12]]
    fin[c[0]]=dict(per=c[2],rev=v[0:3],ni=v[3:6],eps=v[6:9])
IND=json.load(open('ind.json'))
# 負債比與現金流（bc.txt，可沒有）：代號,資產期別,資產總計,負債總計,流動資產,流動負債,現金流期別,營業現金流,投資現金流（仟元）
import os
BC={}
if os.path.exists('bc.txt'):
    for l in open('bc.txt').read().split('\n'):
        c=l.split(',')
        if len(c)<9 or not c[0] or c[0]=='BC': continue
        A,L,CA,CL,O,I=[num(x) for x in (c[2],c[3],c[4],c[5],c[7],c[8])]
        dr=round(L/A*100,1) if A and L is not None else None
        cr=round(CA/CL*100) if CA and CL else None
        ocf=round(O/1e5,2) if O is not None else None
        fcf=round((O+I)/1e5,2) if O is not None and I is not None else None
        def pl(p): return (str(int(p[:3])+1911)[2:]+p[3:]) if p and p[:3].isdigit() else ''
        BC[c[0]]=[pl(c[1]),dr,ocf,fcf,cr,pl(c[6])]
def chg(a,b):
    if a is None or b is None or b==0: return None
    return round((a-b)/abs(b)*100,1)
def perlab(p): return str(int(p[:3])+1911)[2:]+p[3:]
out={'上市':[],'上櫃':[],'興櫃':[],'ETF':[]}
for l in open('div.txt').read().split('\n')[1:]:
    if l.count(',')!=8: continue
    c,n,m,cash,stk,face,k,last,nf=l.split(',')
    if c.startswith('00') or c not in price: continue
    P=price[c]; cash=float(cash); stk=float(stk); face=float(face)
    sh=stk/face
    flag=''
    if sh>=0.5: flag='S'
    if int(nf)>1 or ('*' in P['n'] and face==10 and '*' not in n) or ('*' in n and face==10): flag=flag or 'F'
    f=fin.get(c); rv=rev.get(c)
    q=[perlab(f['per']), f['eps'][0], f['eps'][1], f['eps'][2], chg(*f['rev'][0:2]), chg(f['rev'][0],f['rev'][2]), chg(*f['ni'][0:2]), chg(f['ni'][0],f['ni'][2])] if f else None
    rr=[rv['m'],round(rv['r']/1e5,2) if rv['r'] is not None else None,rv['mom'],rv['yoy'],rv['cy']] if rv else None
    dist=round((P['p']-P['ma'])/P['ma']*100,2) if P['ma'] else None
    out[P['mk']].append([c,P['n'],P['p'],P['v'],round(cash,4),round(stk,4),face,round(sh*1000,2),int(k),last,flag,'',dist,round(P['ma'],2) if P['ma'] else None,q,rr,IND.get(c,''),BC.get(c)])
etf=collections.defaultdict(lambda:{'v':0,'k':0,'last':''})
for f in ('tw.txt','tp.txt'):
    for r in lines(f,'E'):
        e=etf[r[1]]; e['v']+=num(r[4]) or 0; e['k']+=1
        d=r[3].replace('年','/').replace('月','/').replace('日','')
        e['last']=max(e['last'],d)
for c,e in etf.items():
    if c not in price or e['v']<=0: continue
    P=price[c]
    dist=round((P['p']-P['ma'])/P['ma']*100,2) if P['ma'] else None
    out['ETF'].append([c,P['n'],P['p'],P['v'],round(e['v'],4),0,0,0,e['k'],e['last'],'',P['mk'],dist,round(P['ma'],2) if P['ma'] else None,None,None,''])
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
meta=dict(zip(['pdate','win','revm','revnote','updated'],sys.argv[1:6]))
pc=collections.Counter(r[14][0] for k in ('上市','上櫃') for r in out[k] if r[14])
top=pc.most_common(1)[0][0] if pc else ''
meta['qtr']=('20'+top[:2]+' '+top[2:]) if top else ''
open('data.js','w').write('window.META='+json.dumps(meta,ensure_ascii=False)+';\nconst DATA='+s+';')
print(len(s),{k:len(v) for k,v in out.items()})
for k in out:
    print(k,'bc',sum(1 for r in out[k] if len(r)>17 and r[17]),'q',sum(1 for r in out[k] if r[14]),'rev',sum(1 for r in out[k] if r[15]),'ma',sum(1 for r in out[k] if r[12] is not None),'ind',sum(1 for r in out[k] if r[16]))
