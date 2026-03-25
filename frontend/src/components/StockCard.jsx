export default function StockCard({ stock, info, tech, index, onClick, onRemove }) {
  const isUp = (info?.change_pct ?? 0) >= 0;

  if (!info) {
    return <div className="skeleton rounded-xl h-48" style={{ animationDelay: `${index * 0.06}s` }} />;
  }

  return (
    <div
      className="anim-fade-up bg-[#111318] border border-[#1e2330] rounded-xl p-4 cursor-pointer
                 hover:border-[#252c3a] hover:bg-[#141820] transition-all group relative overflow-hidden"
      style={{ animationDelay: `${index * 0.06}s` }}
      onClick={onClick}
    >
      {/* 상단 액센트 라인 */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity
        ${isUp ? "bg-gradient-to-r from-transparent via-[#00d48a] to-transparent"
               : "bg-gradient-to-r from-transparent via-[#ff4d6a] to-transparent"}`} />

      {/* 삭제 버튼 */}
      <button
        onClick={e => { e.stopPropagation(); onRemove(); }}
        className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#0a0c0f] border border-[#1e2330]
                   text-[#4a5568] hover:text-[#ff4d6a] hover:border-[#ff4d6a]/50
                   opacity-0 group-hover:opacity-100 transition-all text-xs flex items-center justify-center">
        ✕
      </button>

      {/* 티커 + 배지 */}
      <div className="mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono font-medium text-white text-base">{stock.ticker}</span>
          {info.is_52w_high  && <Badge color="amber">52주고가</Badge>}
          {info.is_52w_low   && <Badge color="blue">52주저가</Badge>}
          {info.volume_surge && <Badge color="purple">⚡거래량</Badge>}
        </div>
        <div className="text-xs text-[#4a5568] mt-0.5 truncate max-w-[200px]">{info.name}</div>
      </div>

      {/* 가격 */}
      <div className="mb-4">
        <div className="font-mono text-2xl font-medium text-white">
          {fmtPrice(info.current_price, stock.market)}
        </div>
        <div className={`text-sm font-medium mt-0.5 ${isUp ? "text-[#00d48a]" : "text-[#ff4d6a]"}`}>
          {isUp ? "▲" : "▼"} {Math.abs(info.change_pct ?? 0).toFixed(2)}%
        </div>
      </div>

      {/* 지표 3칸 */}
      <div className="grid grid-cols-3 gap-1.5">
        <Metric
          label="RSI"
          value={tech?.rsi ?? "—"}
          accent={tech?.rsi_signal === "overbought" ? "text-[#ff4d6a]"
                : tech?.rsi_signal === "oversold"   ? "text-[#4d9fff]"
                : "text-white"}
          sub={tech?.rsi_signal === "overbought" ? "과매수"
             : tech?.rsi_signal === "oversold"   ? "과매도" : null}
        />
        <Metric label="PER" value={info.per ? info.per.toFixed(1) : "—"} />
        <Metric
          label="크로스"
          value={tech?.golden_cross ? "골든" : tech?.dead_cross ? "데드" : "—"}
          accent={tech?.golden_cross ? "text-[#f5a623]" : tech?.dead_cross ? "text-[#ff4d6a]" : "text-[#4a5568]"}
        />
      </div>

      {/* MACD 한줄 */}
      {tech && (
        <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-[#1e2330]">
          <span className="text-xs text-[#4a5568]">MACD</span>
          <span className={`text-xs font-medium ${(tech.macd_hist ?? 0) > 0 ? "text-[#00d48a]" : "text-[#ff4d6a]"}`}>
            {(tech.macd_hist ?? 0) > 0 ? "▲ 상승세" : "▼ 하락세"}
          </span>
          <span className="text-xs text-[#4a5568] font-mono ml-auto">{tech.macd?.toFixed(3) ?? ""}</span>
        </div>
      )}
    </div>
  );
}

function Badge({ color, children }) {
  const cls = {
    amber:  "bg-[#f5a623]/10 text-[#f5a623] border-[#f5a623]/30",
    blue:   "bg-[#4d9fff]/10 text-[#4d9fff] border-[#4d9fff]/30",
    purple: "bg-[#9b6dff]/10 text-[#9b6dff] border-[#9b6dff]/30",
  }[color];
  return <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded ${cls}`}>{children}</span>;
}

function Metric({ label, value, accent = "text-white", sub }) {
  return (
    <div className="bg-[#0d1117] border border-[#1e2330] rounded-lg p-2">
      <div className="text-[10px] text-[#4a5568] uppercase tracking-wide mb-1">{label}</div>
      <div className={`font-mono text-sm font-medium ${accent}`}>{value}</div>
      {sub && <div className="text-[9px] text-[#4a5568] mt-0.5">{sub}</div>}
    </div>
  );
}

export function fmtPrice(v, market) {
  if (v == null) return "—";
  if (market === "KR") return v.toLocaleString("ko-KR") + "원";
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
