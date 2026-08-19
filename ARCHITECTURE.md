# Architecture

目前只記錄已確認概念，不設計程式。

- Product：Responsive Web Dashboard，未來可升級 PWA
- V1：Read-only
- UI hierarchy：Company → Brand → Product → SKU/Variant（庫存需要時）
- Parallel Product Data：廣告/ROAS/判斷 + 庫存
- Data flow concept：Google Sheets / Excel / NAS / Meta / 一頁式 → Data Adapter → Unified Data Model → Dashboard
- Important boundary：Dashboard 不得直接綁定「某 Sheet 第幾欄」；未來透過 Adapter / Mapping 轉成統一欄位
- Future only：Looker Studio 作 BI 輔助；PostgreSQL / ERP 預留但 V1 不導入
