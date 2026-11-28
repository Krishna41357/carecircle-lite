import os
from datetime import datetime
from time import perf_counter

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..schemas.assistant import AssistantQuestion
from ..services.assistant import build_context, stream_answer
from ..services.database import engine
from .timezone import resolve_timezone


router = APIRouter(tags=["assistant"])


@router.post("/assistant/stream")
def ask_assistant(data: AssistantQuestion):
    started = perf_counter()
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(503, "Set GROQ_API_KEY to enable the assistant.")
    now = datetime.now(resolve_timezone(data.tz))
    with Session(engine) as session:
        context = build_context(session, now)
    return StreamingResponse(
        stream_answer(data.question, context, started),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache"},
    )
