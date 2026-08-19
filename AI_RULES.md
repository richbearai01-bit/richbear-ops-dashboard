# AI Rules

1. `CURRENT_STATE.md`、`TASKS.md`、`ARCHITECTURE.md`、`DATA_DICTIONARY.md` 與 Git 是專案唯一事實來源；AI 不得只靠聊天記憶判斷專案狀態。
2. 開始任何工作前必須先讀 `CURRENT_STATE.md`、`TASKS.md`、`AI_RULES.md`；涉及資料或架構時也必須讀 `ARCHITECTURE.md`、`DATA_DICTIONARY.md`。
3. 所有程式修改必須對應明確 Task ID。
4. 一次只能有一個 Agent 修改同一模組；有 Active Task 時不得讓另一 Agent 同時改同一範圍。
5. ChatGPT = PM / Architecture / Change Impact Analysis。
6. Codex = Implementation / Tests / Handoff / 經核准後 Deployment。
7. Claude = Reviewer；預設只 Review、不修改。若需修改必須建立新 Task。
8. 任何新需求不得直接實作，必須先判斷是否影響 Data Model、Architecture、Existing Production、Backward Compatibility。
9. L1 UI 小改可直接建立 Task；L2/L3 必須先做 Impact Analysis；L4 架構變更必須停止相關模組施工，先完成 Architecture Decision。
10. 不得自行擴大需求、順便重構或修改 Task 外內容。
11. V1 為唯讀「營運決策儀表板」，不得直接操作 Meta 開關廣告、調預算、正式叫貨或修改正式營運資料。
12. 不得為測試破壞任何正式 Google Sheet、Excel、NAS、ROAS、調爆、結單、庫存、公式或人工資料。
13. 未來部署前必須驗證正式版本／SHA；部署後必須完整讀回核對。任何不一致立即 STOP。
14. Fail Closed：不確定、不一致、資料來源不明、公式未確認時，不猜、不自動繼續。
15. 文件與程式狀態必須同步；不得只在聊天裡宣稱完成。
16. Production Write 全面禁止：在 V1 開發期間，任何 AI、script、test、prototype、migration、integration、debug 工具，在任何情境下都不得寫入或修改正式 Google Sheets、Meta、ROAS、調爆、結單、庫存、Excel/NAS 或其他 Production Data Source。所有開發、測試、整合驗證必須使用唯讀存取、副本、fixture、mock 或明確隔離的測試資料。
17. 未來若真的需要任何 Production Write，必須另開明確 Task，完成 Impact Analysis、Rollback Plan、安全 Review，並取得使用者明確批准；不得因既有 Task 自動取得寫入權限。

## Change Level 定義

- L1：UI / presentation only，不改資料模型、公式、Source of Truth、權限或外部整合。
- L2：功能行為變更，但不改核心資料模型／唯一 ID／正式資料來源。
- L3：Data Model、欄位定義、公式、Source of Truth、資料 mapping、migration 等資料層變更。
- L4：核心架構、唯一 ID、資料庫、認證／權限架構、Production integration 或重大 backward compatibility 變更。

L1 可建立 Task；L2/L3 必須先完成 Impact Analysis；L4 必須暫停相關開發並先完成 Architecture Decision。
