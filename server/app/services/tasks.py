from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import CareRecipient, CareTask, FamilyMember
from ..schemas.tasks import TaskCreate


def list_tasks(session: Session):
    return session.scalars(select(CareTask).order_by(CareTask.due_at, CareTask.id)).all()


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
