import struct

SECT = 512
MINI = 64
CUTOFF = 4096
FREE, ENDC, FATS = 0xFFFFFFFF, 0xFFFFFFFE, 0xFFFFFFFD
NOSTREAM = 0xFFFFFFFF


def _key(n):
    return (len(n), n.upper())


def write_cfb(path, streams):
    """streams: list of (name, bytes). Single-level storage (root only)."""
    names = [n for n, _ in streams]
    data = dict(streams)
    # ---- mini stream
    mini = bytearray()
    minifat = []
    start = {}
    big = []
    for n in names:
        d = data[n]
        if len(d) < CUTOFF:
            if len(d) == 0:
                start[n] = ENDC
                continue
            s = len(mini) // MINI
            cnt = (len(d) + MINI - 1) // MINI
            start[n] = s
            minifat += [s + i + 1 for i in range(cnt - 1)] + [ENDC]
            mini += d + b'\0' * (cnt * MINI - len(d))
        else:
            big.append(n)
    sectors = []  # list of bytes(512)
    fat = []

    def alloc(buf):
        if not buf:
            return ENDC
        cnt = (len(buf) + SECT - 1) // SECT
        s = len(sectors)
        buf = bytes(buf) + b'\0' * (cnt * SECT - len(buf))
        for i in range(cnt):
            sectors.append(buf[i * SECT:(i + 1) * SECT])
            fat.append(s + i + 1 if i < cnt - 1 else ENDC)
        return s

    ndir = 1 + len(names)
    dir_sectors = (ndir * 128 + SECT - 1) // SECT
    dir_start = len(sectors)
    for i in range(dir_sectors):
        sectors.append(None)
        fat.append(dir_start + i + 1 if i < dir_sectors - 1 else ENDC)
    mini_start = alloc(mini)
    mf = b''.join(struct.pack('<I', x) for x in minifat)
    minifat_start = alloc(mf) if mf else ENDC
    minifat_cnt = (len(mf) + SECT - 1) // SECT
    for n in big:
        start[n] = alloc(data[n])
    # FAT sectors
    nfat = 1
    while True:
        total = len(sectors) + nfat
        if (total + 127) // 128 <= nfat:
            break
        nfat += 1
    fat_start = len(sectors)
    for i in range(nfat):
        sectors.append(None)
        fat.append(FATS)
    fat += [FREE] * (nfat * 128 - len(fat))
    fatbytes = b''.join(struct.pack('<I', x) for x in fat)
    for i in range(nfat):
        sectors[fat_start + i] = fatbytes[i * SECT:(i + 1) * SECT]
    # ---- directory tree (balanced BST, all black)
    order = sorted(names, key=_key)
    idx = {n: i + 1 for i, n in enumerate(names)}
    left, right = {}, {}

    def build(lst):
        if not lst:
            return NOSTREAM
        m = len(lst) // 2
        n = lst[m]
        left[n] = build(lst[:m])
        right[n] = build(lst[m + 1:])
        return idx[n]

    rootchild = build(order)

    def entry(name, typ, l, r, child, st, size):
        nm = name.encode('utf-16-le') + b'\0\0'
        e = nm + b'\0' * (64 - len(nm))
        e += struct.pack('<HBB', len(nm), typ, 1)
        e += struct.pack('<III', l, r, child)
        e += b'\0' * 16 + b'\0' * 4 + b'\0' * 16
        e += struct.pack('<I', st)
        e += struct.pack('<Q', size)
        assert len(e) == 128
        return e

    d = entry('Root Entry', 5, NOSTREAM, NOSTREAM, rootchild,
              mini_start if mini else ENDC, len(mini))
    for n in names:
        d += entry(n, 2, left[n], right[n], NOSTREAM, start[n], len(data[n]))
    d += (b'\0' * 64 + struct.pack('<HBB', 0, 0, 0) +
          struct.pack('<III', NOSTREAM, NOSTREAM, NOSTREAM) + b'\0' * 52) * (dir_sectors * 4 - ndir)
    for i in range(dir_sectors):
        sectors[dir_start + i] = d[i * SECT:(i + 1) * SECT]
    # ---- header
    h = bytes.fromhex('D0CF11E0A1B11AE1') + b'\0' * 16
    h += struct.pack('<HHHHH', 0x3E, 3, 0xFFFE, 9, 6)
    h += b'\0' * 6
    h += struct.pack('<IIIIIIIII', 0, nfat, dir_start, 0, CUTOFF,
                     minifat_start, minifat_cnt, ENDC, 0)
    difat = [fat_start + i for i in range(nfat)] + [FREE] * (109 - nfat)
    h += b''.join(struct.pack('<I', x) for x in difat)
    assert len(h) == 512
    with open(path, 'wb') as f:
        f.write(h)
        for s in sectors:
            f.write(s)


# ---------------------------------------------------------------------------
# 台股上漲股票 → XQ 自選股清單（.dsl）
LIST_ID = '5BCD92FA-5A6B-4AB4-8B3D-8011B7325559'   # 固定，不要改（XQ 以此辨識同一份清單）
LIST_NAME = '上漲股票'


def main():
    import json, re, sys
    if len(sys.argv) != 3:
        sys.exit('用法: python3 tools/gainers/make_dsl.py gainers/index.html 輸出.dsl')
    html = open(sys.argv[1], encoding='utf-8').read()
    line = next(l for l in html.split('\n') if l.lstrip().startswith('const DATA = '))
    data = json.loads(line.split('const DATA = ', 1)[1].strip().rstrip(';'))
    syms = {}
    for mk, suf in (('twse', '.TW'), ('tpex', '.TW'), ('emg', '.TE')):
        for r in data[mk]:
            if re.fullmatch(r'[1-9]\d{3}', str(r[0])):
                syms[str(r[0])] = str(r[0]) + suf
    order = [syms[c] for c in sorted(syms)]
    txt = '1,%s;%s,%s' % (LIST_ID, LIST_NAME, ','.join(order))
    streams = [('_SSHeader_', b'\0\0\0\0Test' + b'\0' * 28),
               ('FileHeadFileCount', b'\x01\0\0\0'),
               ('FileContentSymbolList_0', txt.encode('cp950'))]
    write_cfb(sys.argv[2], streams)
    print(json.dumps({'date': data['meta']['date'], 'total': len(order),
                      'TW': sum(s.endswith('.TW') for s in order),
                      'TE': sum(s.endswith('.TE') for s in order)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
