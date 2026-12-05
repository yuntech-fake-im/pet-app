"""從環境變數（與 services/api/.env）讀取設定。"""

from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    supabase_url: str = "http://127.0.0.1:54321"
    # 之後 AI 寫入 post_tags 時才需要；空殼階段允許沒設定
    supabase_secret_key: SecretStr | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
