from contextlib import asynccontextmanager

from fastapi import FastAPI

from .models import AssistantInteraction
from .routes.assistant import router as assistant_router
from .routes.tasks import router, today_router
from .services.database import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    AssistantInteraction.__table__.create(engine, checkfirst=True)
    yield


app = FastAPI(title="CareCircle Lite", lifespan=lifespan)
app.include_router(router)
app.include_router(today_router)
app.include_router(assistant_router)
