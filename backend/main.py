"""
StockRadar — FastAPI 백엔드
실행: uvicorn main:app --reload --port 8000
"""
import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler

from services.database import init_db
from services.news_service import refresh_all
from routers import stocks, news, options, alerts

app = FastAPI(title="StockRadar API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stocks.router,  prefix="/api/stocks",  tags=["주가"])
app.include_router(news.router,    prefix="/api/news",    tags=["뉴스"])
app.include_router(options.router, prefix="/api/options", tags=["옵션"])
app.include_router(alerts.router,  prefix="/api/alerts",  tags=["알림"])

scheduler = BackgroundScheduler()
scheduler.add_job(refresh_all, "interval", minutes=30, id="news_refresh")

@app.on_event("startup")
async def startup():
    init_db()
    scheduler.start()
    print("🚀 StockRadar 서버 시작!")
    print("📖 API 문서: http://localhost:8000/docs")

@app.on_event("shutdown")
async def shutdown():
    scheduler.shutdown()

@app.get("/")
def root():
    return {"status": "ok", "message": "StockRadar API 가동 중", "docs": "/docs"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
