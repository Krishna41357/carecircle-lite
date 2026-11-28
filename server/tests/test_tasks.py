from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.models import Base, CareRecipient, CareTask, FamilyMember
from app.services.tasks import complete_task, group_today


NOW = datetime(2026, 11, 28, 9, tzinfo=timezone(timedelta(hours=5, minutes=30)))


def test_today_groups_carry_over_and_local_completions():
    yesterday = SimpleNamespace(status="pending", due_at=NOW - timedelta(days=1))
    later = SimpleNamespace(status="pending", due_at=NOW + timedelta(hours=1))
    tomorrow = SimpleNamespace(status="pending", due_at=NOW + timedelta(days=1))
    done = SimpleNamespace(status="done", completed_at=datetime(2026, 11, 27, 20, tzinfo=timezone.utc))

    assert group_today([yesterday, later, tomorrow, done], NOW) == {
        "overdue": [yesterday], "today": [later], "completed": [done],
    }


def test_overdue_starts_after_due_time():
    task = SimpleNamespace(status="pending", due_at=NOW.astimezone(timezone.utc))

    assert group_today([task], NOW)["today"] == [task]
    assert group_today([task], NOW + timedelta(microseconds=1))["overdue"] == [task]


def test_repeated_completion_keeps_original_member_and_time():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        session.add_all([CareRecipient(id=1, name="Parent"), FamilyMember(id=1, name="Ravi"),
                         FamilyMember(id=2, name="Meera")])
        session.add(CareTask(id=1, recipient_id=1, title="Call", due_at=NOW, status="pending"))
        session.commit()

        first = complete_task(session, 1, 1)
        original_time = first.completed_at
        repeated = complete_task(session, 1, 2)

        assert repeated.status == "done"
        assert repeated.completed_by == 1
        assert original_time is not None
        assert repeated.completed_at == original_time
