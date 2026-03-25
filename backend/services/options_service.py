"""
옵션 데이터 서비스 (미국 전용)
- Put/Call Ratio
- Max Pain
- 옵션 체인 요약
"""
import yfinance as yf
import pandas as pd
import numpy as np


def get_options(ticker: str) -> dict:
    try:
        t = yf.Ticker(ticker)
        exps = t.options
        if not exps:
            return {"error": "옵션 데이터 없음", "ticker": ticker}

        cur = float(t.history(period="1d")["Close"].iloc[-1])
        results = []

        for exp in exps[:4]:
            try:
                chain = t.option_chain(exp)
                calls, puts = chain.calls, chain.puts
                if calls.empty or puts.empty:
                    continue

                call_vol = int(calls["volume"].fillna(0).sum())
                put_vol  = int(puts["volume"].fillna(0).sum())
                pc_ratio = round(put_vol / max(call_vol, 1), 3)

                max_pain_price = _calc_max_pain(calls, puts)
                mp_chart       = _max_pain_chart(calls, puts, cur)

                calls_top = (calls.nlargest(5, "volume")
                             [["strike","volume","openInterest","impliedVolatility"]]
                             .fillna(0).to_dict("records"))
                puts_top  = (puts.nlargest(5, "volume")
                             [["strike","volume","openInterest","impliedVolatility"]]
                             .fillna(0).to_dict("records"))

                results.append({
                    "expiration":  exp,
                    "call_volume": call_vol,
                    "put_volume":  put_vol,
                    "pc_ratio":    pc_ratio,
                    "pc_signal":   "bearish" if pc_ratio > 1.2 else ("bullish" if pc_ratio < 0.7 else "neutral"),
                    "max_pain":    max_pain_price,
                    "max_pain_distance_pct": round((max_pain_price - cur) / cur * 100, 2) if cur else 0,
                    "calls_top":   calls_top,
                    "puts_top":    puts_top,
                    "max_pain_chart": mp_chart,
                })
            except Exception:
                continue

        return {
            "ticker": ticker,
            "current_price": cur,
            "expirations": list(exps[:6]),
            "data": results,
        }
    except Exception as e:
        return {"error": str(e), "ticker": ticker}


def _calc_max_pain(calls: pd.DataFrame, puts: pd.DataFrame) -> float:
    try:
        strikes = sorted(set(calls["strike"].tolist() + puts["strike"].tolist()))
        min_pain, mp = float("inf"), strikes[0]
        for s in strikes:
            cp = float(((s - calls.loc[calls["strike"] <= s, "strike"])
                       * calls.loc[calls["strike"] <= s, "openInterest"].fillna(0)).sum())
            pp = float(((puts.loc[puts["strike"] >= s, "strike"] - s)
                       * puts.loc[puts["strike"] >= s, "openInterest"].fillna(0)).sum())
            if cp + pp < min_pain:
                min_pain, mp = cp + pp, s
        return float(mp)
    except Exception:
        return 0.0


def _max_pain_chart(calls: pd.DataFrame, puts: pd.DataFrame, cur: float) -> dict:
    try:
        strikes = sorted(set(calls["strike"].tolist() + puts["strike"].tolist()))
        filtered = [s for s in strikes if cur * 0.7 <= s <= cur * 1.3] or strikes[:20]
        pain = []
        for s in filtered:
            cp = float(((s - calls.loc[calls["strike"] <= s, "strike"])
                       * calls.loc[calls["strike"] <= s, "openInterest"].fillna(0)).sum())
            pp = float(((puts.loc[puts["strike"] >= s, "strike"] - s)
                       * puts.loc[puts["strike"] >= s, "openInterest"].fillna(0)).sum())
            pain.append(round(cp + pp, 0))
        return {"strikes": filtered, "pain": pain, "current_price": cur}
    except Exception:
        return {"strikes": [], "pain": [], "current_price": cur}
