import { fmtPrice } from "./StockCard.jsx";

export default function TechnicalPanel({ tech, market }) {
  const rsiPct = Math.min(100, Math.max(0, tech.rsi ?? 50));

  return (
    <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5 space-y-5">
      <div className="text-xs text-[#4a5568] uppercase tracking-wider">기술적 지표</div>

      {/* RSI 게이지 */}
      <div>
        <div className="flex justify-between text-xs mb-2">
          <span className="text-[#4a5568]">RSI (14일)</span>
          <span className={tech.rsi_signal === "overbought" ? "text-[#ff4d6a]"
                         : tech.rsi_signal === "oversold"   ? "text-[#4d9fff]" : "text-[#8892a4]"}>
            {tech.rsi} — {tech.rsi_signal === "overbought" ? "과매수" : tech.rsi_signal === "oversold" ? "과매도" : "중립"}
          </span>
        </div>
        <div className="relative h-3 bg-[#0d1117] rounded-full overflow-hidden">
          <div className="absolute left-0 top-0 h-full w-[30%] bg-[#4d9fff]/10 rounded-l-full" />
          <div className="absolute right-0 top-0 h-full w-[30%] bg-[#ff4d6a]/10 rounded-r-full" />
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#0a0c0f] transition-all"
            style={{
              left: `calc(${rsiPct}% - 6px)`,
              background: tech.rsi_signal === "overbought" ? "#ff4d6a"
                        : tech.rsi_signal === "oversold"   ? "#4d9fff" : "#00d48a",
            }} />
        </div>
        <div className="flex justify-between text-[10px] text-[#4a5568] mt-1">
          <span>0</span><span>30</span><span>70</span><span>100</span>
        </div>
      </div>

      {/* 이동평균선 */}
      <div>
        <div className="text-xs text-[#4a5568] mb-2">이동평균선</div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "MA5",   value: tech.ma5,   color: "text-[#f5a623]" },
            { label: "MA20",  value: tech.ma20,  color: "text-[#4d9fff]" },
            { label: "MA60",  value: tech.ma60,  color: "text-[#9b6dff]" },
            { label: "MA120", value: tech.ma120, color: "text-[#ff6b9d]" },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between bg-[#0d1117] border border-[#1e2330] rounded-lg px-3 py-2">
              <span className={`text-xs font-medium ${color}`}>{label}</span>
              <span className="font-mono text-xs text-white">{value ? fmtPrice(value, market) : "—"}</span>
            </div>
          ))}
        </div>
        {(tech.golden_cross || tech.dead_cross) && (
          <div className={`mt-2 text-center text-xs py-2 rounded-lg font-medium ${
            tech.golden_cross
              ? "bg-[#f5a623]/10 text-[#f5a623] border border-[#f5a623]/20"
              : "bg-[#ff4d6a]/10 text-[#ff4d6a] border border-[#ff4d6a]/20"
          }`}>
            {tech.golden_cross ? "✨ 골든크로스 발생!" : "☠️ 데드크로스 발생!"}
          </div>
        )}
      </div>

      {/* MACD */}
      <div>
        <div className="text-xs text-[#4a5568] mb-2">MACD</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "MACD",   value: tech.macd?.toFixed(3) },
            { label: "Signal", value: tech.macd_signal?.toFixed(3) },
            { label: "Hist",   value: tech.macd_hist?.toFixed(3),
              color: (tech.macd_hist ?? 0) > 0 ? "text-[#00d48a]" : "text-[#ff4d6a]" },
          ].map(({ label, value, color = "text-white" }) => (
            <div key={label} className="bg-[#0d1117] border border-[#1e2330] rounded-lg p-2">
              <div className="text-[10px] text-[#4a5568] mb-1">{label}</div>
              <div className={`font-mono text-xs font-medium ${color}`}>{value ?? "—"}</div>
            </div>
          ))}
        </div>
        <div className={`mt-2 text-xs px-3 py-1.5 rounded-lg ${
          (tech.macd_hist ?? 0) > 0
            ? "bg-[#00d48a]/5 text-[#00d48a] border border-[#00d48a]/20"
            : "bg-[#ff4d6a]/5 text-[#ff4d6a] border border-[#ff4d6a]/20"
        }`}>
          {(tech.macd_hist ?? 0) > 0 ? "▲ 상승 모멘텀 — 매수 관심 구간" : "▼ 하락 모멘텀 — 매도 주의 구간"}
        </div>
      </div>

      {/* 볼린저밴드 */}
      <div>
        <div className="text-xs text-[#4a5568] mb-2">볼린저밴드 (20일, 2σ)</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "상단", value: tech.bb_upper, color: "text-[#ff4d6a]" },
            { label: "중심", value: tech.bb_mid,   color: "text-[#8892a4]" },
            { label: "하단", value: tech.bb_lower, color: "text-[#4d9fff]" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-[#0d1117] border border-[#1e2330] rounded-lg p-2 text-center">
              <div className="text-[10px] text-[#4a5568] mb-1">{label}</div>
              <div className={`font-mono text-xs font-medium ${color}`}>{value ? fmtPrice(value, market) : "—"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
