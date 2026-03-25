"""
주가 데이터 서비스
- 미국: yfinance  (장 마감 후에도 최근 데이터 유지)
- 한국: pykrx
- 기술적 지표: RSI, MA, MACD, 볼린저밴드
- 캐시: info 5분 / tech 30분
"""
import warnings, time
warnings.filterwarnings("ignore")

# ── 인메모리 캐시 ──────────────────────────────
_CACHE: dict = {}

def _get(key):
    it = _CACHE.get(key)
    return it["v"] if it and time.time() < it["e"] else None

def _set(key, val, ttl):
    _CACHE[key] = {"v": val, "e": time.time() + ttl}
# ───────────────────────────────────────────────

import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

try:
    from pykrx import stock as krx
    PYKRX_OK = True
except Exception:
    PYKRX_OK = False
    print("⚠️  pykrx 미설치 — 한국 주식 제한됨")


# ────────────────────────────────────────────────────────────
# 공통 지표 계산
# ────────────────────────────────────────────────────────────

def _rsi(s: pd.Series, p=14) -> float:
    if len(s) < p + 1:
        return 50.0
    d = s.diff().dropna()
    g = d.clip(lower=0).rolling(p).mean()
    l = (-d.clip(upper=0)).rolling(p).mean()
    rs = g / l.replace(0, np.nan)
    v = (100 - 100 / (1 + rs)).iloc[-1]
    return round(float(v), 1) if not np.isnan(v) else 50.0

def _macd(s: pd.Series):
    e12 = s.ewm(span=12, adjust=False).mean()
    e26 = s.ewm(span=26, adjust=False).mean()
    m   = e12 - e26
    sig = m.ewm(span=9, adjust=False).mean()
    return m.iloc[-1], sig.iloc[-1], (m - sig).iloc[-1]

def _bb(s: pd.Series, p=20):
    mid = s.rolling(p).mean()
    std = s.rolling(p).std()
    return (mid + 2*std).iloc[-1], mid.iloc[-1], (mid - 2*std).iloc[-1]

def _safe(v):
    if v is None or (isinstance(v, float) and np.isnan(v)):
        return None
    return round(float(v), 4)

def _build_tech(close: pd.Series, market: str, ticker: str, n=120) -> dict:
    rsi_val = _rsi(close)
    ma5  = float(close.rolling(5).mean().iloc[-1])
    ma20 = float(close.rolling(20).mean().iloc[-1])
    ma60 = float(close.rolling(60).mean().iloc[-1]) if len(close) >= 60 else None
    ma120= float(close.rolling(120).mean().iloc[-1]) if len(close) >= 120 else None

    prev_ma5  = float(close.rolling(5).mean().iloc[-2])  if len(close) >= 6  else ma5
    prev_ma20 = float(close.rolling(20).mean().iloc[-2]) if len(close) >= 21 else ma20

    macd_v, sig_v, hist_v = _macd(close)
    bbu, bbm, bbl = _bb(close)

    # 차트용 슬라이스
    sl = close.iloc[-n:]
    dates = [str(d)[:10] for d in sl.index]

    def series_list(s: pd.Series):
        return [_safe(v) for v in s.iloc[-n:]]

    return {
        "rsi": rsi_val,
        "rsi_signal": "overbought" if rsi_val > 70 else ("oversold" if rsi_val < 30 else "neutral"),
        "ma5":  _safe(ma5),
        "ma20": _safe(ma20),
        "ma60": _safe(ma60),
        "ma120":_safe(ma120),
        "golden_cross": bool(ma5 > ma20 and prev_ma5 <= prev_ma20),
        "dead_cross":   bool(ma5 < ma20 and prev_ma5 >= prev_ma20),
        "macd":         _safe(macd_v),
        "macd_signal":  _safe(sig_v),
        "macd_hist":    _safe(hist_v),
        "bb_upper":     _safe(bbu),
        "bb_mid":       _safe(bbm),
        "bb_lower":     _safe(bbl),
        "chart": {
            "dates":    dates,
            "close":    series_list(close),
            "ma5":      series_list(close.rolling(5).mean()),
            "ma20":     series_list(close.rolling(20).mean()),
            "ma60":     series_list(close.rolling(60).mean()),
            "bb_upper": series_list((close.rolling(20).mean() + 2*close.rolling(20).std())),
            "bb_lower": series_list((close.rolling(20).mean() - 2*close.rolling(20).std())),
        }
    }


# ────────────────────────────────────────────────────────────
# 미국 주식
# ────────────────────────────────────────────────────────────

def get_us_info(ticker: str) -> dict:
    cached = _get(f"us_info_{ticker}")
    if cached: return cached
    try:
        t = yf.Ticker(ticker)
        info = t.info or {}
        hist = t.history(period="5d")  # 5일치 → 장 마감 후에도 최근값 보장
        if hist.empty:
            return {"error": "데이터 없음", "ticker": ticker}

        cur  = float(hist["Close"].iloc[-1])
        prev = float(hist["Close"].iloc[-2]) if len(hist) > 1 else cur
        chg  = (cur - prev) / prev * 100

        vol     = info.get("volume") or 0
        avg_vol = info.get("averageVolume") or 1

        return {
            "ticker": ticker, "market": "US",
            "name":   info.get("longName") or info.get("shortName") or ticker,
            "currency": "USD",
            "current_price":   round(cur, 2),
            "change_pct":      round(chg, 2),
            "prev_close":      round(prev, 2),
            "volume":          int(vol),
            "avg_volume":      int(avg_vol),
            "market_cap":      info.get("marketCap"),
            "52w_high":        info.get("fiftyTwoWeekHigh"),
            "52w_low":         info.get("fiftyTwoWeekLow"),
            "per":             _safe(info.get("trailingPE")),
            "pbr":             _safe(info.get("priceToBook")),
            "eps":             _safe(info.get("trailingEps")),
            "roe":             _safe(info.get("returnOnEquity")),
            "dividend_yield":  _safe(info.get("dividendYield")),
            "is_52w_high":     cur >= (info.get("fiftyTwoWeekHigh") or float("inf")) * 0.99,
            "is_52w_low":      cur <= (info.get("fiftyTwoWeekLow")  or 0) * 1.01,
            "volume_surge":    vol / avg_vol >= 3.0,
        }
        _set(f"us_info_{ticker}", result, 300)  # 5분 캐시
        return result
    except Exception as e:
        return {"error": str(e), "ticker": ticker}


def get_us_tech(ticker: str) -> dict:
    cached = _get(f"us_tech_{ticker}")
    if cached: return cached
    try:
        hist = yf.Ticker(ticker).history(period="1y")
        if hist.empty or len(hist) < 30:
            return {"error": "데이터 부족", "ticker": ticker}
        close = hist["Close"].dropna()
        result = _build_tech(close, "US", ticker)

        # 캔들 데이터 추가
        n = min(120, len(hist))
        result["chart"].update({
            "open":   [_safe(v) for v in hist["Open"].iloc[-n:]],
            "high":   [_safe(v) for v in hist["High"].iloc[-n:]],
            "low":    [_safe(v) for v in hist["Low"].iloc[-n:]],
            "volume": [int(v)   for v in hist["Volume"].iloc[-n:]],
        })
        result["ticker"] = ticker
        _set(f"us_tech_{ticker}", result, 1800)  # 30분 캐시
        return result
    except Exception as e:
        return {"error": str(e), "ticker": ticker}


# ────────────────────────────────────────────────────────────
# 한국 주식
# ────────────────────────────────────────────────────────────

def get_kr_info(ticker: str) -> dict:
    cached = _get(f"kr_info_{ticker}")
    if cached: return cached
    if not PYKRX_OK:
        return {"error": "pykrx 미설치", "ticker": ticker}
    try:
        today = datetime.now().strftime("%Y%m%d")
        ago5  = (datetime.now() - timedelta(days=7)).strftime("%Y%m%d")
        df = krx.get_market_ohlcv_by_date(ago5, today, ticker)
        if df.empty:
            return {"error": "데이터 없음", "ticker": ticker}

        cur  = float(df["종가"].iloc[-1])
        prev = float(df["종가"].iloc[-2]) if len(df) > 1 else cur
        chg  = (cur - prev) / prev * 100
        vol  = int(df["거래량"].iloc[-1])
        avg_vol = int(df["거래량"].mean()) or 1

        # 52주
        ago365 = (datetime.now() - timedelta(days=365)).strftime("%Y%m%d")
        yr = krx.get_market_ohlcv_by_date(ago365, today, ticker)
        h52 = float(yr["고가"].max())  if not yr.empty else cur
        l52 = float(yr["저가"].min())  if not yr.empty else cur

        # 기본 재무
        try:
            fund = krx.get_market_fundamental_by_date(ago5, today, ticker)
            per = _safe(fund["PER"].iloc[-1])  if not fund.empty else None
            pbr = _safe(fund["PBR"].iloc[-1])  if not fund.empty else None
        except Exception:
            per = pbr = None

        name = krx.get_market_ticker_name(ticker) or ticker

        return {
            "ticker": ticker, "market": "KR",
            "name": name, "currency": "KRW",
            "current_price": cur,
            "change_pct":    round(chg, 2),
            "prev_close":    prev,
            "volume":        vol,
            "avg_volume":    avg_vol,
            "52w_high":      h52,
            "52w_low":       l52,
            "per": per, "pbr": pbr,
            "is_52w_high":   cur >= h52 * 0.99,
            "is_52w_low":    cur <= l52 * 1.01,
            "volume_surge":  vol / avg_vol >= 3.0,
        }
        _set(f"kr_info_{ticker}", result, 300)
        return result
    except Exception as e:
        return {"error": str(e), "ticker": ticker}


def get_kr_tech(ticker: str) -> dict:
    cached = _get(f"kr_tech_{ticker}")
    if cached: return cached
    if not PYKRX_OK:
        return {"error": "pykrx 미설치", "ticker": ticker}
    try:
        today  = datetime.now().strftime("%Y%m%d")
        ago365 = (datetime.now() - timedelta(days=400)).strftime("%Y%m%d")
        df = krx.get_market_ohlcv_by_date(ago365, today, ticker)
        if df.empty or len(df) < 30:
            return {"error": "데이터 부족", "ticker": ticker}

        close = df["종가"].astype(float)
        result = _build_tech(close, "KR", ticker)

        n = min(120, len(df))
        result["chart"].update({
            "open":   [float(v) for v in df["시가"].iloc[-n:]],
            "high":   [float(v) for v in df["고가"].iloc[-n:]],
            "low":    [float(v) for v in df["저가"].iloc[-n:]],
            "volume": [int(v)   for v in df["거래량"].iloc[-n:]],
        })
        result["ticker"] = ticker
        _set(f"kr_tech_{ticker}", result, 1800)
        return result
    except Exception as e:
        return {"error": str(e), "ticker": ticker}


# ────────────────────────────────────────────────────────────
# 공통 디스패처
# ────────────────────────────────────────────────────────────

def get_info(ticker: str, market: str) -> dict:
    return get_us_info(ticker) if market == "US" else get_kr_info(ticker)

def get_tech(ticker: str, market: str) -> dict:
    return get_us_tech(ticker) if market == "US" else get_kr_tech(ticker)
