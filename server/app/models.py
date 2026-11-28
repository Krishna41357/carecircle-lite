from datetime import datetime

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class CareRecipient(Base):
    __tablename__ = "care_recipients"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


class FamilyMember(Base):
    __tablename__ = "family_members"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


class CareTask(Base):
    __tablename__ = "care_tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    recipient_id: Mapped[int] = mapped_column(ForeignKey("care_recipients.id"))
    title: Mapped[str]
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str]
    completed_by: Mapped[int | None] = mapped_column(ForeignKey("family_members.id"))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
