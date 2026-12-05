# pet-app

本檔放工作原則、程式規範與 UI 設計規則，不依賴 `plan.md` 的內容。

## 工作原則

- 需求不明確時，**先提問再實作**。
- **不要自己擴大範圍**：做 ticket 時只做該 ticket 的內容；看到其他可以改進的地方，提出來，不要順手做。不要自行加入延後項目：NestJS、Redis、訊息佇列、推播、GPU 部署等。
- **使用者直接要求的工作照做**，不需要先有 ticket：修 bug、小調整、環境設定、文件、實驗。
- 臨時要求如果是**新功能或會改變已定案的決定**，先問使用者：要先補進功能檔或開 ticket，還是直接做？直接做的話，做完提醒更新對應的功能檔。
- 功能檔（`docs/features/*.md`）狀態是「草稿」或「討論中」時，**不要主動實作**該功能，建議先用 `/grilling` 討論到「定案」；使用者明確要求先做（例如試做、prototype）時照做。
- **每完成一張 ticket 就停下來回報**，確認後再進行下一張。
- Git 依 `plan.md` §3.3 的**工作模式**：一人模式直接 commit／push 到 `main`，不開 branch、PR；團隊模式一律 branch → PR。不確定目前是哪個模式就看 §3.3。

## 程式規範

- TypeScript strict，禁止 `any`，型別明確。
- React 只用 Functional Component + Hooks。
- 語意化命名、單一職責，巢狀最多 3 層。
- 依「功能」分資料夾模組化，不依檔案類型分。
- 資料庫結構變更**一律寫成 migration**，不可以直接在 Supabase Studio 手動修改。
- 所有連線位址與金鑰都放在**環境變數**，不寫死在程式碼裡；範例檔不放真實金鑰。
- `EXPO_PUBLIC_` 開頭的變數會被打包進 App，**絕對不能放 secret key**；secret 只放在 `services/api/.env`。
- 寫完 migration 後執行 `pnpm db:types`，產生的型別檔一起 commit。
- 別人需要的資料寫成 migration 或 seed，不手動匯出匯入資料庫；大檔案（模型權重等）不進 git。
- `apps/mobile/src/app/` 只放路由，頁面保持很薄；功能程式放 `src/features/<功能>/`。`src/app/` 裡每個檔案都會變成路由，**測試檔不要放在那裡**。
- Expo 套件用 `npx expo install` 安裝（版本才會對齊 SDK）；**不要自行升級 Expo SDK、Node、pnpm 等鎖定版本**（`.nvmrc`、`packageManager`、`.python-version`），升級只由負責人決定。
- JS 一律用 pnpm，Python 一律用 uv；不要改用 npm、yarn、pip。

## UI 設計規則：不要有 AI 味（React Native）

這是**寵物 App**。內容（寵物照片、使用者的資料）是主角，介面要退到後面。

### 設計 skill 的使用
- 做畫面時用 `frontend-design` 定方向、`ui-ux-pro-max` 查 React Native 規範與配色字體。
- `design-taste-frontend` 只用於網頁（官網、landing page），**不要用在 App 畫面**。

### Design tokens（先建立，再寫畫面）
- 顏色、字級、字重、間距、圓角、陰影、動畫時長一律從 `theme` 取用，畫面元件內**禁止寫死**色碼、數字間距或字級。
- 間距用固定級距（例如 4 / 8 / 12 / 16 / 24 / 32），不要出現 13、17 這類隨手數字。
- 顏色控制在少數幾個：一個主色、一個強調色、中性灰階、語意色（成功／警告／錯誤）。
- 支援淺色與深色模式，兩者都用 tokens 切換。
- 先把 tokens 結構做好；正式風格與配色之後再定，屆時只改 theme，不動畫面元件。

### 禁止的 AI 套版特徵
- 紫藍漸層、彩虹漸層按鈕、玻璃擬態（glassmorphism）當主視覺。
- 每個區塊都包成「白底大圓角＋陰影」的卡片；卡片只用在真正需要分組的內容。
- 用 emoji 當圖示；統一使用同一套 icon 庫，粗細一致。
- 每頁都放置中的大標題＋副標＋按鈕的「hero」排法（那是網站，不是 App）。
- 空泛文案：「Unleash」「Seamless」「Discover amazing pets ✨」、無意義的歡迎詞。
- 照片上疊滿漸層遮罩和文字，把照片蓋掉。
- 到處都有的彈跳、淡入動畫。

### 照片優先
- 照片保持原始比例或一致的裁切規則，不要加花俏邊框或濾鏡。
- 列表用縮圖，載入時用 placeholder（模糊圖或品牌底色），不要用灰色轉圈圈撐場。
- 照片上的資訊（username、讚數）只放最少量，必要時才加淺遮罩確保可讀。

### 文案
- 用繁體中文、口語、像寵物社群的人在說話；短、具體、說明下一步。
- 空狀態要具體：例如「還沒有追蹤任何人，去探索看看別人的毛孩」，而不是「沒有資料」。
- 錯誤訊息講發生什麼事、使用者可以怎麼做，不要直接顯示技術錯誤。

### 動畫與互動
- 動畫只放在有意義的時刻（例如按愛心、完成一個動作），不要每個元素都動。
- 時長與曲線統一由 tokens 管理；一般轉場 150–250ms，不要拖泥帶水。
- 重要互動可加觸覺回饋，但不要每個按鈕都震。
- 尊重系統「減少動態效果」設定，關掉非必要動畫。

### 平台與可用性
- 觸控區至少 44×44pt；底部要留 safe area。
- 遵守平台慣例：返回手勢、Android 返回鍵、iOS/Android 的原生元件行為不要硬改成一樣。
- 每個畫面都要處理四種狀態：載入中、空、錯誤、有資料。
- 圖片與圖示按鈕要有 `accessibilityLabel`；文字要能跟著系統字級放大不破版。

### 完成前自我檢查
- [ ] 沒有寫死的顏色、間距、字級
- [ ] 沒有上面列出的任何套版特徵
- [ ] 照片是畫面主角
- [ ] 四種狀態都有處理，文案具體
- [ ] 深色模式、大字級、減少動態效果下都正常

## Agent skills

### Issue tracker

Issue（spec、ticket）放在 GitHub Issues（yuntech-fake-im/pet-app），用 `gh` CLI 操作。See `docs/agents/issue-tracker.md`.

### Triage labels

使用預設的五個標籤：needs-triage、needs-info、ready-for-agent、ready-for-human、wontfix。See `docs/agents/triage-labels.md`.

### Domain docs

Single-context：根目錄一份 `GLOSSARY.md` + `docs/adr/`（需要時才建立）。See `docs/agents/domain.md`.
