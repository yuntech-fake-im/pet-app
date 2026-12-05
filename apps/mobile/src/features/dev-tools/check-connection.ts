import { apiUrl, supabasePublishableKey, supabaseUrl } from '@/lib/config';

const TIMEOUT_MS = 5000;

export type CheckResult = { ok: true } | { ok: false; reason: string };

export async function checkSupabase(): Promise<CheckResult> {
  return checkEndpoint(`${supabaseUrl}/auth/v1/health`, {
    apikey: supabasePublishableKey,
  });
}

export async function checkApi(): Promise<CheckResult> {
  return checkEndpoint(`${apiUrl}/health`, {});
}

async function checkEndpoint(url: string, headers: Record<string, string>): Promise<CheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    return response.ok ? { ok: true } : { ok: false, reason: `HTTP ${response.status}（${url}）` };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, reason: `連不到 ${url}：${message}` };
  } finally {
    clearTimeout(timer);
  }
}
