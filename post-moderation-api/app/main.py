from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.lifespan import lifespan
from app.routers import classifier, moderation

app = FastAPI(title=settings.APP_TITLE, lifespan=lifespan)

# static UI for moderation
app.mount("/static", StaticFiles(directory="static"), name="static")

# routers
app.include_router(classifier.router)
app.include_router(moderation.router)

@app.get("/health")
def health_root():
    return {"status": "ok", "message": "service ready"}
