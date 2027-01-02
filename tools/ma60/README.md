# 日週月六十均線選股：更新工具

頁面：`ma60/index.html`（GitHub Pages https://fawn-lin.github.io/ma60/），Claude 頁面 slug `730efa42-5f46-4f91-bb4e-c219341b4083`。

選股條件：收盤價同時高於各自 60 根 K 棒的均線（日線 60 日、週線 60 週、月線 60 月）。上市、上櫃、興櫃與 ETF；需滿 60 個月歷史。

## 流程（全部在使用者電腦上 Claude 桌面版的內建瀏覽器執行）

| 步驟 | 分頁 | 檔案 | 佔位字串 | 完成條件／輸出 |
|---|---|---|---|---|
| 1 | https://www.twse.com.tw/zh/index.html | `b_px.js` | `__END__`＝今天 YYYYMMDD | 回傳 `started`；等 `window.P.twdone && window.P.tpdone`（約 8–10 分鐘，`P.ntw`、`P.ntp` 為已抓日數） |
| 2 | https://mopsov.twse.com.tw/mops/web/t163sb04 | `b_fin.js` | `__END__` | 回傳 `started`；等 `window.FINDONE`（約 2–3 分鐘，`FINLOG` 可看進度） |
| 3 | twse 分頁 | `b_px_out.js` | — | JSON → 存 `px.json`；`rows` 中不以 `00` 開頭的代號為個股 |
| 4 | mopsov 分頁 | `b_fin_out.js` | `__CODES__`＝個股代號（逗號分隔） | JSON → 存 `fin.json` |
| 5 | https://openapi.twse.com.tw/ 與 https://www.tpex.org.tw/openapi/ | `b_web.js` | `__CODES__` | 兩段 JSON 合併 → 存 `web.json` |
| 6 | shell | `python3 build.py px.json fin.json web.json ../../ma60/index.html` | — | 產生頁面並印出摘要 JSON |

- 證交所請求間隔約 2.3 秒、櫃買約 0.9 秒、公開資訊觀測站約 3.5 秒；腳本內已處理。
- 股價未還原權息；ETF 的股票分割（價格整數倍變動）自動還原。
- 版面在 `head.html`、`body.html`；`build.py` 只替換 `__XXX__` 佔位字串。改版面時改這兩個檔。

## XQ 自選股清單

`python3 tools/ma60/make_dsl.py ma60/index.html ma60/ma60.dsl`：讀頁面的 `const R=`，寫出清單「日週月站上季線」（個股依代號、上市櫃 `.TW`、興櫃 `.TE`，後接 ETF），印出 `{date, total, 上市, 上櫃, 興櫃, ETF}`。格式沿用 tools/gainers/make_dsl.py 的 write_cfb，清單 ID 固定不要改。
