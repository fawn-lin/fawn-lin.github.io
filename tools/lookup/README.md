# 概念股總查詢 /lookup/ 重新合併

一次跑完（含檢查、更新日期與檔數）：在 repo 根目錄執行 `python3 tools/lookup/update.py`，需要 Python 與 playwright。
離開碼 0 有更新、3 沒有變動、1 檢查沒過（不要上傳）。

分步執行：

    python3 tools/lookup/dump.py    # 開啟各概念股網頁，讀出表格
    python3 tools/lookup/robot.py   # 機器人頁的海外股與 ETF
    python3 tools/lookup/build.py   # 檢查：略過的列、市場別與名稱不一致
    python3 tools/lookup/out.py     # 產生 lookup/stocks.json

新增概念股網頁時，要加進 dump.py 的 P、build.py 的 C，以及 lookup/index.html 的 C（順序與 build.py 相同）。
