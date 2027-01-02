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

def cfb(streams):  # streams: list of (name, bytes), all < 4096 bytes -> mini stream
    mini, mfat, starts = b'', [], []
    for _, d in streams:
        k = max(1, -(-len(d) // 64)); s0 = len(mfat); starts.append(s0)
        mfat += [s0 + i + 1 for i in range(k - 1)] + [END]
        mini += d.ljust(k * 64, b'\0')
    nms = -(-len(mini) // 512)
    # sectors: 0 FAT, 1 directory, 2 MiniFAT, 3.. mini stream container
    fat = [FATSECT, END, END] + [3 + i + 1 for i in range(nms - 1)] + [END]
    assert len(fat) <= 128 and len(mfat) <= 128 and len(streams) == 3
    # tree under root: middle name is the child, shorter left, longer right (CFB compares length first)
    order = sorted(range(3), key=lambda i: (len(streams[i][0]), streams[i][0].upper()))
    sid = {i: i + 1 for i in range(3)}
    ents = [direntry('Root Entry', 5, 1, NOS, NOS, sid[order[1]], 3, len(mini))]
    for i, (name, d) in enumerate(streams):
        l = r = NOS
        if i == order[1]: l, r, col = sid[order[0]], sid[order[2]], 1
        else: col = 0
        ents.append(direntry(name, 2, col, l, r, NOS, starts[i], len(d)))
    hdr = (bytes.fromhex('d0cf11e0a1b11ae1') + b'\0' * 16 + struct.pack('<HHHHH', 0x3E, 3, 0xFFFE, 9, 6)
           + b'\0' * 6 + struct.pack('<9I', 0, 1, 1, 0, 4096, 2, 1, END, 0)
           + struct.pack('<109I', 0, *[FREE] * 108))
    sec = lambda b: b.ljust(512, b'\0')
    return (hdr + sec(struct.pack(f'<{128}I', *(fat + [FREE] * (128 - len(fat)))))
            + b''.join(ents) + b'\0' * 0  # 4 entries = 512 bytes
            + sec(struct.pack(f'<{128}I', *(mfat + [FREE] * (128 - len(mfat)))))
            + mini.ljust(nms * 512, b'\0'))

if __name__ == '__main__':
    html, out = sys.argv[1], sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else '日週月站上季線'
    syms = symbols(html)
    body = ','.join(['1', f'{GUID};{name}'] + syms).encode('big5')
    data = cfb([('_SSHeader_', b'\0' * 4 + b'Test'.ljust(32, b'\0')),
                ('FileHeadFileCount', struct.pack('<I', 1)),
                ('FileContentSymbolList_0', body)])
    open(out, 'wb').write(data)
    print(len(syms), 'symbols ->', out)
