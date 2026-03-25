import { useState, useEffect, useRef } from "react";

export default function OptionsPanel({ options }) {
  const [sel, setSel] = useState(0);

  if (!options)      return <Loading />;
  if (options.error) return <Err msg={options.error} />;

  const data = options.data?.[sel];
  if (!data) return <Err msg="옵션 데이터 없음" />;

  return (
    <div className="space-y-4">
      {/* 만기일 탭 */}
      <div className="flex gap-2 flex-wrap">
        {options.data?.map((d, i) => (
          <button key={d.expiration} onClick={() => setSel(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              i === sel
                ? "bg-[#00d48a] text-black font-semibold"
                : "bg-[#111318] border border-[#1e2330] text-[#8892a4] hover:text-white"
            }`}>
            {d.expiration}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* P/C Ratio */}
        <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5">
          <div className="text-xs text-[#4a5568] uppercase tracking-wider mb-4">풋/콜 비율 (P/C Ratio)</div>
          <div className="flex items-end gap-4 mb-5">
            <div className="font-mono text-4xl font-medium text-white">{data.pc_ratio}</div>
            <div className={`text-sm font-medium mb-1 ${
              data.pc_signal === "bearish" ? "text-[#ff4d6a]"
            : data.pc_signal === "bullish" ? "text-[#00d48a]" : "text-[#8892a4]"
            }`}>
              {data.pc_signal === "bearish" ? "▼ 약세 신호"
             : data.pc_signal === "bullish" ? "▲ 강세 신호" : "→ 중립"}
            </div>
          </div>

          {/* 콜/풋 바 */}
          {[
            { label: "콜", vol: data.call_volume, color: "#00d48a", total: data.call_volume + data.put_volume },
            { label: "풋", vol: data.put_volume,  color: "#ff4d6a", total: data.call_volume + data.put_volume },
          ].map(({ label, vol, color, total }) => (
            <div key={label} className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#4a5568]">{label}</span>
                <span className="font-mono" style={{ color }}>{vol?.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-[#0d1117] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(vol / total) * 100}%`, background: color }} />
              </div>
            </div>
          ))}

          <div className="mt-4 pt-4 border-t border-[#1e2330] space-y-1 text-xs text-[#4a5568]">
            <div>• P/C &gt; 1.2 → 풋 우세 → 약세 심리</div>
            <div>• P/C &lt; 0.7 → 콜 우세 → 강세 심리</div>
            <div>• 0.7 ~ 1.2 → 균형 / 중립</div>
          </div>
        </div>

        {/* Max Pain */}
        <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5">
          <div className="text-xs text-[#4a5568] uppercase tracking-wider mb-1">맥스페인 (Max Pain)</div>
          <div className="text-xs text-[#4a5568] mb-4">옵션 매도자 손실이 최소인 만기 정산가</div>
          <div className="flex items-baseline gap-3 mb-4">
            <span className="font-mono text-3xl font-medium text-[#f5a623]">${data.max_pain?.toFixed(2)}</span>
            <span className={`text-sm font-medium ${
              (data.max_pain_distance_pct ?? 0) >= 0 ? "text-[#00d48a]" : "text-[#ff4d6a]"
            }`}>
              현재가 대비 {(data.max_pain_distance_pct ?? 0) >= 0 ? "+" : ""}{data.max_pain_distance_pct?.toFixed(2)}%
            </span>
          </div>
          {data.max_pain_chart?.strikes?.length > 0 && (
            <MaxPainChart chart={data.max_pain_chart} maxPain={data.max_pain} />
          )}
        </div>
      </div>

      {/* 옵션 체인 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChainTable title="콜 옵션 거래량 TOP 5" rows={data.calls_top} type="call" />
        <ChainTable title="풋 옵션 거래량 TOP 5" rows={data.puts_top}  type="put"  />
      </div>
    </div>
  );
}

function MaxPainChart({ chart, maxPain }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !chart.strikes.length) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(...chart.pain), min = Math.min(...chart.pain);
    const range = max - min || 1;
    const barW = w / chart.strikes.length;
    chart.pain.forEach((v, i) => {
      const bh = ((v - min) / range) * (h - 20);
      ctx.fillStyle = chart.strikes[i] === maxPain ? "#f5a623" : "#1e2330";
      ctx.fillRect(i * barW + 1, h - bh - 10, barW - 2, bh);
    });
    // 현재가 선
    const ci = chart.strikes.findIndex(s => s >= chart.current_price);
    if (ci >= 0) {
      ctx.strokeStyle = "#00d48a"; ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ci * barW, 0); ctx.lineTo(ci * barW, h); ctx.stroke();
    }
  }, [chart, maxPain]);

  return (
    <div>
      <canvas ref={ref} width={300} height={80} className="w-full rounded" />
      <div className="flex items-center gap-4 mt-1 text-[10px] text-[#4a5568]">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#f5a623] inline-block" />맥스페인</span>
        <span className="flex items-center gap-1"><span className="w-4 border-b border-dashed border-[#00d48a] inline-block" />현재가</span>
      </div>
    </div>
  );
}

function ChainTable({ title, rows, type }) {
  if (!rows?.length) return null;
  const color = type === "call" ? "text-[#00d48a]" : "text-[#ff4d6a]";
  return (
    <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5">
      <div className="text-xs text-[#4a5568] mb-3">{title}</div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-[#4a5568]">
            <th className="text-left pb-2">Strike</th>
            <th className="text-right pb-2">거래량</th>
            <th className="text-right pb-2">미결제</th>
            <th className="text-right pb-2">IV</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-[#1e2330]/50">
              <td className={`py-2 font-mono font-medium ${color}`}>${r.strike}</td>
              <td className="text-right font-mono text-[#8892a4]">{r.volume?.toLocaleString() || "—"}</td>
              <td className="text-right font-mono text-[#4a5568]">{r.openInterest?.toLocaleString() || "—"}</td>
              <td className="text-right text-[#4a5568]">{r.impliedVolatility ? (r.impliedVolatility * 100).toFixed(1) + "%" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Loading = () => <div className="flex items-center justify-center py-20 text-[#4a5568] text-sm animate-pulse">옵션 데이터 로딩 중…</div>;
const Err = ({ msg }) => <div className="text-center py-10 text-[#4a5568] text-sm">{msg}</div>;
