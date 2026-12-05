# 註冊／登入與 Onboarding 規劃（join-login.md）

> 狀態：**草稿**，待 grilling 討論後定案
> 負責人：未定
> 範圍：第一階段

---

## 1. 目標

- 使用者用 **username + 密碼** 註冊、登入，不需要 email
- 新使用者註冊後走完 Onboarding 問卷，才進入首頁
- 問卷結果成為推薦的初始偏好（見 [explore.md](explore.md)）

---

## 2. 目前已知的需求

### 註冊與登入
- Supabase Auth 沒有原生的 username 登入：內部把 username 轉成固定格式的 email（例如 `username@petapp.local`）。使用者只會看到 username。
- username 要唯一，存在 `profiles`。

### Onboarding 問卷
- 畫面下方有進度條，每完成一題前進一格
- 第 1 題：匿名或公開
- 第 2 題：居住行政區（從 `districts` 選）
- 第 3 題：想看的動物種類（可複選），寫入 `user_preferences`
- 完成後顯示「註冊成功，請開始使用」

---

## 3. 需要的資料

| 資料表 | 用途 |
|---|---|
| profiles | username、是否匿名、居住行政區 |
| user_preferences | 想看的動物種類與初始權重 |
| districts | 行政區選單 |

資料表總覽見 [../shared.md](../shared.md)。

---

## 4. 與其他模組的關係

- **map**：居住行政區是地圖的初始中心點
- **explore**：想看的動物是推薦的初始偏好
- **profile**：匿名或公開影響 Profile 與貼文的顯示方式

---

## 5. 待討論問題

- username 的規則：長度、可用字元、大小寫是否視為相同、可不可以改名？
- 密碼規則與錯誤訊息；忘記密碼怎麼辦（沒有 email 就無法寄重設信）？
- 「匿名」的確切意思：整個帳號匿名，還是每篇貼文可以選？匿名時別人看到什麼？
- 問卷可以跳過嗎？中途離開 App，下次從哪一題繼續？
- 問卷結果之後可以在哪裡修改？
- 登入狀態保留多久？要不要登出功能？

---

## 6. 完成標準

- [ ] 新使用者可以用 username + 密碼註冊，username 重複時有清楚提示
- [ ] 註冊後進入問卷，三題完成後進入首頁
- [ ] 問卷結果正確寫入 profiles 與 user_preferences
- [ ] 已登入的使用者重開 App 直接進入首頁
