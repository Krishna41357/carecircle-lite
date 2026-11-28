from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..models import FamilyMember
from ..schemas.tasks import TaskComplete, TaskCreate, TaskRead
from ..services import tasks
from ..services.database import get_session

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead])
def list_tasks(session: Session = Depends(get_session)):
    return tasks.list_tasks(session)


@router.post("", response_model=TaskRead, status_code=201)
def create_task(data: TaskCreate, session: Session = Depends(get_session)):
    task = tasks.create_task(session, data)
    if task is None:
        raise HTTPException(404, "Care recipient not found")
    return task


@router.post("/{task_id}/complete", response_model=TaskRead)
def complete_task(task_id: int, data: TaskComplete, session: Session = Depends(get_session)):
    if session.get(FamilyMember, data.member_id) is None:
        raise HTTPException(404, "Family member not found")
    task = tasks.complete_task(session, task_id, data.member_id)
    if task is None:
        raise HTTPException(404, "Task not found")
    return task
