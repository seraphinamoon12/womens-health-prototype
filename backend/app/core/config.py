import os
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, ConfigDict


def _split_csv(value: str | None) -> list[str]:
    if not value:
        return []
    return [item.strip() for item in value.split(",") if item.strip()]


class Settings(BaseModel):
    model_config = ConfigDict(frozen=True)

    app_name: str = "Women's Health Prototype Backend"
    app_version: str = "0.2.0"
    synthetic_cases_path: Path = Path(__file__).resolve().parents[3] / "src" / "data" / "synthetic_cases.json"
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]


DEFAULT_APP_NAME = "Women's Health Prototype Backend"
DEFAULT_APP_VERSION = "0.2.0"
DEFAULT_SYNTHETIC_CASES_PATH = Path(__file__).resolve().parents[3] / "src" / "data" / "synthetic_cases.json"
DEFAULT_ALLOWED_ORIGINS = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings(
        app_name=os.getenv("APP_NAME", DEFAULT_APP_NAME),
        app_version=os.getenv("APP_VERSION", DEFAULT_APP_VERSION),
        synthetic_cases_path=Path(os.getenv("SYNTHETIC_CASES_PATH", str(DEFAULT_SYNTHETIC_CASES_PATH))),
        allowed_origins=_split_csv(os.getenv("ALLOWED_ORIGINS")) or DEFAULT_ALLOWED_ORIGINS,
    )
