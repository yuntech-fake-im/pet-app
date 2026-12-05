// 一個指令啟動整套開發環境：Supabase → FastAPI（背景）→ Expo（前景）。
//   pnpm dev             Expo 顯示 QR code，手機用 Expo Go 掃
//   pnpm dev --android   直接在 Android 模擬器開啟
// Expo 直接接在終端機上，QR code 與快捷鍵（a、r、j…）照常可用；
// 關掉 Expo（Ctrl+C）時，FastAPI 會一起關掉。Supabase 會留在背景，要關用 pnpm db:stop。
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';

const isWindows = process.platform === 'win32';
const expoArgs = process.argv.slice(2);

function run(command, args, options) {
  return spawn(command, args, { shell: isWindows, ...options });
}

function startSupabase() {
  console.log('[dev] 啟動 Supabase（已經在跑會直接略過）…');
  const result = spawnSync('pnpm', ['db:start'], { shell: isWindows, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error('[dev] Supabase 啟動失敗：請確認 Docker Desktop 已經開啟。');
    process.exit(result.status ?? 1);
  }
}

function startApi() {
  const api = run('pnpm', ['api:dev'], { stdio: ['ignore', 'pipe', 'pipe'], detached: !isWindows });
  for (const stream of [api.stdout, api.stderr]) {
    createInterface({ input: stream }).on('line', (line) => console.log(`[api] ${line}`));
  }
  api.on('exit', (code) => {
    if (code !== null && code !== 0) console.error(`[dev] FastAPI 結束了（exit ${code}）`);
  });
  return api;
}

function stopTree(child) {
  if (child.exitCode !== null || child.pid === undefined) return;
  if (isWindows) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      // 已經結束
    }
  }
}

startSupabase();
const api = startApi();
const expo = run('pnpm', ['--filter', 'mobile', 'exec', 'expo', 'start', ...expoArgs], {
  stdio: 'inherit',
});

const shutdown = () => stopTree(api);
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
expo.on('exit', (code) => {
  shutdown();
  process.exit(code ?? 0);
});
