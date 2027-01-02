"""台股雙成長選股 → XQ 自選股清單（.dsl）兩份。

用法: python3 tools/growth/make_dsl.py growth/index.html growth/
產生 growth/growth.dsl（雙成長選股：RAW 全部）與 growth/growth_an.dsl（雙成長站上季線及附近：分類 A 或 N）。
"""
import json, os, re, sys
sys.dont_write_bytecode = True  # 不在 tools/gainers 留下 __pycache__
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gainers'))
from make_dsl import write_cfb  # noqa: E402

# 清單 ID 固定，不要改（XQ 以此辨識同一份清單）
LISTS = [
    ('growth.dsl', 'EB709F2F-F776-4CC6-98A1-024E8E55BCE4', '雙成長選股', lambda r: True),
    ('growth_an.dsl', '5545C49A-52FA-4D89-86E0-FBFB05D5D760', '雙成長站上季線及附近', lambda r: r[17] in ('A', 'N')),
]


def main():
    if len(sys.argv) != 3:
        sys.exit('用法: python3 tools/growth/make_dsl.py growth/index.html 輸出資料夾')
    html = open(sys.argv[1], encoding='utf-8').read()
    raw = [l.split(',') for l in re.search(r'const RAW=`(.*?)`;', html, re.S).group(1).strip().split('\n')]
    meta = json.loads(re.search(r'const META=(\{.*?\});', html).group(1))
    out = {'date': meta['px']}
    for fn, gid, name, keep in LISTS:
        rows = sorted((r for r in raw if keep(r)), key=lambda r: r[0])
        syms = [r[0] + ('.TE' if r[2] == 'rotc' else '.TW') for r in rows]
        txt = '1,%s;%s,%s' % (gid, name, ','.join(syms))
        write_cfb(os.path.join(sys.argv[2], fn),
                  [('_SSHeader_', b'\0\0\0\0Test' + b'\0' * 28),
                   ('FileHeadFileCount', b'\x01\0\0\0'),
                   ('FileContentSymbolList_0', txt.encode('cp950'))])
        out[name] = len(syms)
    out['RAW'] = len(raw)
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    main()
