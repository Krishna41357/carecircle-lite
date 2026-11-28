from fastapi import FastAPI

from .routes.tasks import router

app = FastAPI(title="CareCircle Lite")
app.include_router(router)
