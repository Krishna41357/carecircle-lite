from datetime import timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import HTTPException


def resolve_timezone(name: str):
    try:
        return timezone.utc if name == "UTC" else ZoneInfo(name)
    except (ValueError, ZoneInfoNotFoundError):
        raise HTTPException(422, "Unknown time zone") from None
