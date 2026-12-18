# PV Circulator 設備報價

## 操作

1. 以 Microsoft 公司帳號登入。管理員從「詢價管理」的已簽 MOU 案件選取「查詢並連結 Odoo 報價」。
2. 在 Odoo Sales 建立報價時，可將完整的 `PV-…` 案件編號填入來源文件（origin）或客戶參考編號（client_order_ref）。網站只查詢已寄出（sent）的報價。沒有填入案件編號或同案有多份報價時，請在案件中輸入完整的 Odoo 報價編號，包含大小寫。
3. 核對客戶、品項和總額，按下連結按鈕。網站會再次向 Odoo 核對並將報價編號存入本地案件，沿用一案一個正式報價編號的規則。已登錄的編號無法直接覆寫。舊案件可直接依原先登錄的編號查詢。
4. 具報價查閱權限的同事從「報價管理」進入「PV Circulator 設備報價（Odoo）」。清單顯示最近 25 筆已登錄報價編號的案件，可用完整 MOU 編號或報價編號查詢其他案件。正式報價單與形式發票會分別列出，供預覽及下載。

## 資料範圍

- 即時查詢 Odoo。沒有背景匯入，也不會在 Odoo 建立、修改或寄出文件。轉為銷售訂單、取消或退回草稿後，原編號仍保留，這個頁面不再提供該份報價的即時資料。
- 同一報價編號對應多筆已寄出資料、Odoo 指向其他 PV 案件、客戶公司不符時，停止顯示。公司名稱會統一大小寫、全半形及空白後比對。Odoo 未填公司才改用聯絡信箱比對。
- 附件須掛在同一筆 sale.order，為可辨識的報價或形式發票 PDF，檔名須含完整報價編號，例如 `Quotation - S100.pdf` 或 `Pro-Forma - S100.pdf`。不重新產生或改寫 PDF。顯示各附件的建立時間，便於核對版本。網站僅核對檔名、所屬報價和檔案完整性，請以已寄出的原件為準。
- Vercel 回應大小考量，單一 PDF 上限 4,000,000 bytes。單筆超過 500 個明細或 100 份 PDF 時請回 Odoo 查閱。

## 部署與檢查

- 沿用網站的 Microsoft 工作階段、管理權限及 Neon 資料庫。只在伺服器部署環境設定 `ODOO_API_KEY`，不加 Bearer 或引號，不使用 NEXT_PUBLIC 前綴。Codex Cloud 的 HTTP 機密資料不會自動轉入 Vercel。建議使用專用的 Odoo 帳號，僅授予所需公司、客戶與設備報價的讀取權限。
- 主機固定為 tsgc.odoo.com，使用 Odoo 19 JSON-2 的 search_read，涵蓋 sale.order、sale.order.line、res.partner、ir.attachment。金鑰失效時請輪替伺服器端設定並重新部署。參考 [Odoo 官方 API 文件](https://www.odoo.com/documentation/19.0/developer/reference/external_api.html)。
- 離線測試使用 `node tests/equipment-odoo.cjs` 與 `node tests/inquiry-protection.cjs`。另執行 `npm run typecheck` 與 `npm run build`。上線前使用已獲授權的測試案件，確認管理員能連結、查閱者只能讀取已連結案件，並核對報價、稅額、附件類型與 PDF 預覽。
