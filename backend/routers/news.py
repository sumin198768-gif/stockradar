from fastapi import APIRouter
from pydantic import BaseModel
from services.news_service import get_cached, translate, refresh_ticker, get_usage

router = APIRouter()

@router.get("/usage")
def usage():
    return get_usage()

@router.get("/{ticker}")
def news(ticker: str, market: str = "US"):
    items = get_cached(ticker.upper())
    if not items:
        refresh_ticker(ticker.upper(), market.upper())
        items = get_cached(ticker.upper())
    return {"ticker": ticker, "news": items}

@router.post("/{ticker}/refresh")
def refresh(ticker: str, market: str = "US"):
    refresh_ticker(ticker.upper(), market.upper())
    return {"ok": True}

class TranslateReq(BaseModel):
    news_id: int
    title:   str
    url:     str

@router.post("/translate/run")
def translate_news(req: TranslateReq):
    return translate(req.news_id, req.title, req.url)
