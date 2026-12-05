/**
 * 決定 App 要連的服務網址（Supabase、FastAPI）。
 *
 * 1. `.env` 有填完整網址就用它（上雲時只改 `.env`）。
 * 2. 沒填就用 Expo dev server 所在電腦的 IP（`hostUri`）加上埠號，
 *    這樣手機在同一個 Wi-Fi 下就能連到開發者電腦。
 */
export interface ServiceUrlInput {
  explicitUrl: string | undefined;
  port: number;
  hostUri: string | null | undefined;
}

export function resolveServiceUrl({ explicitUrl, port, hostUri }: ServiceUrlInput): string {
  const trimmed = explicitUrl?.trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, '');
  }

  const host = extractHost(hostUri);
  if (!host) {
    throw new Error(
      `無法決定服務網址（埠號 ${port}）：.env 沒有填網址，也取不到 Expo dev server 的 IP。`,
    );
  }
  return `http://${host}:${port}`;
}

function extractHost(hostUri: string | null | undefined): string | null {
  const host = hostUri?.trim().split('/')[0]?.split(':')[0];
  return host ? host : null;
}
