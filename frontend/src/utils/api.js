const BASE = import.meta.env.VITE_API_URL || "/api";

async function req(path, opts = {}) {
  const r = await fetch(BASE + path, opts);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

function post(path, body) {
  return req(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const api = {
  // 관심 종목
  getWatchlist:      ()             => req("/stocks/watchlist"),
  addWatchlist:      (t, m, n)      => post(`/stocks/watchlist?ticker=${t}&market=${m}&name=${encodeURIComponent(n)}`, {}),
  removeWatchlist:   (t)            => req(`/stocks/watchlist/${t}`, { method: "DELETE" }),

  // 주가
  getInfo:           (t, m)         => req(`/stocks/${t}/info?market=${m}`),
  getTech:           (t, m)         => req(`/stocks/${t}/tech?market=${m}`),

  // 옵션
  getOptions:        (t)            => req(`/options/${t}`),

  // 뉴스
  getNews:           (t, m)         => req(`/news/${t}?market=${m}`),
  translateNews:     (id, title, url) => post("/news/translate/run", { news_id: id, title, url }),
  getUsage:          ()             => req("/news/usage"),

  // 알림
  getAlertSettings:  ()             => req("/alerts/settings"),
  createAlert:       (body)         => post("/alerts/settings", body),
  toggleAlert:       (id)           => req(`/alerts/settings/${id}/toggle`, { method: "PATCH" }),
  deleteAlert:       (id)           => req(`/alerts/settings/${id}`, { method: "DELETE" }),
  getAlertHistory:   ()             => req("/alerts/history"),
};
