from fastapi import APIRouter
from services.stock_service import get_info, get_tech
from services.database import get_db

router = APIRouter()

@router.get("/watchlist")
def watchlist():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM watchlist ORDER BY market,ticker").fetchall()
    return [dict(r) for r in rows]

@router.post("/watchlist")
def add_watchlist(ticker: str, market: str, name: str = ""):
    with get_db() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO watchlist(ticker,name,market) VALUES(?,?,?)",
            (ticker.upper(), name, market.upper())
        )
    return {"ok": True}

@router.delete("/watchlist/{ticker}")
def del_watchlist(ticker: str):
    with get_db() as conn:
        conn.execute("DELETE FROM watchlist WHERE ticker=?", (ticker.upper(),))
    return {"ok": True}

@router.get("/{ticker}/info")
def stock_info(ticker: str, market: str = "US"):
    return get_info(ticker.upper(), market.upper())

@router.get("/{ticker}/tech")
def stock_tech(ticker: str, market: str = "US"):
    return get_tech(ticker.upper(), market.upper())
