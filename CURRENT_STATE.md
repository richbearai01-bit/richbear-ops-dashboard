# Current State

- Project：華麗熊營運決策儀表板
- Repository：`richbear-ops-dashboard`
- Stage：Dashboard v0.2 Mock Prototype Review PASS；尚未發布
- Current Step：OPS-006 — Dashboard v0.2 Mock Prototype（REVIEW_PASS）
- Production：尚未建立
- Application Code：靜態 HTML/CSS/JS Mock Prototype v0.2 已完成 Follow-up #1／#2 並通過 Claude Review PASS 與使用者 UI 驗收；含同步公司期間趨勢／品牌比較、多人直接人員入口與每日廣告表現候選 Mock，無正式資料連線、後端、登入或排程
- Current Branch：main
- Remote：`origin` = `https://github.com/richbearai01-bit/richbear-ops-dashboard.git`；本 Task 開始前 `main` 與 `origin/main` 同步於 `71a9ef54`
- Public Preview：GitHub Pages 目前仍是已驗收的 v0.1；v0.2 尚未發布。既有 v0.1 曾讀回 `built`、public、HTTPS enforced、`main` / root；2026-08-20 驗證首頁與 CSS／Mock Data／App JS 均為 HTTP 200，OPS-004 = REVIEW_PASS，尚未標 DONE。
- V1 Product：唯讀營運決策儀表板
- Confirmed Navigation Concept：公司總覽 → 品牌總覽 → 品牌頁 → 商品頁；庫存可再深入 SKU / 規格
- V1 Must Show：既有數據、既有 Sheet 判斷結果與建議、篩選、子按鈕、Drill-down、歷史趨勢
- V1 Must Not Do：直接開關 Meta 廣告、直接調 Meta 預算、直接叫貨、修改正式營運資料
- Known Roles：老闆/主管、廣告人員、行銷、總務；其他角色待盤點
- Known Data Sources：ROAS、調爆、自動化 ROAS/調爆、看廣告的秘密配方、結單(8)、進銷存、Meta、一頁式、Google Sheets、Excel/NAS
- Confirmed Inventory Source Candidate：每月進銷存中的簡單總表，包含總庫存、欠客、3天平均日銷量、路上貨量、製作天數、是否叫貨、庫存可賣天數、商品評級、叫貨量等
- Open Questions：購物車率正式公式仍需完整確認；FB 購買率原始欄位／attribution 尚未確認；報表老大 Meta snapshot 結構與保存方式待盤點；多人 Product Responsibility 的正式來源、identity 與有效期間待確認；ORIGINAL STATUS 定義待確認；NAS／Excel 每日廣告表與素材花費表的實際欄位、粒度、週口徑、Aquila_PLAN_x 定義及 Product mapping 待盤點；退貨/未下單正式來源尚未取得；其他公司表格與進銷存所有分頁仍需完整盤點
- Next Gate：OPS-005 Blueprint Review 已 PASS。OPS-002 Source of Truth／資料盤點完成後，才能對 L3/L4 項目做 Architecture Decision、正式資訊架構與 Dashboard 實作規格。僅隔離 Mock 的 L1/L2 UI（v0.2 Mock）可依 Blueprint §8 邊界另開 Task。
