#!/usr/bin/env python3
"""殖利率排行 → XQ 自選股清單檔（.dsl）。
用法：node dsl_rows.js ../../yield/index.html > syms.txt
      python3 dsl.py syms.txt 輸出.dsl [清單名稱]"""
import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ma60'))
from dsl import write_dsl

GUID = '6F3C2A91-4B7E-4D1A-9C55-2E8B7D40A1F3'  # 殖利率排行專用，和日週月清單分開

syms = [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip()]
write_dsl(sys.argv[2], syms, sys.argv[3] if len(sys.argv) > 3 else '殖利率排行', GUID)
print(len(syms), 'symbols ->', sys.argv[2])
