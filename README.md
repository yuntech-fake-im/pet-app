# pet-app

以照片為主的寵物社群 App（Expo + Supabase + FastAPI）。

- 專案總覽與技術選型：[plan.md](plan.md)
- **環境安裝與把專案跑起來**：[docs/setup.md](docs/setup.md)
- 工作原則與程式規範：[CLAUDE.md](CLAUDE.md)

## 常用指令（在根目錄執行）

| 指令 | 用途 |
|---|---|
| **`pnpm dev`** | **一次啟動全部**：Supabase → FastAPI → Expo（顯示 QR code）。Ctrl+C 會關掉 Expo 和 FastAPI，Supabase 留在背景 |
| **`pnpm dev:android`** | 同上，並直接在 Android 模擬器開啟 App |
| `pnpm db:start` / `pnpm db:stop` | 啟動／停止本機 Supabase（需要 Docker Desktop） |
| `pnpm db:reset` | 重建資料庫，套用 migration 與 seed |
| `pnpm db:types` | 產生 `apps/mobile/src/lib/database.types.ts` |
| `pnpm api:dev` | 啟動 FastAPI |
| `pnpm mobile` | 啟動 Expo |
