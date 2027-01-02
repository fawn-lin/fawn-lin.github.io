#!/usr/bin/env python3
"""由 ma60/index.html 的 R 產生 XQ 自選股清單檔（.dsl，OLE 複合文件）。
用法：python3 dsl.py ../../ma60/index.html 輸出.dsl [清單名稱]
格式：FileContentSymbolList_0 = "1,{GUID};清單名,代號.TW,..."（Big5）；興櫃用 .TE；
個股依代號排序在前，ETF 其次（債券 ETF 代號 B 結尾排最後）。"""
import sys, json, struct

GUID = '3081B038-9739-44C8-8DBE-E128ED5C394A'
END, FREE, FATSECT, NOS = 0xFFFFFFFE, 0xFFFFFFFF, 0xFFFFFFFD, 0xFFFFFFFF

def symbols(html):
    s = open(html, encoding='utf-8').read()
    R, _ = json.JSONDecoder().raw_decode(s[s.find('const R=') + 8:])
    stk = sorted((r for r in R if r['m'] != 'ETF'), key=lambda r: r['c'])
    etf = sorted((r for r in R if r['m'] == 'ETF'), key=lambda r: (r['c'].endswith('B'), r['c']))
    return [r['c'] + ('.TE' if r['m'] == '興櫃' else '.TW') for r in stk + etf]

def direntry(name, typ, color, left, right, child, start, size):
    n = (name + '\0').encode('utf-16le') if name else b''
    return (n.ljust(64, b'\0') + struct.pack('<HBB3I', len(n), typ, color, left, right, child)
            + b'\0' * 16 + b'\0' * 4 + b'\0' * 16 + struct.pack('<IQ', start, size))

def cfb(streams):
    """streams: list of 3 (name, bytes)。小於 4096 位元組放 mini stream，其餘放一般磁區。"""
    mini, mfat, starts, big = b'', [], [], []
    nsec = 3  # 0 FAT, 1 directory, 2 MiniFAT
    for _, d in streams:
        if len(d) < 4096:
            k = max(1, -(-len(d) // 64)); s0 = len(mfat); starts.append(s0)
            mfat += [s0 + i + 1 for i in range(k - 1)] + [END]
            mini += d.ljust(k * 64, b'\0')
        else:
            starts.append(None); big.append(d)
    nms = -(-len(mini) // 512)
    fat = [FATSECT, END, END] + [3 + i + 1 for i in range(nms - 1)] + [END]
    nsec = 3 + nms
    body = mini.ljust(nms * 512, b'\0')
    bi = 0
    for i, (_, d) in enumerate(streams):
        if starts[i] is None:
            k = -(-len(d) // 512); starts[i] = nsec
            fat += [nsec + j + 1 for j in range(k - 1)] + [END]
            body += d.ljust(k * 512, b'\0'); nsec += k
    assert len(fat) <= 128 and len(mfat) <= 128 and len(streams) == 3
    order = sorted(range(3), key=lambda i: (len(streams[i][0]), streams[i][0].upper()))
    sid = {i: i + 1 for i in range(3)}
    ents = [direntry('Root Entry', 5, 1, NOS, NOS, sid[order[1]], 3 if nms else END, len(mini))]
    for i, (name, d) in enumerate(streams):
        l = r = NOS; col = 0
        if i == order[1]: l, r, col = sid[order[0]], sid[order[2]], 1
        ents.append(direntry(name, 2, col, l, r, NOS, starts[i], len(d)))
    hdr = (bytes.fromhex('d0cf11e0a1b11ae1') + b'\0' * 16 + struct.pack('<HHHHH', 0x3E, 3, 0xFFFE, 9, 6)
           + b'\0' * 6 + struct.pack('<9I', 0, 1, 1, 0, 4096, 2, 1, END, 0)
           + struct.pack('<109I', 0, *[FREE] * 108))
    tbl = lambda t: struct.pack('<128I', *(t + [FREE] * (128 - len(t))))
    return hdr + tbl(fat) + b''.join(ents) + tbl(mfat) + body

def write_dsl(out, syms, name, guid=GUID):
    body = ','.join(['1', f'{guid};{name}'] + syms).encode('big5')
    data = cfb([('_SSHeader_', b'\0' * 4 + b'Test'.ljust(32, b'\0')),
                ('FileHeadFileCount', struct.pack('<I', 1)),
                ('FileContentSymbolList_0', body)])
    open(out, 'wb').write(data)

if __name__ == '__main__':
    html, out = sys.argv[1], sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else '日週月站上季線'
    syms = symbols(html)
    write_dsl(out, syms, name)
    print(len(syms), 'symbols ->', out)
