from pydantic import AwareDatetime, BaseModel, ConfigDict, PositiveInt, StringConstraints
from typing import Annotated


class TaskCreate(BaseModel):
    recipient_id: PositiveInt
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    due_at: AwareDatetime


class TaskComplete(BaseModel):
    member_id: PositiveInt


class TaskRead(TaskCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    completed_by: int | None
    completed_at: AwareDatetime | None
