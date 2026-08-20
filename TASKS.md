# Tasks

## Task Status Flow

- 正常流程：`TODO → IN_PROGRESS → READY_FOR_REVIEW → REVIEW_PASS → DONE`
- Review FAIL：`READY_FOR_REVIEW → CHANGES_REQUESTED → IN_PROGRESS`
- 規則：
  - Review PASS 前不得將 Task 標 `DONE`。
  - 未經 PM／使用者批准，不得 merge/deploy。
  - Task 產出在 Review PASS 前原則上不得建立正式 baseline commit；例外必須在 Task 中明確記錄原因。

## OPS-001：建立 AI Project Control Center

- Owner：Codex
- Status：REVIEW_PASS
- Scope：只建立與驗證 5 個核心 Markdown 控制檔
- 指定檔案：
  - `AI_RULES.md`
  - `CURRENT_STATE.md`
  - `TASKS.md`
  - `ARCHITECTURE.md`
  - `DATA_DICTIONARY.md`
- 禁止：Dashboard code、Google API、部署、套件安裝
- Acceptance：
  - 5 個指定檔案存在
  - 無其他非 `.git` 檔案
  - Markdown 可讀
  - `git diff --no-index /dev/null <file>` 或其他唯讀方式可檢查內容
  - 完成後把 OPS-001 改為 `READY_FOR_REVIEW`

## OPS-002：Source of Truth & Data Source Inventory

- Status：PAUSED / NOT_COMPLETED
- 說明：此任務曾在 PM 規劃階段提出，用於完整盤點 Source of Truth 與所有資料來源；目前尚未完成完整資料盤點，後續正式接資料前必須重新啟動並完成 Review。

## OPS-003：Mock Dashboard Prototype

- Owner：Codex
- Status：REVIEW_PASS
- Change Level：L1
- Scope：以隔離 mock data 製作可直接在本機瀏覽器開啟的唯讀、responsive HTML/CSS/JS 儀表板原型，供老闆／廣告／行銷／總務檢視畫面與資訊架構。
- 指定檔案：
  - `index.html`
  - `assets/styles.css`
  - `assets/mock-data.js`
  - `assets/app.js`
- 包含：公司總覽、品牌頁、商品詳細頁、庫存中心；導覽、期間子按鈕、搜尋／篩選／排序與 SKU／規格 drill-down 的前端示意。
- 資料邊界：僅可使用 `assets/mock-data.js` 的虛構資料；所有狀態示意必須標示「原表既有判斷（Mock）」；未確認指標或來源須標示 Mock／TBD。
- 禁止：任何 Google Sheets、Meta、ROAS、調爆、結單、進銷存、Excel/NAS 或其他 Production Data Source 的連線、讀寫；不得安裝套件、使用框架、建立後端、部署、做 PWA、commit。
- Acceptance：
  - 四個核心頁可由左側導覽與頁面操作切換
  - 首頁對所有角色一致，且畫面僅唯讀
  - 公司總覽包含日期選擇、今日業績、廣告花費、整體 ROAS、訂單量（Mock/TBD）、品牌表現、既有判斷示意、趨勢與庫存概況
  - 品牌頁商品列表含指定廣告／ROAS／購物車率欄位與 Mock 判斷，且不直接展示完整庫存
  - 商品頁包含核心表現、既有判斷、趨勢、完整庫存、資料來源／更新狀態及 SKU／規格入口
  - 庫存中心含指定庫存欄位、搜尋、排序、篩選與 SKU／規格 drill-down
  - 以常見 Mac／Windows 瀏覽器可開啟的靜態檔案實作，並完成基本靜態檢查
- Handoff：Claude Review 與 Follow-up Review 均為 PASS；本原型僅使用 Mock Data／非正式資料，無 Production Data Source 連線；使用者已批准建立本機 commit。

## OPS-004：Public Prototype Preview

- Owner：Codex
- Status：REVIEW_PASS
- Change Level：L1
- Approved source commit：`c55f84c78393b4f235bdbc5affaad24d3444146e`
- Scope：只將通過 Review 的 OPS-003 Mock Dashboard Prototype 發布為免費公開測試網址，供老闆與同事進行 UI／需求驗收。
- 發布方案：GitHub public repository `richbear-ops-dashboard` + GitHub Pages（`main` branch、root）。
- 安全限制：只發布核准 commit 中的 Mock Prototype；不得加入 Production Data、secrets、API keys 或 credentials；不得連接 Google Sheets、Meta、NAS、Excel 或其他正式資料；不得增加後端、PWA、登入系統或修改 Dashboard UI。
- 前置驗證：`main`、working tree clean、OPS-003 `REVIEW_PASS`、Prototype 指定檔案與 Approved source commit 完全一致，均已確認；GitHub CLI 已登入 `richbearai01-bit`。
- Verification (2026-08-20)：GitHub Pages 讀回為 `built`、public、HTTPS enforced、`main` / root；公開首頁與 `assets/styles.css`、`assets/mock-data.js`、`assets/app.js` 均回應 HTTP 200。OPS-003 四個核准 artifact 相對於 Approved source commit 無差異。
- Review (2026-08-20)：使用者（本 Task 指定 Reviewer）已實際確認公開 Preview 可正常開啟；Codex 唯讀驗證 GitHub Pages = built、`index.html`／`assets/styles.css`／`assets/mock-data.js`／`assets/app.js` 均 HTTP 200。依 Task Status Flow 更新為 REVIEW_PASS。
- Next action：待使用者宣告收尾後方可標 DONE。

## OPS-005：Product 360 Data Blueprint & Change Impact Analysis

- Owner：Codex
- Status：REVIEW_PASS
- Change Level：L3 / L4（規劃與文件）
- Scope：根據 Feedback Batch #1 建立 `PRODUCT_360_BLUEPRINT.md`，定義 Product 360 的候選 canonical entities、field map、source adapter、time／identity model，以及 v0.2／OPS-002／Future 的 change impact。
- Required output：`PRODUCT_360_BLUEPRINT.md`、本檔與 `CURRENT_STATE.md` 的同步狀態。
- Data boundary：不得將未確認欄位、公式、Meta action mapping、來源、snapshot 結構或 Product ↔ Ad Material mapping 標成 CONFIRMED；必須保留 Source Candidate／TBD。
- Explicitly deferred：調爆人工備註、正式登入／身份／權限、任何 Production integration、素材歸因規則及 NAS Automation 實作。
- Prohibited：不得修改 `index.html` 或 `assets/`；不得連線 Google Sheets／Meta；不得讀寫 NAS／Excel 正式資料；不得新增排程、建立登入、修改 Production、部署或 commit。
- Acceptance：
  - Blueprint 包含 Product、Brand、Daily Product Performance、Intraday Snapshot、Inventory Snapshot、Product Responsibility、SKU / Variant、Ad Material Performance 的用途、唯一 ID 與時間粒度。
  - Field Map 完整列出已知 Product 360 及素材花費表候選欄位、來源候選、未確認狀態與 history requirement。
  - Time Model 明確區分 daily final、intraday snapshot、rolling 4／7／30 days 與 calendar month。
  - Feedback Batch #1 各項均有 L1–L4 與 Mock／OPS-002／Future disposition。
  - Open Questions 包含 Meta 購買率、四時段 snapshot、NAS／Excel、owner、ORIGINAL STATUS、購物車率與 Product ↔ Material mapping。
- Review (2026-08-20)：Claude Review PASS（BLOCKER 0／IMPORTANT 0），使用者批准 Review PASS。
- Review follow-up（Claude OPTIONAL-1）：素材花費表彙總列的「整體 CPA」「整體購物車成本」在正式 Source／Formula 確認前，不得因彙總列而升級可信狀態；提醒已同步記錄於 `DATA_DICTIONARY.md`。
- Handoff：Review PASS；commit 由使用者批准後執行。

## OPS-006：Dashboard v0.2 Mock Prototype

- Owner：Codex
- Status：REVIEW_PASS
- Change Level：L1 / L2（僅隔離 Mock UI）
- Scope：在既有純 HTML/CSS/JS 原型上，以隔離 Mock Fixture 擴充公司營運駕駛艙、品牌期間／趨勢／明細、商品搜尋與歷史／素材／快照視圖，以及我的負責商品 Mock view。
- Data boundary：所有資料、期間計算與結果均為 Mock。未確認口徑／來源／公式必須在 UI 標示 Mock、TBD 或待 OPS-002 確認；不得綁定 Sheet／Excel cell 或 range。
- Prohibited：Google Sheets、Meta、NAS／Excel 正式資料、外部 API、後端、登入、身份／權限、排程、Production write、套件／框架、部署、commit、push。
- Acceptance：
  - 今天／7 天／rolling 30 days／calendar month 會以實際 Mock 時序資料切換 KPI、趨勢與每日表格。
  - 商品與 owner 的 Mock 搜尋可導向商品詳細頁；我的負責商品僅為無登入的篩選示意。
  - 商品頁保留完整庫存、SKU drill-down、歷史營運資料、近 4 天素材表與 Snapshot 比較；所有候選／未確認值有清楚標示。
  - 素材表與其他寬表可橫向滑動；FB 購買率在 Mock 分母為 0/null 時顯示 N/A。
  - 不破壞公司總覽、品牌頁、商品詳細頁、庫存中心四個原有核心頁。
- Verification：瀏覽器讀回已確認期間切換會改變 Mock KPI／圖表／每日表，商品／owner 搜尋、Top 10、Snapshot、我的負責商品、桌面與行動版素材表橫向捲動均可用；console error = 0。靜態掃描未發現 fetch、XHR、WebSocket、Production URL 或 secrets。
- Follow-up #1：公司總覽補回 1／7／rolling 30／rolling 90 天的實際 Mock 期間更新，移除首頁原表狀態示意；新增每日廣告表現候選 Mock 視圖與安全資料品質顯示；Product Responsibility 改為多人對多人的隔離 Mock 關係，搜尋與我的負責商品可依任一 Mock 使用者／責任類型篩選。所有正式來源／公式仍待 OPS-002。
- Follow-up #2：公司期間會同步更新趨勢點／X 軸與品牌五欄比較；每日廣告表僅保留兩筆特定欄位的 Mock 異常示例；我的負責商品改為廣告／行銷人員直接入口。維持多人責任關係、Mock-only 與 READY_FOR_REVIEW。
- Review／驗收：Claude Review PASS；使用者 UI 驗收通過。Follow-up #1／#2 已完成；Follow-up #2 的桌面 Owner Layout Overflow CSS fix 經 Claude Re-review PASS。v0.2 尚未發布。
