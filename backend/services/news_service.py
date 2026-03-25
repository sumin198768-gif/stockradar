"""
뉴스 서비스
- Google News RSS 파싱
- Claude API 번역·요약 (클릭 시에만)
- DB 캐싱
"""
import feedparser, anthropic, os
from datetime import datetime
from services.database import get_db

KR_NAMES = {
    "005930": "삼성전자", "000660": "SK하이닉스", "035420": "NAVER",
    "051910": "LG화학",   "035720": "카카오",      "006400": "삼성SDI",
    "207940": "삼성바이오로직스", "005380": "현대차",
}


# ─────────────────────────────────────
# RSS 수집
# ─────────────────────────────────────

def fetch_rss(ticker: str, market: str, limit=10) -> list:
    try:
        if market == "US":
            q   = f"{ticker}+stock"
            url = f"https://news.google.com/rss/search?q={q}&hl=en&gl=US&ceid=US:en"
        else:
            name = KR_NAMES.get(ticker, ticker)
            q    = f"{name}+주식"
            url  = f"https://news.google.com/rss/search?q={q}&hl=ko&gl=KR&ceid=KR:ko"

        feed = feedparser.parse(url)
        return [
            {
                "ticker":       ticker,
                "title":        e.get("title", ""),
                "url":          e.get("link", ""),
                "published_at": e.get("published", ""),
            }
            for e in feed.entries[:limit]
        ]
    except Exception:
        return []


def refresh_ticker(ticker: str, market: str):
    items = fetch_rss(ticker, market)
    with get_db() as conn:
        for item in items:
            conn.execute(
                "INSERT OR IGNORE INTO news_cache (ticker,title,url,published_at) VALUES (?,?,?,?)",
                (item["ticker"], item["title"], item["url"], item["published_at"])
            )


def refresh_all():
    with get_db() as conn:
        rows = conn.execute("SELECT ticker,market FROM watchlist").fetchall()
    for r in rows:
        refresh_ticker(r["ticker"], r["market"])
    print(f"✅ 뉴스 갱신: {datetime.now():%Y-%m-%d %H:%M}")


def get_cached(ticker: str, limit=20) -> list:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id,title,url,published_at,summary_ko FROM news_cache "
            "WHERE ticker=? ORDER BY created_at DESC LIMIT ?",
            (ticker, limit)
        ).fetchall()
    return [dict(r) for r in rows]


# ─────────────────────────────────────
# Claude 번역·요약
# ─────────────────────────────────────

def translate(news_id: int, title: str, url: str) -> dict:
    # 캐시 확인
    with get_db() as conn:
        row = conn.execute(
            "SELECT summary_ko FROM news_cache WHERE id=? AND summary_ko IS NOT NULL",
            (news_id,)
        ).fetchone()
    if row:
        return {"summary_ko": row["summary_ko"], "cached": True}

    # Claude 호출
    api_key = os.getenv("ANTHROPIC_API_KEY", "")
    if not api_key:
        return {"error": "ANTHROPIC_API_KEY 환경변수 없음"}

    try:
        client = anthropic.Anthropic(api_key=api_key)
        msg = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=350,
            messages=[{"role": "user", "content":
                f"다음 뉴스 제목을 한국어로 번역하고 투자자 관점에서 3줄 요약해주세요.\n\n"
                f"제목: {title}\n\n"
                f"형식:\n[번역] 한국어 제목\n[요약]\n1. 핵심내용\n2. 투자 시사점\n3. 리스크/전망"
            }]
        )
        summary = msg.content[0].text

        # DB 저장 + 카운터
        ym = datetime.now().strftime("%Y-%m")
        with get_db() as conn:
            conn.execute(
                "UPDATE news_cache SET summary_ko=?, translated_at=CURRENT_TIMESTAMP WHERE id=?",
                (summary, news_id)
            )
            conn.execute(
                "INSERT INTO api_usage(year_month,call_count) VALUES(?,1) "
                "ON CONFLICT(year_month) DO UPDATE SET call_count=call_count+1",
                (ym,)
            )
        return {"summary_ko": summary, "cached": False}
    except Exception as e:
        return {"error": str(e)}


def get_usage() -> dict:
    ym = datetime.now().strftime("%Y-%m")
    with get_db() as conn:
        row = conn.execute(
            "SELECT call_count FROM api_usage WHERE year_month=?", (ym,)
        ).fetchone()
    return {"year_month": ym, "call_count": row["call_count"] if row else 0}
