from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parents[2]  # backend/

class Settings(BaseSettings):
    gemini_api_key: str = ""
    upload_dir: Path = BASE_DIR / "uploads"

    class Config:
        env_file = BASE_DIR / ".env"
        extra = "ignore"

settings = Settings()
settings.upload_dir.mkdir(exist_ok=True)