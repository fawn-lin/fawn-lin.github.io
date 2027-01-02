# 雙成長選股 XQ 清單

`python3 tools/growth/make_dsl.py growth/index.html growth/`

讀 growth/index.html 的 `const RAW=` 與 `const META=`，依代號排序（上市、上櫃 `.TW`，興櫃 `.TE`），寫出兩份 XQ 自選股清單檔：

- `growth/growth.dsl`：清單「雙成長選股」，RAW 全部
- `growth/growth_an.dsl`：清單「雙成長站上季線及附近」，分類 A（站上）或 N（附近）

檔案格式沿用 tools/gainers/make_dsl.py 的 write_cfb。清單 ID 固定，不要改。只用 Python 標準函式庫。
