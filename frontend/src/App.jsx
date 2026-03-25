import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard.jsx";
import StockDetail from "./pages/StockDetail.jsx";
import AlertsPage from "./pages/AlertsPage.jsx";
import { api } from "./utils/api.js";

export default function App() {
  const [page, setPage]       = useState("dashboard");
  const [detail, setDetail]   = useState(null); // {ticker, market}

  const goDetail = (ticker, market) => { setDetail({ ticker, market }); setPage("detail"); };
  const goBack   = ()               => { setPage("dashboard"); };

  return (
    <div className="min-h-screen">
      {/* ── 네비게이션 ── */}
      <nav className="sticky top-0 z-50 border-b border-[#1e2330] bg-[#0a0c0f]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between h-14">
          {/* 로고 */}
          <button onClick={() => setPage("dashboard")}
            className="flex items-center gap-2.5 font-mono text-sm font-medium text-white hover:text-[#00d48a] transition-colors">
            <span className="w-7 h-7 bg-[#00d48a] flex items-center justify-center text-black text-xs font-bold"
              style={{ clipPath: "polygon(50% 0%,100% 38%,82% 100%,18% 100%,0% 38%)" }}>
              ◈
            </span>
            StockRadar
          </button>

          {/* 탭 */}
          <div className="flex items-center gap-1">
            {[
              { id: "dashboard", label: "대시보드" },
              { id: "alerts",    label: "알림 설정" },
              { id: "history",   label: "히스토리"  },
            ].map(t => (
              <button key={t.id} onClick={() => setPage(t.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  page === t.id
                    ? "bg-[#00d48a]/10 text-[#00d48a] border border-[#00d48a]/20"
                    : "text-[#8892a4] hover:text-white"
                }`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── 페이지 ── */}
      <main className="max-w-7xl mx-auto px-5 py-6">
        {page === "dashboard" && <Dashboard onSelect={goDetail} />}
        {page === "detail"    && detail && <StockDetail ticker={detail.ticker} market={detail.market} onBack={goBack} />}
        {page === "alerts"    && <AlertsPage />}
        {page === "history"   && <HistoryPage />}
      </main>
    </div>
  );
}

/* 히스토리 페이지 (인라인) */

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAlertHistory()
      .then(setHistory)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <h2 className="text-lg font-semibold text-white mb-4">알림 히스토리</h2>
      {history.length === 0
        ? <Empty icon="📋" title="감지된 이벤트가 없습니다" sub="알림 조건이 충족되면 여기에 기록됩니다" />
        : (
          <div className="space-y-2">
            {history.map(h => (
              <div key={h.id} className="flex items-start gap-3 bg-[#111318] border border-[#1e2330] rounded-xl px-4 py-3">
                <span className="text-[#f5a623] mt-0.5 flex-shrink-0">⚡</span>
                <div>
                  <div className="text-sm text-white">
                    <span className="font-mono font-medium">{h.ticker}</span>
                    <span className="text-[#8892a4] ml-2">{h.message}</span>
                  </div>
                  <div className="text-xs text-[#4a5568] mt-0.5">
                    {new Date(h.triggered_at).toLocaleString("ko-KR")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-6 h-6 border-2 border-[#1e2330] border-t-[#00d48a] rounded-full animate-spin" />
    </div>
  );
}

export function Empty({ icon, title, sub }) {
  return (
    <div className="text-center py-20 text-[#4a5568]">
      <div className="text-5xl mb-3 opacity-40">{icon}</div>
      <div className="text-lg text-[#8892a4] mb-1">{title}</div>
      {sub && <p className="text-sm">{sub}</p>}
    </div>
  );
}
