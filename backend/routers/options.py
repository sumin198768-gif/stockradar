from fastapi import APIRouter
from services.options_service import get_options

router = APIRouter()

@router.get("/{ticker}")
def options(ticker: str):
    return get_options(ticker.upper())
