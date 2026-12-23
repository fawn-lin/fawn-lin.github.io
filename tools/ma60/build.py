#!/usr/bin/env python3
"""Build ma60/index.html from the browser outputs.

usage: build.py px.json fin.json web.json out.html
  px.json  : output of b_px_out.js
  fin.json : output of b_fin_out.js
  web.json : merged outputs of b_web.js (twse + tpex), {code: url}
Prints a one-line JSON summary for the notification.
"""
import json, re, sys, os
from collections import Counter

here = os.path.dirname(os.path.abspath(__file__))
px = json.load(open(sys.argv[1]))
fin = {r[0]: r for r in json.load(open(sys.argv[2]))}
web = json.load(open(sys.argv[3]))
out = sys.argv[4]

def etype(c):
    for s, t in (('B', '債券'), ('L', '槓桿'), ('R', '反向'), ('U', '期貨')):
        if c.endswith(s):
            return 'ETF・' + t
    return 'ETF'

def norm(u):
    u = u.strip()
    if re.match(r'(?i)^https?://', u):
        return re.sub(r'(?i)^(https?)://', lambda m: m.group(1).lower() + '://', u)
    return 'https://' + u

yi = lambda v: None if v is None else round(v / 1e5, 2)
data = []
for m, c, n, p, a, b, d, da, db, dd, ua, ub, ud in px['rows']:
    r = dict(lm=m, c=c, n=n, p=p, a=a, b=b, d=d, da=da, db=db, dd=dd, ua=bool(ua), ub=bool(ub), ud=bool(ud))
    if c.startswith('00'):
        r.update(m='ETF', ind=etype(c) + '（' + m + '）', per=None, rev=None, gp=None, op=None, gm=None, om=None,
                 eps=None, peps=None, mom=None, yoy=None, ym=None, turn=False, w=None)
    else:
        f = fin.get(c) or [c, None, None, None, None, None, None, None, None, None, None]
        _, ind, per, rv, gp, op, eps, peps, mom, yoy, ym = f
        r.update(m=m, ind=ind, per=per, rev=yi(rv), gp=yi(gp), op=yi(op),
                 gm=round(gp / rv * 100, 2) if (gp is not None and rv and rv > 0) else None,
                 om=round(op / rv * 100, 2) if (op is not None and rv and rv > 0) else None,
                 eps=eps, peps=peps, mom=mom, yoy=yoy, ym=ym,
                 turn=(peps is not None and eps is not None and peps < 0 and eps > 0),
                 w=norm(web[c]) if web.get(c) else None)
    data.append(r)

last = px['last']
fm = px['first_month']
lastd = f"{last[:4]}-{last[4:6]}-{last[6:]}"
cnt = px['cnt']
g = lambda k, f: cnt.get(k, {}).get(f, 0)
yms = Counter(r['ym'] for r in data if r.get('ym'))
top_ym = yms.most_common(1)[0][0] if yms else None
def ymtxt(ym):
    y, mth = ym.split('_'); return f"{y}年{int(mth)}月"
pers = Counter((r['per'] or '')[3:] for r in data if r['m'] != 'ETF' and r['per'])
top_q = None
if pers:
    yq = Counter(r['per'] for r in data if r['m'] in ('上市', '上櫃') and r['per'])
    top_q = yq.most_common(1)[0][0] if yq else None
fin_txt = (top_q or '—') + '（興櫃多為半年報）'
ym_labels = {k: f"{int(k.split('_')[1])}月" for k in yms}
revnote = ''
if top_ym:
    others = [k for k in yms if k != top_ym]
    revnote = f"多數公司採 {ymtxt(top_ym)}營收" + (f"，尚未公布者用 {'、'.join(ymtxt(k) for k in sorted(others))}" if others else "") + "（欄位標月份）；"

h = open(os.path.join(here, 'head.html')).read() + open(os.path.join(here, 'body.html')).read()
# ETF 沒有公司官網，名稱連到發行投信官網
ISSUER = {'元大': 'https://www.yuantafunds.com', '國泰': 'https://www.cathaysite.com.tw', '富邦': 'https://www.fubon.com/asset-management/', '群益': 'https://www.capitalfund.com.tw', '中信': 'https://www.ctbcinvestments.com', '復華': 'https://www.fhtrust.com.tw', '統一': 'https://www.ezmoney.com.tw', '兆豐': 'https://www.megafunds.com.tw/MEGA/', '永豐': 'https://sitc.sinopac.com', '凱基': 'https://www.kgifund.com.tw', '第一金': 'https://www.fsitc.com.tw', '台新': 'https://www.tsit.com.tw', '新光': 'https://www.tsit.com.tw', '野村': 'https://www.nomurafunds.com.tw', 'FT': 'https://www.ftft.com.tw', '大華': 'https://www.uobam.com.tw', '聯博': 'https://www.abfunds.com.tw', '聯邦': 'https://www.usitc.com.tw', '安聯': 'https://tw.allianzgi.com', '摩根': 'https://am.jpmorgan.com/tw/zh/asset-management/per/', '貝萊德': 'https://www.blackrock.com/tw', '街口': 'http://www.jkoam.com', '華南永昌': 'https://www.hnfunds.com.tw', '玉山': 'https://www.esunam.com'}
for r in data:
    if r['m'] == 'ETF':
        n = re.sub(r'^(主動|平衡|期)', '', r['n'])
        r['w'] = next((u for k, u in ISSUER.items() if n.startswith(k)), None)
rep = {
    '__PDATE__': lastd, '__PDATE2__': lastd.replace('-', '/'), '__FIN__': fin_txt,
    '__REVM__': ymtxt(top_ym) if top_ym else '—',
    '__MRANGE__': f"{fm[:4]}/{fm[4:6]}–{last[:4]}/{last[4:6]}，{int(last[4:6])} 月以 {int(last[4:6])}/{int(last[6:])} 計",
    '__ETFT__': str(g('ETF', 'total')), '__ETFNH__': str(g('ETF', 'nh')),
    '__SPLITS__': '、'.join(px['splits']) or '無',
    '__NH__': f"上市 {g('上市','nh')} 檔、上櫃 {g('上櫃','nh')} 檔、興櫃 {g('興櫃','nh')} 檔",
    '__REVNOTE__': revnote,
    '__YM__': json.dumps(ym_labels, ensure_ascii=False),
    '__DATA__': json.dumps(data, ensure_ascii=False),
}
for k, v in rep.items():
    assert k in h, k
    h = h.replace(k, v)
left = re.findall(r'__[A-Z0-9]+__', h)
assert not left, left
open(out, 'w').write(h)
mk = Counter(r['m'] for r in data)
print(json.dumps({
    'date': lastd, 'total': len(data), 'by': dict(mk),
    'allup': sum(r['ua'] and r['ub'] and r['ud'] for r in data),
    'turn': [[r['c'], r['n'], r['peps'], r['eps']] for r in data if r['turn']],
    'nosite': [r['c'] for r in data if r['m'] != 'ETF' and not r['w']],
    'nofin': [r['c'] for r in data if r['m'] != 'ETF' and not r['per']],
    'fin': fin_txt, 'rev': ymtxt(top_ym) if top_ym else None,
}, ensure_ascii=False))
