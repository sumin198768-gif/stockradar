import { useState } from "react";
import { api } from "../utils/api.js";

export default function NewsCard({ news }) {
  const [summary, setSummary] = useState(news.summary_ko || null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const handleTranslate = async () => {
    if (summary) return;
    setLoading(true); setError(null);
    try {
      const res = await api.translateNews(news.id, news.title, news.url);
      if (res.error) setError(res.error);
      else setSummary(res.summary_ko);
    } catch {
      setError("번역 실패 — 서버 연결 확인");
    } finally {
      setLoading(false);
    }
  };

  const dateStr = news.published_at
    ? (() => { try { return new Date(news.published_at).toLocaleDateString("ko-KR", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } })()
    : "";

  return (
    <div className="bg-[#111318] border border-[#1e2330] hover:border-[#252c3a] rounded-xl p-4 transition-colors">
      {/* 제목 + 버튼 */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <a href={news.url} target="_blank" rel="noopener noreferrer"
            className="text-sm text-white hover:text-[#00d48a] transition-colors leading-snug block">
            {news.title}
          </a>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs text-[#4a5568]">{dateStr}</span>
            {summary && (
              <span className="text-[10px] px-1.5 py-0.5 bg-[#00d48a]/10 text-[#00d48a] border border-[#00d48a]/20 rounded">
                ✓ 번역완료
              </span>
            )}
          </div>
        </div>

        {!summary && (
          <button onClick={handleTranslate} disabled={loading}
            className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border transition-all ${
              loading
                ? "border-[#1e2330] text-[#4a5568] cursor-wait"
                : "border-[#00d48a]/30 text-[#00d48a] hover:bg-[#00d48a]/10 cursor-pointer"
            }`}>
            {loading
              ? <><span className="w-3 h-3 border border-[#00d48a] border-t-transparent rounded-full animate-spin" />번역 중…</>
              : <>◈ 번역·요약</>
            }
          </button>
        )}
      </div>

      {/* 번역 결과 */}
      {summary && (
        <div className="mt-3 pt-3 border-t border-[#1e2330]">
          <div className="text-[10px] text-[#4a5568] flex items-center gap-1.5 mb-2">
            <span className="text-[#00d48a]">◈</span> Claude AI 번역·요약
          </div>
          <div className="text-xs text-[#8892a4] leading-relaxed whitespace-pre-line
                          bg-[#0d1117] border border-[#1e2330] rounded-lg p-3">
            {summary}
          </div>
        </div>
      )}

      {/* 에러 */}
      {error && (
        <div className="mt-2 text-xs text-[#ff4d6a] bg-[#ff4d6a]/5 border border-[#ff4d6a]/20 rounded-lg px-3 py-2">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
