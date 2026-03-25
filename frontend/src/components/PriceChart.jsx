import { useEffect, useRef } from "react";

export default function PriceChart({ data, market }) {
  const containerRef = useRef(null);
  const chartRef     = useRef(null);

  useEffect(() => {
    if (!data || !containerRef.current) return;
    /* lightweight-charts 로드 후 차트 초기화 */
    if (window.LightweightCharts) { init(); return; }
    const s = document.createElement("script");
    s.src = "https://unpkg.com/lightweight-charts@4.1.3/dist/lightweight-charts.standalone.production.js";
    s.onload = init;
    document.head.appendChild(s);

    return () => { chartRef.current?.remove(); chartRef.current = null; };
  }, [data]);

  function init() {
    if (!containerRef.current || !window.LightweightCharts) return;
    chartRef.current?.remove();

    const chart = window.LightweightCharts.createChart(containerRef.current, {
      width:  containerRef.current.clientWidth,
      height: 420,
      layout: { background: { color: "#111318" }, textColor: "#8892a4" },
      grid:   { vertLines: { color: "#1e2330" }, horzLines: { color: "#1e2330" } },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: "#1e2330" },
      timeScale:       { borderColor: "#1e2330", timeVisible: true },
    });
    chartRef.current = chart;

    /* 캔들 */
    const candle = chart.addCandlestickSeries({
      upColor: "#00d48a", downColor: "#ff4d6a",
      borderUpColor: "#00d48a", borderDownColor: "#ff4d6a",
      wickUpColor: "#00d48a", wickDownColor: "#ff4d6a",
    });
    candle.setData(data.dates.map((d, i) => ({
      time: d, open: data.open?.[i] ?? data.close[i],
      high: data.high?.[i] ?? data.close[i],
      low:  data.low?.[i]  ?? data.close[i],
      close: data.close[i],
    })).filter(r => r.close != null));

    /* 이동평균선 */
    const maStyle = { ma5: ["#f5a623",1.5], ma20: ["#4d9fff",1.5], ma60: ["#9b6dff",1.5] };
    Object.entries(maStyle).forEach(([key, [color, width]]) => {
      if (!data[key]) return;
      const series = chart.addLineSeries({ color, lineWidth: width, priceLineVisible: false, crosshairMarkerVisible: false });
      series.setData(data.dates.map((d, i) => data[key][i] != null ? { time: d, value: data[key][i] } : null).filter(Boolean));
    });

    /* 볼린저밴드 */
    ["bb_upper","bb_lower"].forEach(key => {
      if (!data[key]) return;
      const series = chart.addLineSeries({ color: "#252c3a", lineWidth: 1, lineStyle: 2, priceLineVisible: false, crosshairMarkerVisible: false });
      series.setData(data.dates.map((d, i) => data[key][i] != null ? { time: d, value: data[key][i] } : null).filter(Boolean));
    });

    chart.timeScale().fitContent();

    /* 리사이즈 대응 */
    const ro = new ResizeObserver(() => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
    });
    ro.observe(containerRef.current);
  }

  return (
    <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-4">
      {/* 범례 */}
      <div className="flex items-center gap-4 mb-3 text-xs flex-wrap">
        {[
          ["MA5",   "#f5a623"],
          ["MA20",  "#4d9fff"],
          ["MA60",  "#9b6dff"],
          ["BB",    "#252c3a"],
        ].map(([label, color]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 inline-block rounded" style={{ background: color }} />
            <span className="text-[#4a5568]">{label}</span>
          </span>
        ))}
      </div>
      <div ref={containerRef} style={{ minHeight: 420 }}>
        <div className="flex items-center justify-center h-96 text-[#4a5568] text-sm animate-pulse">
          차트 로딩 중…
        </div>
      </div>
    </div>
  );
}
