# 寵物社群 App｜專案總覽與環境建置

> 用途：專案大方向、技術選型、環境建置（專案第一步）。
> 各功能的規劃**不寫在這裡**，見 §4 功能索引。
> 範圍：本機（localhost）可完整 demo，架構預留未來擴充，避免日後大改。
> 依據：《寵物社群 App 系統架構書》會議決議。

---

## 0. 工作原則與程式規範

寫在 [CLAUDE.md](CLAUDE.md)，Claude 每次開 session 都會自動讀取。

---

## 1. 專案概述

以照片為主的寵物社群 App，用於課程或比賽 demo。

| 定位 | 內容 | 第一階段 |
|---|---|---|
| 核心 | 寵物照片社群：追蹤、按讚、留言 | 要做 |
| 輔助 | 地圖：發布寵物發現或協尋資訊、懸賞（位置只到行政區） | 要做 |
| 附帶 | 托養媒合（雙身分） | 只做頁面與假資料，不開放使用 |
| AI | 物種辨識（等待研究）→ 品種辨識、自動標籤、個人化內容 | 待研究 |
| 推薦 | 探索卡片依使用者偏好排序 | 做規則式推薦 v1 |

---

## 2. 第一階段技術選型

### 2.1 Mobile

| 技術 | 負責內容 |
|---|---|
| Expo + React Native | App 主框架、建置 |
| Expo Router | 頁面路由、底部分頁、Onboarding 流程 |
| TanStack Query | 伺服器資料取得、快取、分頁、重試 |
| Zustand | 只放 UI 狀態（問卷進度、發文暫存） |
| FlashList | 長列表（動態牆、Profile 貼文） |
| expo-image | 圖片顯示與磁碟快取 |
| Reanimated + Gesture Handler | 手勢與動畫 |
| expo-camera | 自訂相機畫面（見 [camera.md](docs/features/camera.md)） |
| expo-image-picker + expo-image-manipulator | 從相簿選圖、上傳前壓縮與產生縮圖 |
| react-native-maps | 地圖（見 [map.md](docs/features/map.md)） |
| React Hook Form + zod | 表單驗證 |
| Supabase JS Client | 連接後端（只在資料存取層使用） |

### 2.2 後端與資料

| 技術 | 負責內容 |
|---|---|
| Supabase（用 Supabase CLI 在本機跑） | 一次提供 PostgreSQL、Auth、Storage、Studio 管理介面 |
| PostgreSQL | 所有業務資料與行為事件 |
| Supabase Auth | 登入註冊（見 [join-login.md](docs/features/join-login.md)） |
| Supabase Storage | 貼文照片（原圖 + 縮圖） |
| Row Level Security（RLS） | 資料權限，本機開發時就要開啟 |
| FastAPI（Python） | 包裝物種辨識模型；同時提供推薦 v1 的 API（分成兩組路由） |

### 2.3 開發工具

| 工具 | 用途 |
|---|---|
| Git + GitHub | 版本控制，4 人協作 |
| pnpm | JS 套件管理 |
| uv | Python 套件與環境管理 |
| Docker Desktop | Supabase CLI 的執行環境 |
| Expo Go（主要）／Development Build（之後） | 實機測試；需要 Expo Go 沒有的原生功能時才改用 Development Build（見 §5） |
| ESLint（`expo lint`）+ Prettier | JS／TS 程式風格 |
| ruff | Python lint 與 format |
| jest-expo + React Native Testing Library | App 單元測試 |
| pytest | FastAPI 測試 |
| GitHub Actions | 每個 PR 自動跑 lint、typecheck、單元測試（不跑 Supabase） |

E2E 測試（Maestro／Detox）第一階段不設定，之後再決定。

### 2.4 版本鎖定

| 項目 | 版本 | 鎖定方式 |
|---|---|---|
| Expo SDK | 初始化當天**商店上 Expo Go 支援的版本**（2026-12 時最新為 58，但商店的 Expo Go 可能還是 57） | `apps/mobile/package.json`；**只有負責人可以升級**，而且要等商店的 Expo Go 已經支援新版 |
| Node.js | 24 LTS（Expo 不支援 23、25 這類奇數版本） | 根目錄 `.nvmrc` 寫 `24`；`package.json` 的 `engines` 寫 `>=24.3 <25` |
| pnpm | 12 | 根目錄 `package.json` 的 `packageManager` 欄位（pnpm 會自動切換成這個版本） |
| Python | 3.12 | `services/api/.python-version`（uv 會自動下載） |
| Supabase CLI | 跟著 lockfile | 根目錄的 dev dependency（`pnpm supabase ...`），不用全域安裝 |

---

## 3. 環境建置與開發流程

### 3.1 專案初始化（第一步，由負責人做一次）

**目標**：把 RN App、後台（FastAPI）、資料庫（Supabase）架起來，組員 clone 下來就能跑。
**負責人**：專案負責人（之後再把工作分配下去）。

#### 資料夾結構（已定案）

```
pet-app/
  apps/mobile/            ← Expo App（pnpm workspace 成員）
    src/app/              ← Expo Router 路由，頁面保持很薄（SDK 58 範本的位置；測試檔不能放這裡）
    src/features/         ← 依功能分（各 ticket 自己建立，例如 join-login/）
    src/lib/              ← supabase client、API 網址函式、資料庫型別
    src/theme/            ← design tokens（第一張 ticket 建立）
    .env.example
  services/api/           ← FastAPI（uv 管理，不在 pnpm workspace）
    .python-version       ← 3.12
    .env.example
  supabase/               ← Supabase 設定、migrations/、seed.sql
    seed/images/          ← demo 用照片（壓縮過的小圖）
  docs/
  .github/workflows/      ← CI
  package.json            ← 根目錄指令、packageManager、engines、supabase CLI
  pnpm-workspace.yaml     ← 只包含 apps/*
  .nvmrc  .gitattributes  .gitignore
  README.md  CLAUDE.md  plan.md
```

#### 已決定事項

| 項目 | 決定 |
|---|---|
| 實機測試 | 以 Expo Go 為主。需要 widget、推播、自訂原生模組時改用 Development Build |
| 版本 | 見 §2.4 |
| Supabase CLI | 根目錄 dev dependency；包成 `pnpm db:start`、`pnpm db:stop`、`pnpm db:reset`、`pnpm db:types` |
| 啟動指令 | 分成三個，各開一個終端機：`pnpm db:start`、`pnpm api:dev`（`fastapi dev --host 0.0.0.0`）、`pnpm mobile`（`expo start`） |
| 環境變數 | 每個 app 各一個 `.env` 與 `.env.example`，見下表 |
| API 網址 | 由 `src/lib` 的同一個函式決定：`.env` 有填完整網址就用；沒填的話，開發模式下取 Expo dev server 所在電腦的 IP（`hostUri`）加上埠號。上雲時只改 `.env` |
| 資料庫 | **每位組員一個本機資料庫**，彼此資料不互通；對外 demo 用一台電腦當主機，手機連同一個 Wi-Fi |
| 資料傳遞 | 見下方「資料怎麼傳給別人」 |
| 資料庫型別 | `supabase gen types typescript` 產生 `apps/mobile/src/lib/database.types.ts` 並 commit；每次寫完 migration 跑 `pnpm db:types` |
| FastAPI | 只做空殼：`GET /health`、讀環境變數的設定檔、`/ai` 與 `/recommend` 兩組空路由。模型等要用時再串 |
| 測試 | jest-expo + RNTL、pytest，各放一個範例測試確認跑得起來 |
| 程式風格 | ESLint（`npx expo lint` 產生 flat config）+ Prettier；Python 用 ruff（設定在 `pyproject.toml`） |
| CI | GitHub Actions：每個 PR 跑 lint、typecheck、單元測試（mobile 與 api）。不加 git hook |
| 連線驗收 | 開發模式才出現的「連線檢查頁」，顯示 Supabase、FastAPI `/health` 兩項是否正常。`seed.sql` 先留空 |
| Expo 範本 | `create-expo-app` 預設範本（含 Expo Router + TypeScript），再 `reset-project` 清掉範例。初始化時為 **SDK 58** |
| Expo 帳號 | 每人各自註冊；Expo Go 規定 CLI 和手機上的 App 要登入同一個帳號 |
| Google Maps API Key | 現在不申請（Expo Go 的 Android 地圖不需要）；改用 Development Build 或上架時再申請 |
| GitHub | 開 GitHub Organization，repo 設 public（GitHub Free 的 private repo 不能設分支保護）；分支保護依工作模式切換，見 §3.3 |
| Git 慣例 | `.gitattributes` 設 `* text=auto eol=lf`；conventional commits；branch 命名 `<type>/<issue 編號>-<簡述>` |

#### 環境變數

| 檔案 | 變數 | 說明 |
|---|---|---|
| `apps/mobile/.env` | `EXPO_PUBLIC_SUPABASE_URL` | 可留空，留空時自動取電腦 IP + 54321 |
| | `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `pnpm db:start` 印出的 `sb_publishable_...` |
| | `EXPO_PUBLIC_API_URL` | 可留空，留空時自動取電腦 IP + FastAPI 埠號 |
| `services/api/.env` | `SUPABASE_URL` | 本機 Supabase 網址 |
| | `SUPABASE_SECRET_KEY` | `pnpm db:start` 印出的 `sb_secret_...`（之後 AI 寫入 post_tags 用） |

> `EXPO_PUBLIC_` 開頭的變數會被打包進 App，任何人都看得到，**絕對不能放 secret key**。

#### 資料怎麼傳給別人

規則：**別人需要的資料，一律寫成 migration 或 seed，用 git 傳；不手動匯出匯入資料庫。**

| 資料 | 怎麼傳 |
|---|---|
| 資料表結構 | `supabase/migrations/*.sql` → git；對方 `git pull` 後 `pnpm db:reset` |
| 大家共用的 demo 資料 | `supabase/seed.sql` → git，`db:reset` 時自動匯入 |
| demo 照片 | 壓縮後放 `supabase/seed/images/` → git，用腳本上傳到本機 Storage（腳本屬於 [shared.md](docs/shared.md) §6 的工作） |
| 個人測試資料 | 不傳；大家都需要的話就寫進 seed |
| 大檔案（AI 模型權重等） | 不進 git，放 GitHub Release 或雲端硬碟再用下載腳本取得（串模型時再定） |

#### 步驟

1. 建立 GitHub Organization 與 public repo，邀請組員；設定 `main` 分支保護。本機 `git init` 並連上 repo。
2. 建立根目錄：`package.json`（`packageManager`、`engines`、根目錄指令）、`pnpm-workspace.yaml`、`.nvmrc`、`.gitattributes`、`.gitignore`、`README.md`。
3. 確認商店上的 Expo Go 支援哪一版 SDK，用該版的預設範本在 `apps/mobile` 建立 Expo 專案，`reset-project`，建立 `src/` 資料夾與 `@/` 路徑別名，確認 TypeScript strict。
4. 設定 ESLint（`npx expo lint`）、Prettier、jest-expo + RNTL，放一個範例測試。
5. 把 `supabase` 加為根目錄 dev dependency，`pnpm supabase init`，確認 `pnpm db:start` 可以跑、Studio 可以開；建立空的 `seed.sql` 與 `seed/images/`。
6. 建立 FastAPI 空殼（`uv init`、`.python-version` 3.12、`/health`、`/ai`、`/recommend` 空路由、ruff、pytest 範例測試）。
7. 在 `src/lib` 建立 supabase client、API 網址函式、`database.types.ts`（`pnpm db:types`），以及開發用的連線檢查頁。
8. 建立兩份 `.env.example`（只放變數名稱與假值），確認 `.gitignore` 排除 `.env`、`node_modules`、`.venv`。
9. 建立 GitHub Actions CI（lint、typecheck、test）。
10. 依實際跑過的指令更新 [docs/setup.md](docs/setup.md)，把「初始化後填入」的地方補上（repo 網址、Expo SDK 版號、FastAPI 埠號等）。
11. commit 並推上 GitHub，通知組員照 setup.md 安裝。
12. 驗收：請一位**不同作業系統或不同手機**的組員照 setup.md 從頭做一次，遇到的問題寫回 setup.md 的常見問題。

**完成標準**：一位新組員照 [docs/setup.md](docs/setup.md) 可以在本機把整套跑起來，連線檢查頁兩項都正常。

**初始化之後的第一張 ticket**：建立 design tokens（`src/theme/`），見 CLAUDE.md 的 UI 設計規則。

### 3.2 組員環境安裝

見 **[docs/setup.md](docs/setup.md)**：組員（或他們的 agent）要安裝的工具、skill，以及怎麼把專案跑起來。

### 3.3 開發流程（每個功能）

**md 檔記錄「決定」，GitHub Issues 管理「工作分配與進度」。**

#### 工作模式（目前：**一人模式**）

| | 一人模式（負責人自己開發） | 團隊模式（有組員加入後） |
|---|---|---|
| Git | 直接 commit／push 到 `main`，不開 branch、不開 PR | 一律開 branch → PR；`main` 有分支保護 |
| CI | push 後照樣跑；失敗會通知，但不擋 push | 必須通過才能合併 |
| 審查 | 無 | 1 人審查；`.github/CODEOWNERS` 列的檔案必須由負責人核准 |
| 功能流程 | 只有 `shared.md`、`join-login` 走完整流程（下圖 ①–④），因為組員之後要接手；其他功能 ① `/grilling` 定案後直接實作，不開 spec／ticket issue | 每個功能都走完整流程 |

**切換到團隊模式**（第一位組員加入時，由負責人做一次）：
1. 組員在 Organization 的角色設 **Member**，repo 權限給 **Write**（不給 Admin）。
2. 開啟 `main` 分支保護：必須走 PR、1 人審查、**Require review from Code Owners**、CI 兩個 job（`mobile (lint / typecheck / test)`、`api (ruff / pytest)`）通過、管理員可繞過。
3. 把上表的「目前」改成**團隊模式**。

```
docs/features/<功能>.md（草稿）
   │ ① /grilling 討論該功能檔 → 結果寫回功能檔，狀態改「定案」，更新 §4 功能索引
   ▼
   │ ② /to-spec → 在 GitHub 開一個 spec issue（父 issue）
   ▼
   │ ③ /to-tickets #<spec issue> → 先確認拆法，同意後開成子 issue，標好相依關係
   ▼
   │ ④ 組員領 ticket（設自己為 Assignee）→ /implement #<ticket>
   │    → 開 branch、用 tdd 實作 → /pr（說明寫 Closes #<ticket>）→ 審查後合併，issue 自動關閉
   ▼
全部 ticket 關閉 → 功能檔狀態改「完成」
```

| 東西 | 位置 | 用途 |
|---|---|---|
| 專案總覽、環境建置 | `plan.md` | 大方向，新組員先讀 |
| 功能的規劃與決定 | `docs/features/*.md` | 長期保存「為什麼這樣做」 |
| 跨功能決定 | `docs/shared.md` | 資料表、共用規格 |
| spec | GitHub Issue（父） | 這次要做什麼的完整說明 |
| ticket | GitHub Issue（子） | 誰在做哪一塊、進度如何 |
| 程式 | branch → PR | 每個 PR 對應一張 ticket |

**分工原則：**
- 每人負責一個或幾個功能檔，各自 grill、拆 ticket；沒被卡住的 ticket 可以同時做。
- 動到 `docs/shared.md` 的決定（例如資料表）要先通知其他人。
- 功能之間有相依：建議**先 grill `join-login` 與 `shared.md`（資料表）**，其他功能再接著做。
- 功能檔太大時，`/to-spec` 前先拆小（例如 explore 的推薦 v1 可以獨立成一份 spec）。

Skill 的詳細用法見 [docs/skills-guide.md](docs/skills-guide.md)。

---

## 4. 功能索引

每個功能一個檔案，可以分給不同人負責。狀態：草稿 → 討論中 → 定案 → 開發中 → 完成。

| 功能 | 檔案 | 內容 | 狀態 |
|---|---|---|---|
| 註冊／登入 | [docs/features/join-login.md](docs/features/join-login.md) | username 登入、Onboarding 問卷 | 草稿 |
| Profile | [docs/features/profile.md](docs/features/profile.md) | 個人頁、按讚、留言、追蹤 | 草稿 |
| 地圖 | [docs/features/map.md](docs/features/map.md) | 地圖元件、地標合併、行政區隱私 | 草稿 |
| 相機 | [docs/features/camera.md](docs/features/camera.md) | 自訂相機、相簿、發文流程 | 草稿 |
| 發現／協尋／懸賞 | [docs/features/missing.md](docs/features/missing.md) | 地圖類貼文的內容與流程 | 草稿 |
| 托養／照顧 | [docs/features/work.md](docs/features/work.md) | 雙身分媒合（第一階段只有假資料） | 草稿 |
| 追蹤動態牆 | [docs/features/feed.md](docs/features/feed.md) | 第 1 頁，追蹤對象的貼文 | 草稿 |
| 探索與推薦 | [docs/features/explore.md](docs/features/explore.md) | 第 2 頁卡片、推薦 v1、行為事件 | 草稿 |

**跨功能共用**：資料存取層、底部導覽、資料模型、照片規格、AI 串接、種子資料 → [docs/shared.md](docs/shared.md)

**Skill 使用指南（給人看）** → [docs/skills-guide.md](docs/skills-guide.md)

---

## 5. 未來會需要的框架（第一階段不要做）

依「出現訊號才加入」的原則：

| 未來框架或服務 | 加入時機 | 負責 |
|---|---|---|
| Supabase Cloud | 要給外部的人使用時 | 把本機環境搬上雲端（換 URL 和金鑰，推上 migration） |
| Cloudflare R2 | 圖片量或瀏覽量變大 | 圖片儲存，不收下載流量費 |
| 部署 FastAPI（Cloud Run / Railway 等） | 上雲時 | AI 與推薦服務 |
| NestJS | 業務邏輯變複雜，資料庫函式難以維護 | 主要業務 API，協調各服務 |
| pgvector + CLIP | 規則式推薦不夠用 | 圖片相似度推薦 |
| 協同過濾或排序模型 | 累積足夠的互動資料 | 推薦 v2 |
| 訊息佇列（Redis Streams / RabbitMQ） | 背景任務變多、需要重試 | 服務之間的非同步溝通 |
| Redis | Feed 查詢變慢 | 快取、已看過紀錄 |
| expo-notifications + Expo Push | 托養上線、需要附近需求通知 | 推播通知 |
| Serverless GPU（Modal / RunPod） | 模型變大、需要 GPU | AI 推論 |
| Development Build | 需要 Expo Go 沒有的原生功能（widget、推播、自訂原生模組） | 取代 Expo Go 做實機測試；屆時申請 Google Maps API Key |
| EAS Build / EAS Update | 要上架或發測試版 | 打包、熱更新 |
| Sentry | 有外部使用者時 | 錯誤監控 |

---

## 6. 延後項目（沿用架構書）

積分系統、稱號、貼圖與內購、影片、新手導覽、可愛風格與配色、托養實名認證與評分、推播（第一階段只做調查與文件）。

---

## 7. 待確認事項（跨功能）

- 現有物種辨識模型是否用 Python（例如 YOLO）？如果是在手機端執行的模型，§2.2 與 [shared.md](docs/shared.md) 的 AI 串接方式要調整。
- 品種辨識要用哪個模型或資料集？
- 地圖要用 Google Maps 還是 Apple Maps？Android 的 Google Maps 需要申請 API Key（見 [map.md](docs/features/map.md)）。

各功能自己的待討論問題寫在各功能檔的「待討論問題」一節。
