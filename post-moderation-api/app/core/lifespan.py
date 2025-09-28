from contextlib import asynccontextmanager

from app.core.logging import configure_logging
from app.core.config import settings
from app.db.pool import init_pool, close_pool, run_sql_all
from app.ml import zero_shot as z
# moderation models are lazy-loaded, no need to preload

log = configure_logging("lifespan")

@asynccontextmanager
async def lifespan(app):
    # startup
    init_pool(settings.DATABASE_URL, settings.DB_POOL_MIN, settings.DB_POOL_MAX)

    # Warmup DB + info logs
    try:
        info = run_sql_all("SELECT current_database(), current_user;")
        log.info(f"DB connected: {info[0] if info else None}")
    except Exception as e:
        log.error(f"DB warmup failed: {e}")
        raise

    # Classifier: ensure table + labels + model
    z.ensure_post_type_table()
    z.load_labels()
    z.load_model()
    log.info("Zero-shot classifier ready")

    yield

    # shutdown
    close_pool()
    log.info("DB pool closed")
