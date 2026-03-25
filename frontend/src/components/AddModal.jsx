import { useState } from "react";

const QUICK_US = ["AAPL","NVDA","TSLA","MSFT","AMZN","META","GOOGL","AMD","NFLX","PLTR"];
const QUICK_KR = [
  {t:"005930",n:"삼성전자"},{t:"000660",n:"SK하이닉스"},
  {t:"035420",n:"NAVER"},{t:"035720",n:"카카오"},{t:"051910",n:"LG화학"},
  {t:"005380",n:"현대차"},{t:"006400",n:"삼성SDI"},
];

export default function AddModal({ onAdd, onClose }) {
  const [market, setMarket] = useState("US");
  const [ticker, setTicker] = useState("");
  const [name,   setName]   = useState("");
  const [loading,setLoading]= useState(false);

  const selectQuick = (t, n = "") => { setTicker(t); setName(n); };
  const handleAdd = async () => {
    if (!ticker.trim()) return;
    setLoading(true);
    try { await onAdd(ticker.trim().toUpperCase(), market, name); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 px-4"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-[#111318] border border-[#252c3a] rounded-2xl p-6 w-full max-w-md">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-white">종목 추가</h2>
          <button onClick={onClose} className="text-[#4a5568] hover:text-white text-xl transition-colors">×</button>
        </div>

        {/* 시장 탭 */}
        <div className="flex gap-1 p-1 bg-[#0d1117] rounded-lg mb-4">
          {[["US","🇺🇸 미국"],["KR","🇰🇷 한국"]].map(([m, label]) => (
            <button key={m} onClick={() => { setMarket(m); setTicker(""); setName(""); }}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                market === m ? "bg-[#00d48a] text-black" : "text-[#8892a4] hover:text-white"
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* 인기 종목 */}
        <div className="text-xs text-[#4a5568] mb-2">인기 종목</div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {market === "US"
            ? QUICK_US.map(t => (
                <button key={t} onClick={() => selectQuick(t)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors ${
                    ticker === t
                      ? "bg-[#00d48a]/10 border border-[#00d48a]/40 text-[#00d48a]"
                      : "bg-[#0d1117] border border-[#1e2330] text-[#8892a4] hover:text-white"
                  }`}>{t}</button>
              ))
            : QUICK_KR.map(({ t, n }) => (
                <button key={t} onClick={() => selectQuick(t, n)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                    ticker === t
                      ? "bg-[#00d48a]/10 border border-[#00d48a]/40 text-[#00d48a]"
                      : "bg-[#0d1117] border border-[#1e2330] text-[#8892a4] hover:text-white"
                  }`}>{n}</button>
              ))
          }
        </div>

        {/* 입력 */}
        <div className="space-y-3 mb-5">
          <div>
            <label className="text-xs text-[#8892a4] block mb-1">
              {market === "US" ? "티커 심볼 (예: AAPL)" : "종목코드 6자리 (예: 005930)"}
            </label>
            <input value={ticker} onChange={e => setTicker(e.target.value.toUpperCase())}
              placeholder={market === "US" ? "AAPL" : "005930"}
              className="w-full bg-[#0d1117] border border-[#1e2330] focus:border-[#00d48a] rounded-lg
                         px-3 py-2.5 text-white font-mono placeholder-[#4a5568] outline-none transition-colors" />
          </div>
          {market === "KR" && (
            <div>
              <label className="text-xs text-[#8892a4] block mb-1">종목명 (선택)</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="삼성전자"
                className="w-full bg-[#0d1117] border border-[#1e2330] focus:border-[#00d48a] rounded-lg
                           px-3 py-2.5 text-white placeholder-[#4a5568] outline-none transition-colors" />
            </div>
          )}
        </div>

        {/* 버튼 */}
        <div className="flex gap-2">
          <button onClick={onClose}
            className="flex-1 py-2.5 border border-[#1e2330] text-[#8892a4] hover:text-white rounded-lg text-sm transition-colors">
            취소
          </button>
          <button onClick={handleAdd} disabled={!ticker.trim() || loading}
            className="flex-[2] py-2.5 bg-[#00d48a] hover:bg-[#00f0a0] disabled:opacity-40
                       text-black font-semibold rounded-lg text-sm transition-colors">
            {loading ? "추가 중…" : "추가하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
