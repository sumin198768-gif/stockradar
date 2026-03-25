from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.database import get_db

router = APIRouter()

class AlertIn(BaseModel):
    ticker:     str
    alert_type: str
    threshold:  Optional[float] = None
    enabled:    bool = True

@router.get("/settings")
def get_settings():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM alert_settings ORDER BY ticker").fetchall()
    return [dict(r) for r in rows]

@router.post("/settings")
def create_setting(a: AlertIn):
    with get_db() as conn:
        conn.execute(
            "INSERT INTO alert_settings(ticker,alert_type,threshold,enabled) VALUES(?,?,?,?)",
            (a.ticker.upper(), a.alert_type, a.threshold, int(a.enabled))
        )
    return {"ok": True}

@router.patch("/settings/{aid}/toggle")
def toggle(aid: int):
    with get_db() as conn:
        conn.execute(
            "UPDATE alert_settings SET enabled=1-enabled WHERE id=?", (aid,)
        )
    return {"ok": True}

@router.delete("/settings/{aid}")
def delete_setting(aid: int):
    with get_db() as conn:
        conn.execute("DELETE FROM alert_settings WHERE id=?", (aid,))
    return {"ok": True}

@router.get("/history")
def history(limit: int = 100):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM alert_history ORDER BY triggered_at DESC LIMIT ?", (limit,)
        ).fetchall()
    return [dict(r) for r in rows]
