# vn-property-fee 接手紀錄

## 專案定位與地區標記
- **產品名稱**：Thuế phí sang tên nhà đất / VN Property Transfer Fees（中文：越南買房登記與轉讓稅費）
- **Slug / Repo**：`vn-property-fee` / `peterkuo/vn-property-fee`（尚未建倉，待 GH 發布員統一處理）
- **地區分類**：**(A) 類硬地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`VN`**（公開清單 `webApps` 標記 `data-region="VN"`）。
- **語系政策**：Beta 期產品內文 UI 支援 `vi` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附越南地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-property-fee --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-property-fee
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成功能實作、全套驗收與本機 `main` 分支乾淨提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（不於開發對話各自呼叫 `gh repo create`）。
- **預計儲存庫 / 正式網址**：`https://github.com/peterkuo/vn-property-fee` / `https://peterkuo.github.io/vn-property-fee/`
- **Local 測試清單**：已透過 `catalog.mjs --add vn-property-fee "VN Property Transfer Fees"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 Circular 257/2016 8 級公證費、NĐ 10/2022 0.5% 與 5 億上限、TT 111/2013 2% PIT 與免稅、公告地價底價覆寫、`(A)` 類 `vi`+`en` 語系回退、18 語系 `directory-names.json`、`#moreApps`＋`#feedback` 雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs vn-property-fee --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs vn-property-fee`：PASS（5/5 gates，於 `concurrency-gate` 槽位保護下完成並釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`390x844` 與 `1280x800`、`vi`/`en`、100B 觸頂 5 億徽章、`?` 彈窗公告地價底價覆寫、Reset+Undo、`file://offline.html`）：ALL PASS（0 錯誤、0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：
  - **Nghị định 10/2022/NĐ-CP**：契稅（Lệ phí trước bạ）`0.5%`，單案上限 `500,000,000 VND`（於 1000 億越盾觸頂）。
  - **Thông tư 111/2013/TT-BTC**：賣方個人所得稅（Thuế TNCN）`2.0%` 轉讓總價（含唯一自住滿 183 天／直系親屬 `0%` 免稅選項）。
  - **Thông tư 257/2016/TT-BTC（Điều 4.2.a）**：法定公證費 8 級累進（`<50M` 5萬、`50–100M` 10萬、`100M–1B` 0.1%、`1–3B` 100萬+0.06%、`3–5B` 220萬+0.05%、`5–10B` 320萬+0.04%、`10–100B` 520萬+0.03%、`>100B` 3220萬+0.02% 且上限 `70,000,000 VND`）。
  - **Luật Đất đai 2024**：支援於「？」設定區輸入省級公告地價表（Bảng giá đất）最低課稅底價，自動取 `max(合約價, 公告底價)`。

## 已知限制與下一步
- 各省市零星規費（*phí thẩm định hồ sơ*）及公證處額外代書／影印報酬（*thù lao công chứng*）因地而異，未計入法定合計。
- 待 GH 發布員統一建倉、推送、啟用 Pages 並投遞 `directory-queue`；日後轉正（移除 `Beta`）前可補齊 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

- 2026-12-27 (v001): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 2026-12-28 · v001 Beta · VN 首發前修繕（待獨立複驗與 GH 發布員）

- 修正 priceBil 滑桿截斷與鍵盤步進。輸入 30、50、100，左右鍵一次應只移動 0.1 並回原值。
- 語言選單移至說明，修正手機安全區、欄寬與桌機配置。年度資料見 calc.js 的 LAW_META，依 UTC+7 判斷複查日期，到期顯示黃條並保留試算。
- verify 與 regression 共 21 項通過，嚴格 lint 0 錯誤 0 警告，smoke 8/8。Edge 桌機 1280×800、手機 390×844 模擬與操作截圖評審 2.1 得 93/100，零 P0／P1。R203 見下。
- R105、R110、R099、R053、R203 通過。點快選或輸入即算，價格與底價無效時禁止分享。P2 費率曲線端點留白。
- 保留原始 docs/REVIEW.md 作為早期設計紀錄。維持雙語 Beta、公開名稱 18 語，僅本機交付，待同一提交獨立通過後由 GH 發布員處理。
