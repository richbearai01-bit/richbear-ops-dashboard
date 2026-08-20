# Data Dictionary

目前為候選欄位。除已明確列出的 Source Candidate 外，所有尚未確認項目均標示為 `TBD / UNCONFIRMED`；不得自行補公式。

| Name | Business Meaning | Source Candidate | Formula/Logic | Status |
| --- | --- | --- | --- | --- |
| company_id | 公司識別碼 | TBD | TBD | UNCONFIRMED |
| brand_id | 品牌識別碼 | TBD | TBD | UNCONFIRMED |
| brand_name | 品牌名稱 | TBD | TBD | UNCONFIRMED |
| product_id | 商品識別碼 | TBD | TBD | UNCONFIRMED |
| product_name | 商品名稱 | TBD | TBD | UNCONFIRMED |
| variant_id | SKU／規格識別碼 | TBD | TBD | UNCONFIRMED |
| variant_name | SKU／規格名稱 | TBD | TBD | UNCONFIRMED |
| date | 資料日期 | TBD | TBD | UNCONFIRMED |
| revenue_today | 當日營收 | TBD | TBD | UNCONFIRMED |
| ad_spend_today | 當日廣告花費 | TBD | TBD | UNCONFIRMED |
| roas_today | 當日 ROAS | TBD | TBD | UNCONFIRMED |
| roas_1d | 1 日 ROAS | TBD | TBD | UNCONFIRMED |
| roas_4d | 4 日 ROAS | TBD | TBD | UNCONFIRMED |
| cart_rate | 購物車率 | 結單(8) | TBD | UNCONFIRMED |
| decision_status | 既有判斷狀態 | 看廣告的秘密配方既有判斷 | TBD | UNCONFIRMED |
| decision_reason | 判斷原因 | TBD | TBD | UNCONFIRMED |
| total_inventory | 總庫存 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| backorder_qty | 欠客數量 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| avg_daily_sales_3d | 3 天平均日銷量 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| in_transit_qty | 路上貨量 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| production_days | 製作天數 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| inventory_sellable_days | 庫存可賣天數 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| reorder_flag | 是否叫貨 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| reorder_qty | 叫貨量 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |
| product_grade | 商品評級 | 進銷存簡單總表（候選，待完整分頁盤點確認） | TBD | UNCONFIRMED |

## Review Reminder（OPS-005 Claude OPTIONAL-1）

- 素材花費表彙總列中的「整體 CPA」與「整體購物車成本」：在正式 Source／Formula 經 OPS-002 確認前，不得因其出現在彙總列而升級可信狀態；其狀態不得高於對應單列欄位 `cpa`、`cost_per_add_to_cart`（目前均為 UNCONFIRMED）。
