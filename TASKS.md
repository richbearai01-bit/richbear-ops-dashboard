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
