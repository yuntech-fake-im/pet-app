# 組員環境安裝（setup.md）

> **給組員和組員的 agent 看**：在自己電腦上安裝開發需要的工具與 skill，並把專案跑起來。
> 用法：在 Claude Code 說「**讀 docs/setup.md，幫我把環境裝好**」。
> 專案本身怎麼規劃、怎麼初始化，見 [plan.md](../plan.md) §3.1，不在這份。
> 狀態：**已依 2026-12-05 初始化時實際跑過的指令更新**（Windows 11 驗證；macOS 待組員驗收）。

---

## 給 agent 的安裝規則

1. 先判斷作業系統（Windows / macOS），用對應的指令。
2. **每個工具先檢查是否已安裝**（例如 `git --version`），已安裝且版本符合就跳過。
3. 需要系統管理員權限、需要重開機、或需要使用者登入的步驟（Docker Desktop、`gh auth login`、Expo 登入），**停下來請使用者自己操作**，完成後再繼續。
4. 全部做完後，跑第 6 節的檢查，逐項回報結果；失敗的項目對照第 8 節處理。

---

## 1. 開發工具

| 工具 | 版本 | 用途 | Windows | macOS |
|---|---|---|---|---|
| Git | 最新版 | 版本控制 | `winget install Git.Git` | `brew install git` |
| GitHub CLI | 最新版 | 登入 GitHub、開 issue | `winget install GitHub.cli` | `brew install gh` |
| Node.js | **24.x**（見 `.nvmrc`；不要用 25 或 26） | 跑 App 與工具 | 到 nodejs.org 的下載頁選 **v24.x** 的 Windows Installer（.msi）安裝（winget 的 LTS 可能已經是 26，不要用） | `brew install node@24` |
| pnpm | 12（專案的 `packageManager` 欄位會自動切換） | JS 套件管理 | `npm i -g pnpm` | `npm i -g pnpm` |
| Docker Desktop | 最新版 | Supabase 本機環境 | `winget install Docker.DockerDesktop`（**需要使用者操作**） | `brew install --cask docker`（**需要使用者操作**） |
| uv | 最新版 | Python 套件與環境 | `winget install astral-sh.uv` | `brew install uv` |
| Claude Code | 最新版 | 開發輔助 | （已安裝才能讀這份文件） | |

不用另外裝的：
- **Supabase CLI**：是專案的 dev dependency，`pnpm install` 時會裝好，用 `pnpm supabase ...` 或根目錄指令執行。
- **Python 3.12**：`uv sync` 時會依 `services/api/.python-version` 自動下載。
- **corepack**：Node 25 起不再內建，本專案不需要。

### 手機與帳號（使用者自己操作）

- 手機安裝 **Expo Go**（App Store / Google Play），並確認它支援專案的 Expo SDK 版本：**SDK 58**。
- 註冊 **Expo 帳號**。Expo Go 規定電腦上的 CLI 和手機上的 App 要登入**同一個帳號**：電腦執行 `npx expo login`，手機在 Expo Go 裡登入。
- 選用：Android Studio 模擬器。
- iOS 模擬器只能在 Mac 上用，而且**沒有相機**；相機功能一律用實機測試。
- **不要自己升級 Expo SDK**；專案的 SDK 只由負責人升級。如果手機的 Expo Go 自動更新後打不開專案，通知負責人（Android 可以從 expo.dev/go 裝回對應版本）。

---

## 2. 必裝的 skill

用法說明見 [skills-guide.md](skills-guide.md)。先檢查 `~/.claude/skills/` 與 `claude plugin list`，已經裝了的跳過；全部全域安裝。

```bash
claude plugin install mattpocock-skills@claude-plugins-official
claude plugin install frontend-design@claude-plugins-official
npx -y skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max -g -y
npx -y skills add affaan-m/everything-claude-code --skill tdd-workflow --skill security-review --skill api-design -g -y
```

裝完提醒使用者**重開 Claude Code** 才會生效。

---

## 3. 取得專案

1. 登入 GitHub：`gh auth login`（**需要使用者操作**）。確認已接受 GitHub Organization 的邀請。
2. clone 專案：`gh repo clone yuntech-fake-im/pet-app`。

---

## 4. 把專案跑起來

以下指令都在**專案根目錄**執行。

1. 安裝 JS 套件（含 Supabase CLI）：`pnpm install`。
2. 安裝 FastAPI 套件：`cd services/api && uv sync`。
3. 確認 Docker Desktop 已啟動，再啟動本機 Supabase：`pnpm db:start`。
   - 第一次會下載 Docker 映像檔，比較久。
   - 啟動後會印出 API URL、Studio URL、**Publishable key**（`sb_publishable_...`）和 **Secret key**（`sb_secret_...`）。之後忘記可以用 `pnpm supabase status` 再看一次。
   - Studio：http://127.0.0.1:54323
   - Supabase 啟動後會一直在背景跑，不用每次重開；要關掉用 `pnpm db:stop`。
4. 建立環境變數檔：
   - `apps/mobile/.env.example` 複製成 `apps/mobile/.env`，填入 `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`。`EXPO_PUBLIC_SUPABASE_URL` 和 `EXPO_PUBLIC_API_URL` **留空**即可，App 會自動用電腦的 IP。
   - `services/api/.env.example` 複製成 `services/api/.env`，填入 `SUPABASE_URL` 和 `SUPABASE_SECRET_KEY`。
   - **secret key 只能放在 `services/api/.env`**，絕對不能放進 `EXPO_PUBLIC_` 開頭的變數。
5. 套用資料庫結構與種子資料：`pnpm db:reset`。
6. 一個指令啟動全部：`pnpm dev`（手機掃 QR code）或 `pnpm dev:android`（Android 模擬器）。
   - 依序啟動 Supabase → FastAPI（log 前面標 `[api]`）→ Expo；Expo 的 QR code 和快捷鍵（`a` 開 Android、`r` 重新載入）照常可用。
   - Ctrl+C 會一起關掉 Expo 和 FastAPI；Supabase 留在背景，要關用 `pnpm db:stop`。
   - 想分開看各服務的 log 時，也可以開三個終端機分別執行：

   | 終端機 | 指令 | 說明 |
   |---|---|---|
   | 1 | `pnpm db:start` | 已經在跑就不用再執行 |
   | 2 | `pnpm api:dev` | FastAPI，聽 `0.0.0.0:8000` 讓手機連得到；API 文件在 http://127.0.0.1:8000/docs |
   | 3 | `pnpm mobile` | Expo，用手機的 Expo Go 掃 QR code；用 Android 模擬器的話改執行 `pnpm android`（先在 Android Studio 開好模擬器） |

7. **手機和電腦要連同一個 Wi-Fi**。手機上的 `localhost` 指的是手機自己，所以 App 會自動改用電腦的區網 IP 連 Supabase 和 FastAPI；Windows 第一次會跳出防火牆提示，要允許。
8. 在 App 首頁點「**連線檢查（開發用）**」（路由 `/dev/connection`，只在開發模式出現），確認 Supabase、FastAPI 兩項都顯示「正常」。

---

## 5. 資料與協作規則

### 資料庫

- **每個人的本機資料庫是獨立的**，你建的資料別人看不到。
- 別人需要的資料，一律寫成 migration 或 seed，用 git 傳，**不手動匯出匯入資料庫**：

| 資料 | 怎麼傳 |
|---|---|
| 資料表結構 | `supabase/migrations/*.sql`；拉下別人的 migration 後執行 `pnpm db:reset` |
| 共用的 demo 資料 | `supabase/seed.sql` |
| demo 照片 | 壓縮後放 `supabase/seed/images/` |
| 個人測試資料 | 不傳；大家都需要的話就寫進 seed |
| 大檔案（模型權重等） | 不進 git，放 GitHub Release 或雲端硬碟 |

- 寫完 migration 後執行 `pnpm db:types` 更新 `apps/mobile/src/lib/database.types.ts`，並一起 commit。
- 資料庫結構**不可以在 Supabase Studio 手動修改**。

### Git

- 從 `main` 開 branch，命名 `<type>/<issue 編號>-<簡述>`，例如 `feat/12-login-form`。
- commit 訊息用 conventional commits：`feat:`、`fix:`、`refactor:`、`docs:`、`test:`、`chore:`。
- `main` 有分支保護：一定要開 PR、1 人審查、CI（lint、typecheck、test）通過才能合併。
- 合併前可以在本機先跑：`pnpm lint`、`pnpm typecheck`、`pnpm test`（和 CI 檢查一樣，mobile 與 api 都會跑）。

---

## 6. 確認環境 OK

全部打勾才算完成：

- [ ] 第 1 節的工具都能執行，Node 是 24.x
- [ ] 第 2 節的 skill 都已安裝
- [ ] 電腦與手機的 Expo Go 已登入同一個 Expo 帳號
- [ ] `pnpm db:start` 成功，Supabase Studio 可以在瀏覽器開啟
- [ ] 瀏覽器開 FastAPI 的 `/health` 回傳正常
- [ ] 手機上的 App 可以開啟
- [ ] App 的連線檢查頁：Supabase、FastAPI 兩項都正常
- [ ] `pnpm lint`、`pnpm test` 可以跑完

---

## 7. 常用指令

| 指令 | 用途 |
|---|---|
| `pnpm dev` / `pnpm dev:android` | 一次啟動 Supabase、FastAPI、Expo（手機／Android 模擬器） |
| `pnpm db:start` / `pnpm db:stop` | 啟動／停止本機 Supabase |
| `pnpm db:reset` | 重建資料庫，套用所有 migration 與 seed |
| `pnpm db:types` | 依資料庫產生 TypeScript 型別 |
| `pnpm api:dev` | 啟動 FastAPI（開發模式） |
| `pnpm mobile` | 啟動 Expo |
| `pnpm android` | 啟動 Expo 並在 Android 模擬器開啟 |
| `pnpm lint` | ESLint（mobile）＋ ruff（api） |
| `pnpm typecheck` | TypeScript 型別檢查 |
| `pnpm test` | Jest（mobile）＋ pytest（api） |
| `pnpm format` | Prettier（mobile）＋ ruff format（api）自動排版 |

---

## 8. 常見問題

| 狀況 | 解法 |
|---|---|
| `pnpm db:start` 失敗 | 確認 Docker Desktop 已經啟動 |
| 埠號被占用 | 關掉其他占用的程式，或執行 `pnpm db:stop` 後再啟動 |
| 手機連不到 Supabase 或 FastAPI | 確認手機和電腦同一個 Wi-Fi；Windows 防火牆要允許該埠號；`.env` 的網址留空讓 App 自動抓 |
| FastAPI 手機連不到但電腦可以 | 要用 `pnpm api:dev`（聽 `0.0.0.0`），不要直接跑 `fastapi dev` |
| Expo Go 顯示 SDK 版本不相容 | 不要自己升級專案；通知負責人。Android 可從 expo.dev/go 安裝對應版本的 Expo Go |
| Expo Go 要求登入或打不開專案 | 確認 `npx expo login` 和手機 Expo Go 登入的是同一個帳號 |
| `pnpm` 版本不對 | 專案的 `packageManager` 會自動切換；不行的話 `npm i -g pnpm` 更新 |
| 換行符號讓整個檔案變成 diff | 專案有 `.gitattributes` 統一 LF；重新 clone 或執行 `git add --renormalize .` |
| `pnpm android` 卡在「Fetching Expo Go」很久 | 自動下載 Expo Go 卡住了。按 Ctrl+C 停掉，到 https://github.com/expo/expo-go-releases/releases 下載對應版本的 APK（SDK 58 → Expo-Go-58.0.6.apk），執行 `adb install -r <apk 路徑>` 安裝，再重新執行 `pnpm android` |
| 找不到 `adb` 指令 | Windows 的 PATH 裡如果寫成 `%ANDROID_HOME%platform-tools` 可能不會展開；改用完整路徑 `%LOCALAPPDATA%AndroidSdkplatform-toolsadb`，或把 PATH 改成實際路徑 |
| 拉下新的 migration 後 App 出錯 | 執行 `pnpm db:reset` 與 `pnpm db:types` |
| 資料庫想重來 | `pnpm db:reset` |
| 裝了 skill 但叫不出來 | 重開 Claude Code |
| Windows 上 git 出現 `Filename too long` | 在專案根目錄執行 `git config core.longpaths true` |
| `pnpm install` 出現 `ERR_PNPM_IGNORED_BUILDS` | pnpm 12 預設擋套件的 install script；由負責人在 `pnpm-workspace.yaml` 的 `allowBuilds` 決定允許或不允許，不要自己改 |
| App 一打開就顯示缺少 `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 還沒建立 `apps/mobile/.env`，見第 4 節第 4 步；改完 `.env` 要重開 `pnpm mobile` |

（驗收時組員遇到的新問題，補在這張表。）
