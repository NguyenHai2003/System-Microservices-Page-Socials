import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # Server
    APP_TITLE = os.getenv("APP_TITLE", "Unified Post Classifier & Moderation API")

    # DB
    RAW_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://USER:PASSWORD@HOST:5432/post_db?sslmode=require")
    DATABASE_URL = RAW_DATABASE_URL.replace("jdbc:postgresql://", "postgresql://") if RAW_DATABASE_URL.startswith("jdbc:") else RAW_DATABASE_URL
    DB_POOL_MIN = int(os.getenv("DB_POOL_MIN", "1"))
    DB_POOL_MAX = int(os.getenv("DB_POOL_MAX", "5"))

    # Classifier
    DEFAULT_THRESHOLD = float(os.getenv("THRESHOLD", "0.45"))
    DEFAULT_BATCH_SIZE = int(os.getenv("BATCH_SIZE", "50"))
    DEFAULT_USE_TITLE_WEIGHT = float(os.getenv("USE_TITLE_WEIGHT", "0.2"))

    # Moderation
    TEXT_MODEL_ID = os.getenv("TEXT_MODEL_ID", "unitary/toxic-bert")
    IMAGE_MODEL_ID = os.getenv("IMAGE_MODEL_ID", "Falconsai/nsfw_image_detection")
    WHISPER_MODEL_ID = os.getenv("WHISPER_MODEL", "base")
    ENABLE_TRANSLATION_FALLBACK = os.getenv("ENABLE_TRANSLATION_FALLBACK", "true").lower() == "true"
    VI_TO_EN_MODEL_ID = os.getenv("VI_TO_EN_MODEL_ID", "Helsinki-NLP/opus-mt-vi-en")

settings = Settings()
