from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .config import settings
from .database import SessionLocal
from .permissions import seed_permissions
from .routes import router
@asynccontextmanager
async def lifespan(app:FastAPI):
    Path(settings.media_dir).mkdir(parents=True,exist_ok=True)
    with SessionLocal() as db: seed_permissions(db)
    yield
app=FastAPI(title=settings.app_name,version="0.2.0",description="bdnews.pro newsroom and public news API",lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
app.include_router(router,prefix=settings.api_prefix)
Path(settings.media_dir).mkdir(parents=True,exist_ok=True)
app.mount(settings.media_public_path,StaticFiles(directory=settings.media_dir),name="media")
@app.get("/health")
def health(): return {"status":"ok","service":"bdnews.pro-api"}
