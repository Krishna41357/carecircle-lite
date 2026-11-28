from datetime import datetime
from time import perf_counter

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..models import AssistantInteraction
from ..schemas.assistant import AssistantQuestion
from ..services.assistant import build_answer, build_context, stream_answer
from ..services.database import get_session
from .timezone import resolve_timezone


router = APIRouter(tags=["assistant"])


@router.post("/assistant/stream")
def ask_assistant(data: AssistantQuestion, session: Session = Depends(get_session)):
    started = perf_counter()
    now = datetime.now(resolve_timezone(data.tz))
    context = build_context(session, now)
    answer = build_answer(data.question, context)
    session.add(AssistantInteraction(
        question=data.question,
        context=context,
        answer=answer,
        latency_ms=round((perf_counter() - started) * 1000),
    ))
    session.commit()
    return StreamingResponse(
        stream_answer(answer),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache"},
    )
