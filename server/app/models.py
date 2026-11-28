from datetime import datetime

from sqlalchemy import JSON, DateTime, ForeignKey, Text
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


class AssistantInteraction(Base):
    __tablename__ = "assistant_interactions"

    id: Mapped[int] = mapped_column(primary_key=True)
    question: Mapped[str] = mapped_column(Text)
    context: Mapped[dict] = mapped_column(JSON)
    answer: Mapped[str] = mapped_column(Text)
    latency_ms: Mapped[int]
