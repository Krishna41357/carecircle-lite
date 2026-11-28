import asyncio
import json
from time import perf_counter

from langchain_core.messages import AIMessageChunk
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.models import AssistantInteraction


def test_stream_uses_task_context_and_logs_the_complete_answer(monkeypatch, tmp_path):
    monkeypatch.setenv("DATABASE_URL", "sqlite://")
    from app.services import assistant

    database = create_engine(f"sqlite:///{(tmp_path / 'assistant.db').as_posix()}")
    AssistantInteraction.__table__.create(database)
    monkeypatch.setattr(assistant, "engine", database)
    context = {"groups": {"completed": [{"title": "Morning task", "completed_by": "Ravi"}]}}
    question = "Who finished the morning task?"

    class FakeGroq:
        def __init__(self, **settings):
            assert settings["model"]

        async def astream(self, messages):
            assert messages[0][0] == "system"
            assert messages[1][0] == "human"
            assert json.loads(messages[1][1]) == {"question": question, "care_tasks": context}
            yield AIMessageChunk(content="Ravi ")
            yield AIMessageChunk(content="completed it.")

    monkeypatch.setattr(assistant, "ChatGroq", FakeGroq)

    async def collect():
        return [frame async for frame in assistant.stream_answer(question, context, perf_counter())]

    assert asyncio.run(collect()) == [
        'event: delta\ndata: "Ravi "\n\n',
        'event: delta\ndata: "completed it."\n\n',
        "event: done\ndata: {}\n\n",
    ]
    with Session(database) as session:
        entry = session.scalars(select(AssistantInteraction)).one()
        assert entry.question == question
        assert entry.context == context
        assert entry.answer == "Ravi completed it."
        assert entry.latency_ms >= 0
    database.dispose()
