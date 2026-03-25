import { useState, useEffect, useCallback } from "react";
import { api } from "../utils/api.js";
import StockCard from "../components/StockCard.jsx";
import AddModal from "../components/AddModal.jsx";
import { Empty } from "../App.jsx";

export default function Dashboard({ onSelect }) {
  const [watchlist, setWatchlist] = useState([]);
  const [infoMap,   setInfoMap]   = useState({});
  const [techMap,   setTechMap]   = useState({});
  const [market,    setMarket]    = useState("US");
  const [showAdd,   setShowAdd]   = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [usage,     setUsage]     = useState(0);

  /* ── 데이터 로드 ── */
  const load = useCallback(async (list) => {
    const targets = list || watchlist;
    if (!targets.length) { setLoading(false); return; }

    const [infos, techs] = await Promise.all([
      Promise.all(targets.map(s => api.getInfo(s.ticker, s.market).then(d => [s.ticker, d]).catch(() => [s.ticker, { error: true }]))),
      Promise.all(targets.map(s => api.getTech(s.ticker, s.market).then(d => [s.ticker, d]).catch(() => [s.ticker, { error: true }]))),
    ]);

    setInfoMap(Object.fromEntries(infos));
    setTechMap(Object.fromEntries(techs));
    setUpdatedAt(new Date());
    setLoading(false);
  }, [watchlist]);

  useEffect(() => {
    api.getWatchlist().then(list => { setWatchlist(list); load(list); }).catch(() => setLoading(false));
    api.getUsage().then(u => setUsage(u.call_count)).catch(() => {});
  }, []);

  /* 60초 자동 갱신 */
  useEffect(() => {
    const t = setInterval(() => load(), 60_000);
    return () => clearInterval(t);
  }, [load]);

  /* ── 종목 추가 ── */
  const handleAdd = async (ticker, mkt, name) => {
    await api.addWatchlist(ticker, mkt, name);
    const list = await api.getWatchlist();
    setWatchlist(list);
    setLoading(true);
    await load(list);
    setShowAdd(false);
  };

  /* ── 종목 삭제 ── */
  const handleRemove = async (ticker) => {
    await api.removeWatchlist(ticker);
    const next = watchlist.filter(s => s.ticker !== ticker);
    setWatchlist(next);
  };

  /* ── 요약 통계 ── */
  const allInfo = watchlist.map(s => infoMap[s.ticker]).filter(Boolean);
  const gainers = allInfo.filter(i => (i.change_pct ?? 0) > 0).length;
  const losers  = allInfo.filter(i => (i.change_pct ?? 0) < 0).length;
  const surges  = allInfo.filter(i => i.volume_surge).length;

  const filtered = watchlist.filter(s => s.market === market);

  return (
    <>
      {/* ── 헤더 ── */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-xl font-semibold text-white">관심 종목 모니터링</h1>
          {updatedAt && (
            <p className="text-xs text-[#4a5568] mt-1">
              업데이트: {updatedAt.toLocaleTimeString("ko-KR")}
              <span className="ml-2 text-[#00d48a] animate-pulse">● 실시간</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* 요약 배지 */}
          <span className="text-xs px-2 py-1 bg-[#00d48a]/10 text-[#00d48a] border border-[#00d48a]/20 rounded-md">▲ {gainers}</span>
          <span className="text-xs px-2 py-1 bg-[#ff4d6a]/10 text-[#ff4d6a] border border-[#ff4d6a]/20 rounded-md">▼ {losers}</span>
          {surges > 0 && <span className="text-xs px-2 py-1 bg-[#9b6dff]/10 text-[#9b6dff] border border-[#9b6dff]/20 rounded-md">⚡ {surges}</span>}
          <span className="text-xs px-2 py-1 bg-[#111318] text-[#4a5568] border border-[#1e2330] rounded-md font-mono">Claude {usage}회</span>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#00d48a] hover:bg-[#00f0a0] text-black text-sm font-semibold rounded-lg transition-colors">
            ＋ 종목 추가
          </button>
        </div>
      </div>

      {/* ── 시장 탭 ── */}
      <div className="flex gap-1 p-1 bg-[#111318] border border-[#1e2330] rounded-lg w-fit mb-5">
        {[["US","🇺🇸 미국"],["KR","🇰🇷 한국"]].map(([m, label]) => (
          <button key={m} onClick={() => setMarket(m)}
            className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${
              market === m
                ? "bg-[#00d48a] text-black"
                : "text-[#8892a4] hover:text-white"
            }`}>
            {label}
            <span className="ml-1.5 text-xs opacity-60">({watchlist.filter(s => s.market === m).length})</span>
          </button>
        ))}
      </div>

      {/* ── 카드 그리드 ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-48 rounded-xl" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Empty icon="📊" title="관심 종목이 없습니다" sub="위의 '종목 추가' 버튼으로 종목을 추가하세요" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((s, i) => (
            <StockCard
              key={s.ticker}
              stock={s}
              info={infoMap[s.ticker]}
              tech={techMap[s.ticker]}
              index={i}
              onClick={() => onSelect(s.ticker, s.market)}
              onRemove={() => handleRemove(s.ticker)}
            />
          ))}
        </div>
      )}

      {showAdd && <AddModal onAdd={handleAdd} onClose={() => setShowAdd(false)} />}
    </>
  );
}
