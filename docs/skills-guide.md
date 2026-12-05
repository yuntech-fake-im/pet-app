# Skill 使用指南（給開發者）

> 這份是給組員看的：在 Claude Code 裡要裝哪些 skill、怎麼用。
> 列表先這樣，之後再擴充。

---

## 1. 一定要裝的 skill

| Skill | 用途 | 來源 |
|---|---|---|
| `grilling` | 把功能檔從「草稿」討論到「定案」，**每個功能開工前必做** | plugin `mattpocock-skills` |
| `frontend-design` | 決定 App 畫面的視覺方向，避免套版感 | plugin `frontend-design`（官方） |
| `ui-ux-pro-max` | 查 React Native 的 UX 規範、配色、字體搭配 | Skills CLI |
| `tdd-workflow` | 實作功能時先寫測試再寫程式（目標 80% 覆蓋率） | Skills CLI（everything-claude-code） |
| `security-review` | 動到登入、RLS 權限、金鑰、使用者輸入時檢查安全性，**動到 Auth 或 RLS 一定要跑** | Skills CLI（everything-claude-code） |
| `api-design` | 設計 FastAPI 的 API（AI 辨識、推薦）：路徑命名、狀態碼、分頁、錯誤格式 | Skills CLI（everything-claude-code） |

### 安裝

安裝指令寫在 [setup.md](setup.md) 第 2 節。在 Claude Code 說「讀 docs/setup.md，幫我把環境裝好」，會連同開發工具一起裝好。

### 裝了會順便得到什麼

- `mattpocock-skills` 是一整包，裝它會**一起裝上** `tdd`、`code-review`、`diagnosing-bugs`、`prototype`、`research`、`domain-modeling`、`codebase-design`、`pr`、`writing-for-agents` 等 skill，之後需要時直接用。
- 其他 skill 都只裝指定的那一個。`everything-claude-code` 雖然有 300 多個 skill，但指令用 `--skill` 指定，只會裝這三個。

---

## 2. grilling 使用方法

### 完整流程：從詰問到實作

`mattpocock-skills` 有一整套流程，grilling 是第一步：

```
/grilling        詰問，把規劃討論到定案
   ↓
/to-spec         把討論結果整理成 spec（不再追問，只做彙整）
   ↓
/to-tickets      把 spec 拆成多張 ticket，每張標明被哪幾張卡住
   ↓
/implement       拿一張 ticket 實作（會自動搭配 tdd）
```

- `/grilling` 也可以打 `/grill-me`，兩個一樣。
- `to-spec`、`to-tickets`、`implement` **不會自動觸發，一定要手動打指令**。
- 本專案已經設定好：spec 和 ticket 都開在 **GitHub Issues**，組員不用再設定。
- `to-tickets` 拆出來的每張 ticket 都是完整的一小段功能（資料、API、畫面、測試都有），做完就能 demo；沒被卡住的 ticket 可以分給不同人同時做。拆完會先給你確認，同意後才寫出來。

### 什麼時候用

功能檔（`docs/features/*.md`）狀態還是「草稿」或「討論中」時。**討論到定案之前不寫程式。**

### 怎麼叫

```
/grilling 討論 docs/features/profile.md
```

或直接說「grill 我 profile 的規劃」也會觸發。

### 會發生什麼

1. Claude 一輪問一批問題，每題都編號，並附上**它的建議答案**。
2. 你逐題回答：
   - 同意建議 → 回「Q1 yes」就好
   - 不同意 → 寫你的決定，例如「Q2 不要，改成只顯示行政區」
   - 還不確定 → 說「Q3 先跳過，要問組員」
3. 你的答案會帶出下一輪新問題，一直問到**所有分支都決定完**才結束。
4. 需要查資料的事實（例如某套件能不能做到）Claude 會自己查，**只有「決定」會問你**。

### 結束後要做的事

1. 請 Claude 把討論結果寫回該功能檔：回答「待討論問題」、更新需求與完成標準。
2. 狀態從「草稿」改成「定案」，並更新 `plan.md` §4 功能索引的狀態。
3. 跨功能的決定（例如資料表欄位）同步寫進 `docs/shared.md`，並通知相關負責人。
4. 接著跑 `/to-spec` → `/to-tickets`，拆好 ticket 後再用 `/implement` 一張一張做。

### 小技巧

- **一次只 grill 一個功能檔**，不要混在一起。
- 先從檔案裡列好的「待討論問題」開始，可以說：「從待討論問題開始 grill」。
- 討論很長時可以分次進行，下次說「繼續 grill profile.md，上次討論到 Q5」。
