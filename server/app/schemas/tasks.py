from pydantic import AwareDatetime, BaseModel, ConfigDict, PositiveInt, StringConstraints
from typing import Annotated


class TaskUpdate(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    due_at: AwareDatetime


class TaskCreate(TaskUpdate):
    recipient_id: PositiveInt


class TaskComplete(BaseModel):
    member_id: PositiveInt


class TaskRead(TaskCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    completed_by: int | None
    completed_at: AwareDatetime | None


class TodayTasks(BaseModel):
    overdue: list[TaskRead]
    today: list[TaskRead]
    completed: list[TaskRead]
