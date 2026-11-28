import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "SPONSORIQ"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Database
    _DEFAULT_DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sponsoriq.db")
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{_DEFAULT_DB_PATH.replace(os.sep, '/')}")
    
    # Groq AI
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")
    
    # Event Metadata
    EVENT_NAME: str = "Fugacity 2026"
    CURRENCY: str = "INR"
    TIMEZONE: str = "Asia/Kolkata"

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
