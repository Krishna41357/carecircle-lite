import asyncio
import json
import re

from ..schemas.tasks import TodayTasks
from .tasks import group_today, list_tasks


GROUPS = {
    "overdue": "Overdue",
    "today": "Still due today",
    "completed": "Completed today",
}


def build_context(session, now):
    groups = TodayTasks.model_validate(group_today(list_tasks(session), now))
    return {"as_of": now.isoformat(), **groups.model_dump(mode="json")}


def build_answer(question, context):
    words = set(re.findall(r"[a-z]+", question.lower()))
    selected = [
        group for group, keywords in {
            "overdue": {"overdue", "late", "missed"},
            "today": {"due", "pending", "upcoming", "next", "remaining"},
            "completed": {"done", "completed", "finished"},
        }.items() if words & keywords
    ]
    lines = []
    for group in selected or GROUPS:
        entries = context[group]
        titles = ", ".join(task["title"] for task in entries)
        lines.append(f"{GROUPS[group]} ({len(entries)}): {titles or 'none'}.")
    if not selected:
        lines.insert(0, "Here is the current care task summary.")
    return "\n".join(lines)


async def stream_answer(answer):
    for chunk in re.findall(r"\S+\s*", answer):
        yield f"event: delta\ndata: {json.dumps(chunk)}\n\n"
        await asyncio.sleep(0.025)
    yield "event: done\ndata: {}\n\n"
