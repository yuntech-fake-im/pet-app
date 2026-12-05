import Constants from 'expo-constants';

import { resolveServiceUrl } from './service-url';

const SUPABASE_PORT = 54321;
const API_PORT = 8000;

const hostUri = Constants.expoConfig?.hostUri;

// EXPO_PUBLIC_ 變數會被打包進 App：這裡只能放公開的值，絕對不能放 secret key。
// 必須寫成 process.env.EXPO_PUBLIC_XXX 的完整形式，Expo 才會在打包時替換。
export const supabaseUrl = resolveServiceUrl({
  explicitUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  port: SUPABASE_PORT,
  hostUri,
});

export const apiUrl = resolveServiceUrl({
  explicitUrl: process.env.EXPO_PUBLIC_API_URL,
  port: API_PORT,
  hostUri,
});

export const supabasePublishableKey = requireEnv(
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

function requireEnv(name: string, value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(`缺少環境變數 ${name}，請照 docs/setup.md 建立 apps/mobile/.env。`);
  }
  return value.trim();
}
