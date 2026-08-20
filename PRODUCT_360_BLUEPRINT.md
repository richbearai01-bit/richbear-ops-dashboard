# Product 360 Data Blueprint & Change Impact Analysis

- Task：OPS-005
- Status：REVIEW_PASS（Claude Review PASS，使用者批准，2026-08-20）
- Date：2026-08-20
- Scope：Dashboard v0.2 的資料藍圖與需求影響分析；本文件不是正式資料接入、資料庫設計或 Production 實作授權。
- Evidence boundary：下列 `CONFIRMED` 僅代表本文件明確列出的既有專案／使用者需求事實；資料欄位、公式、來源、Meta action mapping 與資料粒度若未經 OPS-002 實測盤點，一律不是已確認的正式資料契約。

## 1. Decision Summary

Product 360 應以 `product_id` 為跨來源的 canonical join key，並讓各來源 Adapter 輸出同一份 canonical data model。Dashboard 只讀取 canonical contract，不能知道資料來自人工輸入、Google Sheets、Meta RAW、NAS Excel 或未來 NAS Automation，更不能直接依賴 Excel／Sheet 儲存格位置。

目前最重要的 gate 是 OPS-002：確認可保存歷史的 Meta RAW／「報表老大」層、四時段 snapshot 的實際結構與保留方式、產品到廣告素材的 mapping，以及 NAS／Excel 的實際欄位。未確認前，v0.2 只能使用清楚標示的 mock／fixture，不可將候選公式或來源當作 Production truth。

## 2. Canonical Entities

| Entity | 用途 | 建議唯一 ID | 時間粒度 | 關係與限制 |
| --- | --- | --- | --- | --- |
| Product | 商品主檔、搜尋、Product 360 的匯總根節點。 | `product_id`（不可用顯示名稱） | slowly changing master data；變更以 `effective_from`／`effective_to` 記錄（候選） | 屬於一個 `brand_id`（待確認）；可有多個 alias、SKU／Variant、責任歸屬、表現與庫存快照。 |
| Brand | 品牌主檔與品牌層匯總。 | `brand_id` | slowly changing master data | 一對多 Product；品牌名稱不是唯一識別。 |
| Daily Product Performance | 商品日結後的廣告／營運表現，用於每日明細、日線與期間加總。 | `daily_product_performance_id`；可由 `product_id + business_date + metric_scope + source_version` 組成 | 每商品、每曆日、每 metric scope | 必須標出業績、花費、購買等各自來源與 attribution／時區（待確認）；不能以 intraday 覆蓋日結。 |
| Intraday Snapshot | 同一天不同抓取時點的可比較表現，支援前一天／上午／下午比較。 | `intraday_snapshot_id`；或 `product_id + observed_at + source_snapshot_id + metric_scope` | 每商品、每 snapshot time | `observed_at`、來源快照識別、資料截至時間與抽取時間須分開保存；保留與覆蓋規則待 OPS-002 確認。 |
| Inventory Snapshot | 商品／SKU 庫存與既有叫貨判斷的歷史快照。 | `inventory_snapshot_id`；或 `inventory_subject_id + observed_at + source_snapshot_id` | 每商品或 SKU／Variant、每可用快照 | 可同時提供商品完整庫存區與獨立庫存中心；人工／自動化輸入都經 Adapter。 |
| Product Responsibility | 商品、人員與角色的有效期間關係，供「我的負責商品」篩選。 | `product_responsibility_id`；或 `product_id + user_id + responsibility_role + effective_from` | slowly changing relationship | `responsibility_role` 候選值 `ad_owner`／`marketing_owner`；正式 user、權限與來源均待確認。 |
| SKU / Variant | 商品的 SKU、規格與可庫存管理單位。 | `variant_id`；外部 SKU 作為 alias／external key，不假設跨系統唯一 | slowly changing master data；庫存依快照 | 多對一 Product；同一顯示規格名稱不保證唯一。 |
| Ad Material Performance | 商品詳細頁「近 4 天素材表現」及素材 Top 表的候選事實表。 | `ad_material_performance_id`；候選 composite key 為 `product_id + business_date/period + platform + material_level + external_material_key + source_snapshot_id` | 每 Product × 日或選定期間 × 實際素材粒度 | 暫不用 `creative_id` 命名：現有「素材名稱」可能是組合素材。實際粒度為 Campaign／Ad Set／Ad／Creative 或其組合，以及 Product mapping，均待 OPS-002 確認。 |

### Entity Contract Guardrails

- 所有事實表都應保留 `source_system`、`source_record_id`（若有）、`ingested_at`、`source_version`／`source_snapshot_id` 與 `data_quality_status`（候選）。這些是可追溯欄位，不代表已存在於任何來源。
- `date` 是營運日／business date；`observed_at` 是 snapshot 觀測時刻；`ingested_at` 是 Adapter 取得資料的時刻。三者不得互相取代。
- 未能可靠對應 `product_id` 的廣告或素材資料，應保留為未對應／待處理資料，不能依名稱近似度自動歸屬商品。

## 3. Product 360 Field Map

狀態定義：`CONFIRMED` = 已有正式來源、定義與映射證據；`HIGH-CONFIDENCE-CANDIDATE` = 已由需求或現有顯示資訊明確指出，但正式來源／公式／mapping 尚未完成驗證；`UNCONFIRMED` = 尚待確認。此 Task 沒有將任何候選欄位升級為 `CONFIRMED`。

| Display name | Canonical field | Entity | Business definition | Aggregation rule | Current source candidate | Future source candidate | Status | History required |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 商品 | `product_name` | Product | 供顯示與搜尋的商品名稱。 | 不可作跨來源 join 或加總。 | 人工商品主檔／既有表格（待盤點） | Product master Adapter | UNCONFIRMED | NO |
| 商品別名 | `product_alias` | Product | 不同來源的商品名稱、簡稱或舊名。 | 多值；解析到 `product_id` 後再彙總。 | 手動維護候選 | Product alias master | UNCONFIRMED | YES |
| 品牌 | `brand_name` | Brand | 供顯示與篩選的品牌名稱。 | 不可作唯一 key。 | 商品／品牌表（待盤點） | Brand master Adapter | UNCONFIRMED | NO |
| 廣告負責人 | `ad_owner_user_id` | Product Responsibility | 商品的廣告責任人。 | 在有效日期內依 Product relationship 篩選；多責任人規則待定。 | TBD | 身份／責任主檔 Adapter | UNCONFIRMED | YES |
| 行銷負責人 | `marketing_owner_user_id` | Product Responsibility | 商品的行銷責任人。 | 同上。 | TBD | 身份／責任主檔 Adapter | UNCONFIRMED | YES |
| 日期 | `business_date` | Daily Product Performance | 用於日結表現的營運日。 | 依固定時區分組；時區待確認。 | Meta RAW／營運來源候選 | Canonical calendar + source adapters | UNCONFIRMED | YES |
| 業績／購買金額 | `revenue`／`purchase_value` | Daily Product Performance | 商品於期間內的業績或購買金額；兩者是否同義待確認。 | 可加總；不可用平均 ROAS 代替重算。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter／營運業績 Adapter | UNCONFIRMED | YES |
| 廣告花費 | `spend` | Daily Product Performance | 商品可歸屬的廣告花費。 | 加總。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter | UNCONFIRMED | YES |
| 購買數 | `purchases` | Daily Product Performance | 購買事件數；實際 Meta action type／attribution 待確認。 | 加總。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter | UNCONFIRMED | YES |
| Landing Page Views | `landing_page_views` | Daily Product Performance | 期間 landing page views。 | 加總。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter | UNCONFIRMED | YES |
| FB 購買率／成效轉換率 | `fb_purchase_rate` | Daily Product Performance | 高可信候選：期間 `sum(purchases) / sum(landing_page_views)`。 | 分子、分母先跨期間加總再除；分母為 0 或 null 時回傳 `null`／顯示 N/A，絕不可硬算 0%。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| ROAS | `roas` | Daily Product Performance | 廣告回收效率；正式收入口徑待確認。 | 候選為 `sum(revenue or purchase_value) / sum(spend)`；分母為 0／null 時 N/A/null，不平均日 ROAS。 | 報表老大 Meta RAW／歷史保存層候選 | 受驗證的 Meta RAW Adapter | UNCONFIRMED | YES |
| 購物車率 | `cart_rate` | Daily Product Performance | 既有 UI／資料字典的候選指標。 | TBD，不自行補公式。 | 結單(8) 候選 | 待確認 Adapter | UNCONFIRMED | YES |
| ORIGINAL STATUS | `original_status` | Daily Product Performance／Ad Material Performance | 原始來源中確實存在的狀態／判斷值。 | 不自行建立、不由 Dashboard 推導；保留來源值與來源定義。 | 看廣告的秘密配方／其他原始表（待確認） | 受驗證的 status Adapter | UNCONFIRMED | YES |
| 日結最後更新 | `finalized_at` | Daily Product Performance | 該日被來源判定為 final 的時間。 | 最新已確認 final record；不可由 UI 猜測。 | TBD | Source Adapter metadata | UNCONFIRMED | YES |
| Snapshot 觀測時間 | `observed_at` | Intraday Snapshot | 同日報表可比較的觀測時間。 | 按實際時點排序、不可加總。 | 報表老大四時段候選 | Meta RAW historical snapshot Adapter | UNCONFIRMED | YES |
| Snapshot 資料截至 | `data_as_of` | Intraday Snapshot | 該 snapshot 包含資料的截止時點。 | 顯示與比較用途、不可加總。 | TBD | Meta RAW historical snapshot Adapter | UNCONFIRMED | YES |
| 總庫存 | `total_inventory` | Inventory Snapshot | 既有庫存總量。 | 以同一個 snapshot 的數值顯示；跨 SKU 匯總規則待確認。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 欠客 | `backorder_qty` | Inventory Snapshot | 未滿足客戶數量。 | 同一 snapshot 顯示；跨層級規則待確認。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 3 天平均日銷量 | `avg_daily_sales_3d` | Inventory Snapshot | 原表既有庫存決策欄位。 | 不自行重算。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 路上貨量 | `in_transit_qty` | Inventory Snapshot | 在途貨量。 | 同一 snapshot 顯示。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 製作天數 | `production_days` | Inventory Snapshot | 補貨／製作所需天數。 | 同一 snapshot 顯示。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 庫存可賣天數 | `inventory_sellable_days` | Inventory Snapshot | 原表既有可售天數。 | 不自行補公式。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 是否叫貨 | `reorder_flag` | Inventory Snapshot | 原表既有叫貨判斷。 | 保留來源值，不由 Dashboard 推導。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 叫貨量 | `reorder_qty` | Inventory Snapshot | 原表既有建議／需求量。 | 保留來源值。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 商品評級 | `product_grade` | Inventory Snapshot | 原表既有商品評級。 | 保留來源值。 | 進銷存簡單總表候選 | NAS Excel／NAS Automation Adapter | UNCONFIRMED | YES |
| 素材層級 | `material_level` | Ad Material Performance | 一筆素材表資料實際代表的層級，例如 Campaign／Ad Set／Ad／Creative／組合素材。 | 用於分組與防止跨層級誤加總；不是可先假定的固定枚舉。 | TBD | 受驗證的 Meta material Adapter | UNCONFIRMED | YES |
| 素材外部識別 | `external_material_key` | Ad Material Performance | 來源提供的 Campaign／Ad Set／Ad／Creative 識別，或已確認的組合素材 stable key。 | 與 `material_level`、platform、時間及來源 snapshot 共同去重；不以名稱去重。 | TBD | 受驗證的 Meta material Adapter | UNCONFIRMED | YES |
| 素材日期／期間 | `business_date`／`period_start`／`period_end` | Ad Material Performance | 素材指標所屬日或查詢期間。 | 日資料可依日期加總；期間資料只有在不重疊且有明確範圍時才可加總。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | UNCONFIRMED | YES |
| 素材對應商品 | `product_id` | Ad Material Performance | 此素材表列所能可靠歸屬的 Product 360 商品。 | 僅用已確認 mapping；未對應與多對多不可自動分攤或猜測。 | TBD | Product ↔ material mapping Adapter | UNCONFIRMED | YES |
| 素材名稱 | `material_display_name` | Ad Material Performance | 使用者提供的素材花費表顯示名稱；可能代表組合素材，未必是單一 Meta `creative_id`。 | 顯示用途；不可作唯一 key 或自動 Product mapping。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 素材花費 | `spend` | Ad Material Performance | 素材表顯示的花費。 | 加總。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 花費佔比 | `spend_share` | Ad Material Performance | 單列花費占同一明確範圍總素材花費之比例。 | 候選為 `row spend / sum(spend)`，範圍與分母為 0 的規則待確認。 | 素材花費表候選 | Derived from verified material facts | UNCONFIRMED | YES |
| 素材 ROAS | `roas` | Ad Material Performance | 素材層回收效率。 | 候選為 `sum(purchase_value) / sum(spend)`；正式收入欄位與歸因待確認。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| CPA | `cpa` | Ad Material Performance | 素材表的每次購買成本候選。 | 候選為 `sum(spend) / sum(purchases)`；分母規則待確認。 | 素材花費表候選 | Derived from verified material facts | UNCONFIRMED | YES |
| CPC_All | `cpc_all` | Ad Material Performance | 素材表的全部點擊成本。 | 正式 click 定義與公式待確認。 | 素材花費表候選 | Meta material Adapter／derived facts | UNCONFIRMED | YES |
| CPM | `cpm` | Ad Material Performance | 素材表的千次曝光成本。 | 正式 impression 定義與公式待確認。 | 素材花費表候選 | Meta material Adapter／derived facts | UNCONFIRMED | YES |
| CTR（全部點擊） | `ctr_all_clicks` | Ad Material Performance | 素材表的全部點擊率。 | 正式 click／impression 定義與公式待確認。 | 素材花費表候選 | Meta material Adapter／derived facts | UNCONFIRMED | YES |
| 素材購買數 | `purchases` | Ad Material Performance | 素材表顯示的購買數。 | 加總。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 素材購買金額 | `purchase_value` | Ad Material Performance | 素材表顯示的購買金額。 | 加總。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 購物車數 | `add_to_cart_count` | Ad Material Performance | 素材表顯示的購物車數。 | 加總；實際 action type 待確認。 | 素材花費表／Meta RAW 候選 | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 購物車成本 | `cost_per_add_to_cart` | Ad Material Performance | 素材表顯示的購物車成本。 | 候選為 `sum(spend) / sum(add_to_cart_count)`；分母規則待確認。 | 素材花費表候選 | Derived from verified material facts | UNCONFIRMED | YES |
| FB 購買率 | `fb_purchase_rate` | Ad Material Performance | 素材層購買率候選。 | 候選為 `sum(purchases) / sum(landing_page_views)`；分母 0/null 為 N/A/null。 | Meta RAW candidate | 受驗證的 Meta material Adapter | HIGH-CONFIDENCE-CANDIDATE | YES |
| 素材 ORIGINAL STATUS | `original_status` | Ad Material Performance | 若素材來源確有的原始狀態。 | 不自創、不推導。 | TBD | Verified source adapter | UNCONFIRMED | YES |
| 素材數 | `material_count` | Ad Material Performance | 上方彙總所示素材數。 | 不可先假設為 distinct name、ad 或 creative；以 OPS-002 確認的 material key 去重。 | 素材花費表候選 | Derived from verified material facts | UNCONFIRMED | YES |
| 總素材花費／總購買數／整體 ROAS／整體 CPA／總購物車數／整體購物車成本 | `total_spend`／`total_purchases`／`roas`／`cpa`／`total_add_to_cart_count`／`cost_per_add_to_cart` | Ad Material Performance | 素材花費表上方彙總指標。 | 計數／金額加總；比率由相同範圍加總分子分母後計算，不平均列值。 | 素材花費表／Meta RAW 候選 | Derived from verified material facts | HIGH-CONFIDENCE-CANDIDATE | YES |

## 4. Source Adapter Design

### 4.1 Boundary

```text
Manual input ─┐
Google Sheets ├─> source-specific Adapter ─> Canonical validation + mapping ─> Canonical Data Model ─> Dashboard read model
Meta RAW ────┤
NAS Excel ───┤
NAS Automation┘
```

Adapter 是唯一可知道來源欄名、Sheet／Excel 位置、檔案結構、Meta action type、外部 ID 與更新時間的層。Dashboard 僅可使用 canonical field、`product_id`、期間、資料品質與來源 metadata，不可引用 A 欄、工作表名稱或 NAS 檔案路徑。

### 4.2 Adapter Responsibilities

| Adapter | Input boundary | Required canonical output／行為 | Explicit non-goal in OPS-005 |
| --- | --- | --- | --- |
| Manual Input Adapter | 有人工維護的受控輸入副本／fixture（實際位置待確認） | 欄位 validation、alias → `product_id` mapping、來源版本與人工更新時間。 | 不讀寫任何正式人工表。 |
| Google Sheets Adapter | 已確認且唯讀的 Sheet 範圍（未來） | 將結構化欄位轉為 canonical record；記錄表、範圍、讀取時間與版本。 | 不綁 Dashboard 到 cell；不在本 Task 連線。 |
| Meta RAW Historical Adapter | 報表老大 Meta RAW／歷史保存層（候選） | 原封保存外部識別與 action mapping，輸出日結與 intraday snapshot，保留 attribution／timezone／snapshot metadata。 | 不連 Meta、不假設四時段、不中途改成可能覆蓋的活表。 |
| NAS Excel Adapter | NAS 的唯讀副本／隔離測試檔（未來） | 解析盤點後欄位、對應 product／variant，輸出 Inventory Snapshot 或 Daily Product Performance。 | 不讀寫 NAS 正式資料、不直接依 cell 作 UI 契約。 |
| NAS Automation Adapter | 未來自動化輸出（尚未完成） | 與 NAS Excel Adapter 輸出完全相同的 canonical contract；以 source version、run ID 與品質旗標區分。 | 不建立自動化、不改排程。 |

### 4.3 Adapter Validation and History Rules

- Adapter 輸出前必須驗證唯一 key、資料型別、日期／時區、必填欄位與可追溯 metadata。資料不足時應輸出 null／quality flag 或拒收該筆，不填補數字。
- 每一筆可回溯到來源 record／snapshot；來源可覆蓋時，Dashboard historical source 必須改讀 append-only／版本化保存層。
- 人工輸入切換成 NAS Automation 時，只替換／新增 Adapter，保留相同 canonical entity、field 與 Product 360 UI contract；任何 schema 破壞須另做 impact analysis。

## 5. Time Model

| Time concept | Definition | Data basis | UI／calculation rule |
| --- | --- | --- | --- |
| Daily final | 某 business date 已由權威來源完成且標記 final 的日結資料。 | Daily Product Performance。 | 日趨勢與歷史日明細預設使用；不可由未確認 snapshot 假稱 final。 |
| Intraday snapshot | 同一 business date 的特定觀測時點資料。 | Intraday Snapshot。 | 支援「前一天、當日上午、下午」比較；必顯示 `observed_at`／`data_as_of`，不得覆蓋 daily final。 |
| Rolling 4 days | 以選定 end date（通常今天）向前連續四個曆日的窗口。 | 四日 Daily final；若含當日，需清楚標示其是 intraday 或未 final。 | 金額與事件先加總；比率以加總分子／分母重算。不是 calendar month。 |
| 7 days | 以選定 end date 向前連續七個曆日的窗口。 | 同上。 | 必須清楚顯示起訖日期與是否含非 final 當日。 |
| 30 days | 以選定 end date 向前連續三十個曆日的窗口。 | 同上。 | 明確稱為 rolling 30 days，絕不可等同本月。 |
| Calendar month | 選定時區中，該月份第一日 00:00 至最後日／目前資料時點的 calendar period。 | Daily final／明確標示的當月 intraday。 | 本月與 rolling 30 days 各自有獨立 period key、起訖日期及計算結果。 |

「近 4 天總業績、總花費及相關期間表現」在資料確認後，應以 rolling 4 days 契約實作；期間內 ROAS、FB 購買率、CPA 等比率均不得平均每日／逐列百分比。

## 6. Identity Model

| Concept | Canonical rule | Current state／open boundary |
| --- | --- | --- |
| `product_id` | 穩定、不可變、非顯示名稱的商品主鍵；所有跨表 mapping 的最終目標。 | 正式產生規則與來源未確認。 |
| Product aliases | 一個 Product 可有多個來源別名，包含歷史名稱與外部 key；每個 alias 需 source context、有效期間與 mapping status。 | 禁止 fuzzy／近似字串自動回填；人工確認流程待定。 |
| `user_id` | 穩定人員識別；顯示姓名、帳號與角色是屬性，不是 key。 | 正式登入／身份系統不在 OPS-005 實作。 |
| `ad_owner` | `Product Responsibility` 中 role = `ad_owner` 的 `user_id` 關係。 | 正式來源未確認，僅為 Source Candidate／TBD。 |
| `marketing_owner` | `Product Responsibility` 中 role = `marketing_owner` 的 `user_id` 關係。 | 正式來源未確認，僅為 Source Candidate／TBD。 |
| Permission | 公司總覽可維持所有具權限者一致；「我的負責商品」用 product responsibility 關係作查詢條件。 | 認證、授權、資料列權限與例外規則均屬 Future L4。 |

## 7. Change Impact Analysis — Feedback Batch #1

分類原則：需求若只預留畫面且使用 mock 是 L1；期間、搜尋、趨勢、Top 10 等互動行為是 L2；欄位、公式、來源、歷史、mapping 是 L3；唯一 ID、身份／權限與資料契約邊界是 L4。表中「可先 Mock」只代表可安全展示隔離 fixture，不代表可以接正式資料或宣稱正式結果。

| # | Feedback requirement | Primary level | Disposition |
| --- | --- | --- | --- |
| 1 | 新增 FB 購買率／成效轉換率 | L3 | 必須等 OPS-002。 |
| 2 | purchases ÷ landing_page_views 候選公式 | L3 | 必須等 OPS-002 確認 action／期間／attribution。 |
| 3 | LPV = 0 顯示 N/A/null | L2 | v0.2 Mock 可先做；正式欄位仍等 OPS-002。 |
| 4 | 優先使用報表老大 Meta RAW／歷史保存層 | L3 | 必須等 OPS-002；屬 source-of-truth 選定。 |
| 5 | 購物車率保留，UI disposition TBD | L1 | v0.2 Mock 可保留為 TBD；公式與來源等 OPS-002。 |
| 6 | 近 4 天總業績、總花費與期間表現 | L2 + L3 | period 區塊可 Mock；正式數字／彙總等 OPS-002。 |
| 7 | 本月彙總 | L2 + L3 | period 區塊可 Mock；calendar month 口徑等 OPS-002。 |
| 8 | 今天／7 天／30 天／本月檢視 | L2 | v0.2 Mock 可先做；正式時間、時區與日結規則等 OPS-002。 |
| 9 | 品牌／商品近期每日明細與趨勢線 | L2 + L3 | UI 可 Mock；daily final／歷史資料等 OPS-002。 |
| 10 | 預算／花費 Top 10 表現 | L2 + L3 | 表格可 Mock；「預算」定義、來源、粒度等 OPS-002。 |
| 11 | ORIGINAL STATUS 有原始資料才顯示 | L3 | 必須等 OPS-002。 |
| 12 | 比較前一天、上午、下午 | L2 + L3 | UI 比較模式可 Mock；snapshot 歷史等 OPS-002。 |
| 13 | 可能每日四個 Meta 抓取時段 | L3 | 必須等 OPS-002 實測，不新建排程。 |
| 14 | 盤點 snapshot 時間、保存、覆蓋與 SoT | L3 | OPS-002 必做。 |
| 15 | 未確認前不可新增重複排程 | L4 | Future only；本 Task 無任何排程操作。 |
| 16 | 商品頁 NAS／Excel 近期每日資料 | L3 | UI 可 Mock；欄位與歷史來源等 OPS-002。 |
| 17 | 部分資料人工、NAS automation 未完成 | L4 | Adapter 契約可規劃；實際切換 Future。 |
| 18 | Manual/NAS Adapter → Canonical Model → Dashboard | L4 | 本藍圖已規劃；實作須 Architecture Decision 後進行。 |
| 19 | Dashboard 不綁 Excel cell | L4 | 已列為必守 architecture boundary；實作 Future。 |
| 20 | 搜尋商品名稱、廣告／行銷負責人 | L2 + L4 | 商品名 mock 可先做；owner identity／mapping 等 OPS-002 與 Future identity design。 |
| 21 | 盤點 ad_owner／marketing_owner 正式來源 | L3 + L4 | OPS-002／identity discovery 必做。 |
| 22 | 未確認只標 Source Candidate/TBD | L3 | 本 Task 已遵守；不得提早實作。 |
| 23 | 我的負責商品，首頁同權限者一致 | L4 | Future；可 Mock 篩選外觀，禁止實作登入／權限。 |
| 24 | 本 Task 不實作身份／權限，只分析關係 | L4 | 本藍圖已分析；Future。 |
| 25 | 商品頁保留完整庫存區 | L1 | v0.2 Mock 可保留；正式欄位等 OPS-002。 |
| 26 | 保留獨立庫存中心 | L1 | v0.2 Mock 可保留；正式欄位等 OPS-002。 |
| 27 | 庫存人工／自動化可替換且不影響 UI | L4 | Adapter 契約已規劃；實作 Future。 |
| 28 | 調爆人工備註 DEFERRED | L2 | Future／deferred，不納入 v0.2 必做。 |
| 29 | 商品頁近 4 天素材表現 | L2 + L3 | 表格與橫向捲動可 Mock；正式資料等 OPS-002。 |
| 30 | 截圖不足欄位一律待盤點 | L3 | OPS-002 必做；不以圖片補全欄位。 |
| 31 | 素材粒度與 Product mapping | L3 + L4 | 必須等 OPS-002。 |
| 32 | 新增 Creative／Ad Performance 候選 entity | L3 | 本文件以 `Ad Material Performance` 規劃；實際粒度等 OPS-002。 |
| 33 | 素材 entity 所列欄位 | L3 | Field Map 已納入候選；正式 mapping／公式等 OPS-002。 |
| 34 | v0.2 Mock 素材表／橫向捲動 | L1 | 可安全先 Mock。 |
| 35 | 不直接接 Meta／建立素材歸因 | L4 | Future；本 Task 禁止。 |
| 36 | Product ↔ Creative mapping 於 OPS-002 確認 | L3 + L4 | OPS-002 必做。 |
| 追加 | 素材花費表已知顯示欄位與上方彙總 | L3 | 已列 Field Map 為候選；技術 Source／Formula／Meta mapping 必須等 OPS-002。 |

## 8. Safe v0.2 Mock Boundary

可安全先 Mock 的內容：期間控制器與顯示起訖日、4 日／7 日／30 日／本月區塊、N/A 呈現、每日明細與趨勢線外觀、Top 10 表格外觀、Product 360 的完整庫存與獨立庫存中心、素材表與橫向捲動、商品名稱搜尋，以及「我的負責商品」的純視覺／隔離 fixture 示意。

Mock 必須明示為 Mock／TBD，不能顯示成已連線資料；不得用 mock 公式掩蓋分母為零、未對應商品、未知來源或未知素材粒度。這些 UI 工作須另開有範圍的後續 Task，不是 OPS-005 的實作授權。

## 9. OPS-002 Gates (Not Safe to Implement as Official Data)

- Meta 購買率的正式 action type、`purchases`／`landing_page_views` 原始欄位、attribution window、時區、資料品質與 0 分母行為。
- 報表老大四時段 snapshot 的實際時間、資料截至時間、唯一識別、保存位置、保留多久、是否 append-only 或被覆蓋，以及 Dashboard history 的正式 source of truth。
- 每日業績、花費、購買與 ROAS 的同一範圍／產品歸屬、收入定義與可重算分子分母。
- NAS／Excel 框選資料與庫存資料的實際欄位、檔案／工作表版本、商品／SKU mapping 與安全讀取方式。
- `ad_owner`／`marketing_owner` 的正式來源、人員 identity、有效期間與多重負責人規則。
- ORIGINAL STATUS 的正式來源、值域、業務定義與是否能按商品／素材保留原值。
- 購物車率是否保留及其正式公式、來源、分母為零規則。
- 素材資料的 Campaign／Ad Set／Ad／Creative／組合素材實際粒度、external ID、Product ↔ material mapping、未對應處置，以及已知表格欄位的 Meta mapping／公式。
- 「預算」的業務定義、來源與期間口徑；不可把 spend 自動當作 budget。

## 10. Open Questions

1. Meta 購買率的正式欄位是哪些？`purchases`、`landing_page_views` 各對應何種 action type、attribution window 與時區？
2. 報表老大是否真的每日有四時段 snapshot？每個時段的 `observed_at`、`data_as_of`、保存方式、保留時間、覆蓋行為及可用 product granularity 是什麼？
3. 哪一個 append-only／歷史保存層能成為 Dashboard 的 Meta history source of truth，而非可能被清空／覆蓋的活表？
4. NAS／Excel 的實際工作簿、工作表、欄位、日期表示、商品／SKU key、資料更新週期與可安全唯讀的副本流程是什麼？
5. `ad_owner` 與 `marketing_owner` 的正式來源、user identifier、多責任人／交接及有效日期規則是什麼？
6. ORIGINAL STATUS 的正式來源、值域、含義、時間性及商品／素材層可用性是什麼？
7. 購物車率是否保留？若保留，其正式 numerator／denominator、期間彙總與 N/A 規則是什麼？
8. 素材花費表的實際資料粒度是 Campaign、Ad Set、Ad、Creative 還是組合素材？「素材名稱」如何對應 stable external identifier？
9. Product ↔ Ad Material 的正式 mapping 從何而來？一個素材可否對多個商品，未對應或多對多如何顯示與彙總？
10. 素材表中 ROAS、CPA、CPC_All、CPM、CTR（全部點擊）、購買數／金額、購物車數／成本與上方素材數／彙總，各自對應什麼原始欄位、公式與範圍？
11. 「近 4 天」是否固定含今天？若包含，今天應呈現 daily final、最新 intraday snapshot，還是兩者並列？
12. 預算／花費 Top 10 的「預算」是 ad spend、配置預算還是其他概念？排名層級為 Product、Campaign、Ad Set、Ad 或 Material？

## 11. No-Change Record

OPS-005 僅新增本文件並同步控制文件；未修改 `index.html`、`assets/`、Dashboard UI、Google Sheets、Meta、NAS、Excel、Production、登入、排程或部署，亦未新增任何資料公式作為正式商業規則。

## 12. OPS-006 Follow-up #1 Confirmed Mock Boundary Updates

- Time Model：公司總覽 UI 可額外展示 rolling 90 days；它與 rolling 30 days 相同，均以 selected end date 向前連續曆日計算，絕不可混同 calendar month。正式 business timezone、daily final 與涵蓋資料仍待 OPS-002。
- Product Responsibility：Mock 必須使用獨立的多人對多人的 `product_id + user_id + responsibility_type` 關係，候選類型至少為 AD／MARKETING；一位人員可負責多商品，同一商品可有多位同類型人員。正式 identity、有效期間、來源與權限規則仍為 UNCONFIRMED／Future L4。
- Daily Ad Performance：商品頁可安全展示 NAS／Excel 每日廣告表的隔離 Mock 歷史視圖。已知候選欄位包含日期、星期、實際花費、購買成本、購買數量、重複購物車成本／數量、ROAS、平均客單價、GA業績、加購物車率、購買率、週廣告費／ROAS／GA業績與 Aquila_PLAN_x；所有來源、公式、週口徑與 Aquila_PLAN_x 定義都待 OPS-002。
- Data quality：Adapter／Dashboard 未來遇到 `#REF!`、`#DIV/0!` 或空白時，必須保留品質狀態或安全顯示；不得把錯誤或空白轉換成數字 0，亦不得改寫來源資料。
