import { useState, useEffect } from "react";
import { api } from "../utils/api.js";
import { fmtPrice } from "../components/StockCard.jsx";
import NewsCard from "../components/NewsCard.jsx";
import TechnicalPanel from "../components/TechnicalPanel.jsx";
import OptionsPanel from "../components/OptionsPanel.jsx";
import PriceChart from "../components/PriceChart.jsx";
import { Spinner } from "../App.jsx";

export default function StockDetail({ ticker, market, onBack }) {
  const [info,    setInfo]    = useState(null);
  const [tech,    setTech]    = useState(null);
  const [options, setOptions] = useState(null);
  const [news,    setNews]    = useState([]);
  const [tab,     setTab]     = useState("chart");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true); setTab("chart");
    Promise.all([
      api.getInfo(ticker, market),
      api.getTech(ticker, market),
      api.getNews(ticker, market),
    ]).then(([i, t, n]) => {
      setInfo(i); setTech(t); setNews(n.news || []);
      if (market === "US") api.getOptions(ticker).then(setOptions).catch(() => {});
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [ticker, market]);

  if (loading || !info) return <Spinner />;

  const isUp = (info.change_pct ?? 0) >= 0;

  const TABS = [
    { id: "chart",     label: "차트" },
    { id: "financial", label: "재무 지표" },
    ...(market === "US" ? [{ id: "options", label: "옵션" }] : []),
    { id: "news",      label: `뉴스 (${news.length})` },
  ];

  return (
    <div>
      {/* ── 뒤로 ── */}
      <button onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[#8892a4] hover:text-white transition-colors mb-4">
        ← 대시보드
      </button>

      {/* ── 종목 헤더 카드 ── */}
      <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5 mb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h1 className="font-mono text-2xl font-medium text-white">{ticker}</h1>
              <span className="text-xs px-2 py-0.5 bg-[#0d1117] border border-[#1e2330] text-[#8892a4] rounded">
                {market === "US" ? "NYSE/NASDAQ" : "KRX"}
              </span>
              {info.is_52w_high  && <span className="text-xs px-2 py-0.5 bg-[#f5a623]/10 text-[#f5a623] border border-[#f5a623]/30 rounded">52주 신고가 🎯</span>}
              {info.volume_surge && <span className="text-xs px-2 py-0.5 bg-[#9b6dff]/10 text-[#9b6dff] border border-[#9b6dff]/30 rounded">⚡ 거래량 급증</span>}
            </div>
            <p className="text-sm text-[#4a5568]">{info.name}</p>
          </div>
          <div className="text-right">
            <div className="font-mono text-3xl font-medium text-white">{fmtPrice(info.current_price, market)}</div>
            <div className={`text-lg font-medium mt-0.5 ${isUp ? "text-[#00d48a]" : "text-[#ff4d6a]"}`}>
              {isUp ? "▲" : "▼"} {Math.abs(info.change_pct ?? 0).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* 요약 지표 바 */}
        {tech && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-[#1e2330]">
            <QuickStat label="RSI (14일)" value={tech.rsi}
              accent={tech.rsi_signal === "overbought" ? "text-[#ff4d6a]" : tech.rsi_signal === "oversold" ? "text-[#4d9fff]" : "text-white"}
              sub={tech.rsi_signal === "overbought" ? "과매수" : tech.rsi_signal === "oversold" ? "과매도" : "중립"} />
            <QuickStat label="MA 20" value={fmtPrice(tech.ma20, market)} />
            <QuickStat label="MACD" value={tech.macd?.toFixed(3)}
              accent={(tech.macd_hist ?? 0) > 0 ? "text-[#00d48a]" : "text-[#ff4d6a]"}
              sub={(tech.macd_hist ?? 0) > 0 ? "▲ 매수 신호" : "▼ 매도 신호"} />
            <QuickStat label="볼린저밴드"
              value={info.current_price > (tech.bb_upper ?? Infinity) ? "상단 돌파"
                   : info.current_price < (tech.bb_lower ?? 0)       ? "하단 이탈" : "밴드 내"}
              accent={info.current_price > (tech.bb_upper ?? Infinity) ? "text-[#ff4d6a]"
                    : info.current_price < (tech.bb_lower ?? 0)       ? "text-[#4d9fff]" : "text-[#00d48a]"} />
          </div>
        )}
      </div>

      {/* ── 섹션 탭 ── */}
      <div className="flex gap-1.5 mb-5 flex-wrap">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-[#00d48a] text-black font-semibold"
                : "bg-[#111318] border border-[#1e2330] text-[#8892a4] hover:text-white"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── 콘텐츠 ── */}
      {tab === "chart"     && tech?.chart && <PriceChart data={tech.chart} market={market} />}
      {tab === "financial" && <FinancialTab info={info} tech={tech} market={market} />}
      {tab === "options"   && market === "US" && <OptionsPanel options={options} />}
      {tab === "news"      && (
        <div className="space-y-2">
          {news.length === 0
            ? <p className="text-center py-10 text-[#4a5568]">뉴스가 없습니다</p>
            : news.map(n => <NewsCard key={n.id} news={n} />)
          }
        </div>
      )}
    </div>
  );
}

/* ── 재무 탭 ── */
function FinancialTab({ info, tech, market }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 기본 재무 */}
      <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5">
        <div className="text-xs text-[#4a5568] uppercase tracking-wider mb-4">기본 재무 지표</div>
        <table className="w-full text-sm">
          <tbody>
            {[
              ["PER",         info.per         ? info.per.toFixed(2) : "—"],
              ["PBR",         info.pbr         ? info.pbr.toFixed(2) : "—"],
              ["EPS",         info.eps         ? fmtPrice(info.eps, market) : "—"],
              ["ROE",         info.roe         ? (info.roe * 100).toFixed(1) + "%" : "—"],
              ["배당수익률",  info.dividend_yield ? (info.dividend_yield * 100).toFixed(2) + "%" : "—"],
              ["52주 고가",   fmtPrice(info["52w_high"], market)],
              ["52주 저가",   fmtPrice(info["52w_low"],  market)],
              ["거래량",      info.volume ? info.volume.toLocaleString() : "—"],
            ].map(([k, v]) => (
              <tr key={k} className="border-b border-[#1e2330]/60">
                <td className="py-2.5 text-[#8892a4]">{k}</td>
                <td className="py-2.5 text-right font-mono text-white">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 기술적 지표 */}
      {tech && <TechnicalPanel tech={tech} market={market} />}
    </div>
  );
}

function QuickStat({ label, value, accent = "text-white", sub }) {
  return (
    <div className="bg-[#0d1117] border border-[#1e2330] rounded-lg p-3">
      <div className="text-[10px] text-[#4a5568] uppercase tracking-wide mb-1">{label}</div>
      <div className={`font-mono text-sm font-medium ${accent}`}>{value ?? "—"}</div>
      {sub && <div className="text-[10px] text-[#4a5568] mt-0.5">{sub}</div>}
    </div>
  );
}
