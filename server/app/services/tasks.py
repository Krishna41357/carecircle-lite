from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import CareRecipient, CareTask
from ..schemas.tasks import TaskCreate, TaskUpdate


def list_tasks(session: Session):
    return session.scalars(select(CareTask).order_by(CareTask.due_at, CareTask.id)).all()


def group_today(tasks, now: datetime):
    groups = {"overdue": [], "today": [], "completed": []}
    for task in tasks:
        if task.status == "done":
            if task.completed_at and task.completed_at.astimezone(now.tzinfo).date() == now.date():
                groups["completed"].append(task)
        elif task.due_at < now:
            groups["overdue"].append(task)
        elif task.due_at.astimezone(now.tzinfo).date() == now.date():
            groups["today"].append(task)
    return groups


def update_task(session: Session, task_id: int, data: TaskUpdate):
    task = session.get(CareTask, task_id, with_for_update=True)
    if task is None:
        return None
    task.title = data.title
    task.due_at = data.due_at
    session.commit()
    session.refresh(task)
    return task


def create_task(session: Session, data: TaskCreate):
    if session.get(CareRecipient, data.recipient_id) is None:
        return None
    task = CareTask(**data.model_dump(), status="pending")
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def complete_task(session: Session, task_id: int, member_id: int):
    task = session.get(CareTask, task_id, with_for_update=True)
    if task is None:
        return None
    if task.status == "pending":
        task.status = "done"
        task.completed_by = member_id
        task.completed_at = datetime.now(timezone.utc)
    session.commit()
    session.refresh(task)
    return task
