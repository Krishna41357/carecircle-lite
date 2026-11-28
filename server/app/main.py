from fastapi import FastAPI

from .routes.tasks import router, today_router

app = FastAPI(title="CareCircle Lite")
app.include_router(router)
app.include_router(today_router)
