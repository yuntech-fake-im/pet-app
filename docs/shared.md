# 跨功能共用規劃（shared.md）

> 各功能檔（`docs/features/`）共用的內容放在這裡，避免同一件事寫在好幾個地方。
> 修改本檔會影響多個功能，**改之前先通知相關負責人**。

---

## 1. 資料存取層

- App 內所有資料存取都集中在同一層（依功能分類的 API 函式與 hooks），**畫面元件不直接呼叫 Supabase**。
- 圖片網址統一由同一個函式產生，之後換成 R2 只需要改這裡。

---

## 2. 底部導覽列

4 個分頁：

| 分頁 | 功能檔 |
|---|---|
| 追蹤 | [features/feed.md](features/feed.md) |
| 探索 | [features/explore.md](features/explore.md) |
| 地圖 | [features/map.md](features/map.md) |
| 托養（上鎖或標示未開放） | [features/work.md](features/work.md) |

> 待討論：Profile 與相機（發文）的入口要放在哪裡？

---

## 3. 資料模型（概念層級）

以 migration 建立，所有表都要開啟 RLS。

| 資料表 | 用途 | 重點欄位 | 主要使用者 |
|---|---|---|---|
| profiles | 使用者資料 | username、是否匿名、居住行政區、封面照片 | join-login、profile |
| user_preferences | 想看的動物、偏好標籤與權重 | 來自問卷，之後依行為調整 | join-login、explore |
| posts | 貼文 | 發布目的地（地圖或 Profile）、類型（一般、發現、協尋、懸賞）、行政區代碼、懸賞內容 | camera、profile、missing |
| post_images | 貼文照片（1–5 張） | 原圖路徑、縮圖路徑、排列順序 | camera |
| post_tags | AI 標籤 | 物種、品種、信心分數、來源（AI 或手動） | camera、explore |
| likes | 按讚 | | profile、feed |
| comments | 留言 | | profile |
| follows | 追蹤關係 | | profile、feed |
| feed_events | 行為事件（推薦演算法的資料來源） | 事件類型（曝光、點擊、愛心、略過、進入 Profile）、停留時間、在 Feed 中的位置、推薦請求 ID | explore |
| districts | 台灣行政區清單 | 代碼、名稱、中心點座標 | join-login、map |
| foster_listings | 托養假資料 | 身分（提供方或需求方），只供 demo | work |

**隱私原則**：只存行政區代碼，**不存精確座標**。地圖貼文一律顯示在所屬行政區的中心點。

---

## 4. 照片規格

- 每篇 1–5 張照片
- 上傳前壓縮成原圖（長邊約 1600px）和縮圖（長邊約 400px）兩種尺寸
- 列表都用縮圖，點進貼文才載入原圖

---

## 5. AI 串接

- 照片上傳完成後呼叫 FastAPI，取得物種與品種
- 結果寫入 post_tags，作為貼文的自動標籤
- AI 失敗時貼文照常發布，只是沒有標籤

---

## 6. 種子資料

產生幾十個假使用者、貼文和互動紀錄，demo 時才看得出推薦效果。
