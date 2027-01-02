# 上漲股票 XQ 清單

`python3 tools/gainers/make_dsl.py gainers/index.html gainers/gainers.dsl`

讀 gainers/index.html 裡的 `const DATA = ` 那一行，把上市、上櫃（`.TW`）與興櫃（`.TE`）上漲股依代號排序，
寫成 XQ 自選股清單檔（OLE 複合文件，內文 cp950：`1,<清單ID>;上漲股票,代號.TW,...`）。清單 ID 固定，不要改。
只用 Python 標準函式庫。
