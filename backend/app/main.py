from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, engine
from . import models
from .routes import router
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Convenience for the starter. Replace with Alembic migrations for production.
    Base.metadata.create_all(bind=engine)
    yield
app = FastAPI(title=settings.app_name, version="0.1.0", description="bdnews.pro newsroom and public news API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(router, prefix=settings.api_prefix)
@app.get("/health")
def health():
    return {"status":"ok","service":"bdnews.pro-api"}
