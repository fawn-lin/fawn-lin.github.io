"""日週月六十均線選股 → XQ 自選股清單（.dsl）。

用法: python3 tools/ma60/make_dsl.py ma60/index.html ma60/ma60.dsl
讀 ma60/index.html 的 `const R=[...]`，個股依代號排序（上市、上櫃 .TW，興櫃 .TE），
後面接 ETF（一般 ETF 在前、債券 ETF（B 結尾）在後，皆 .TW），寫成清單「日週月站上季線」。
印出 {date, total, 上市, 上櫃, 興櫃, ETF}。
"""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gainers'))
from make_dsl import write_cfb  # noqa: E402

LIST_ID = '3081B038-9739-44C8-8DBE-E128ED5C394A'   # 固定，不要改（使用者原本 XQ 清單的 ID）
LIST_NAME = '日週月站上季線'


def main():
    if len(sys.argv) != 3:
        sys.exit('用法: python3 tools/ma60/make_dsl.py ma60/index.html 輸出.dsl')
    html = open(sys.argv[1], encoding='utf-8').read()
    i = html.index('const R=') + len('const R=')
    rows, _ = json.JSONDecoder().raw_decode(html[i:])
    stk = sorted((r for r in rows if r['m'] != 'ETF'), key=lambda r: r['c'])
    etf = [r for r in rows if r['m'] == 'ETF']
    etf = sorted((r for r in etf if not r['c'].endswith('B')), key=lambda r: r['c']) + \
          sorted((r for r in etf if r['c'].endswith('B')), key=lambda r: r['c'])
    syms = [r['c'] + ('.TE' if r['lm'] == '興櫃' else '.TW') for r in stk + etf]
    txt = '1,%s;%s,%s' % (LIST_ID, LIST_NAME, ','.join(syms))
    write_cfb(sys.argv[2], [('_SSHeader_', b'\0\0\0\0Test' + b'\0' * 28),
                            ('FileHeadFileCount', b'\x01\0\0\0'),
                            ('FileContentSymbolList_0', txt.encode('cp950'))])
    m = re.search(r'(\d{4}-\d{2}-\d{2})', html)
    cnt = lambda k: sum(r['m'] == k for r in rows)
    print(json.dumps({'date': m.group(1) if m else None, 'total': len(syms), '上市': cnt('上市'),
                      '上櫃': cnt('上櫃'), '興櫃': cnt('興櫃'), 'ETF': cnt('ETF')}, ensure_ascii=False))


if __name__ == '__main__':
    main()
