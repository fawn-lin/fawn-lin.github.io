# 台股殖利率排行：更新工具

網頁：yield/index.html（版面與程式，平常不動）＋ yield/data.js（每日資料）。
Claude 頁面：https://claude.ai/artifact/2c3VBXRNJLuNQfWJTZq3bS（同樣兩個檔案）。

資料抓取在使用者電腦上 Claude 桌面版的內建瀏覽器執行（工作區 shell 連不到證交所等網站）：
1. mopsov 分頁執行 b_mops.js（股利、季報、資產負債表、現金流量表、月營收、產業別），完成後用 b_mops_out.js 依序輸出 codes、fin1、fin2、div、rev1、rev2、ind、bc1、bc2。
2. twse 分頁執行 b_twse.js，完成後 b_twse_out.js → tw.txt。
3. tpex 分頁執行 b_tpex.js（__CODES__ 填 codes 輸出），股價完成後 b_tpex_out.js → tp.txt，興櫃完成後 b_em_out.js → emma.json。
4. 長輸出會被存成工具結果檔，用 `python3 ld.py 結果檔 輸出檔` 解出；fin、rev、bc 各自兩段合併（第二段去掉第一行標題），bc 存成 bc.txt（沒有 bc.txt 時 calc.py 照跑，負債比與現金流留空），去掉 # 開頭的填充行；ind 輸出去掉開頭 IND 與 # 填充後存成 ind.json；emma 只取第一行存成 emma.json。
5. `python3 calc.py 股價日 股利期間 營收月 營收說明 更新時間` → data.js（含 window.META）。
公司官網連結在 yield/sites.js（window.SITES，代號→網址），不用每天更新；有新掛牌公司時，在 mopsov 分頁用 ajax_t51sb01（TYPEK=sii/otc/rotc）重抓「公司網址」欄。
6. 版面有改時才需要 `python3 build.py`（由 head.html、body.html、app.js 組出 index.html，在 tools/yield 執行後複製到 yield/）。

## XQ 自選股清單（.dsl）
data.js 更新並複製到 yield/data.js 後，在 repo 根目錄：
```
node tools/yield/dsl_rows.js yield/index.html > syms.txt
python3 tools/yield/dsl.py syms.txt yield/yield.dsl
```
清單名稱「殖利率排行」：個股（上市、上櫃 .TW，興櫃 .TE，排除分割配股／面額變更）依合計殖利率由高到低，後接 ETF（同樣排序）。清單 ID 固定，匯入 XQ 會更新同一張清單。格式與寫檔程式共用 tools/ma60/dsl.py。
