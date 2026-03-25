import { useState, useEffect } from "react";
import { api } from "../utils/api.js";
import { Empty } from "../App.jsx";

const TYPES = [
  { id:"rsi_overbought", label:"RSI 과매수",  default:70 },
  { id:"rsi_oversold",   label:"RSI 과매도",  default:30 },
  { id:"price_change",   label:"가격 변동 %", default:5  },
  { id:"volume_surge",   label:"거래량 급증 (배수)", default:3 },
];

export default function AlertsPage() {
  const [settings,  setSettings]  = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [form,      setForm]      = useState({ ticker:"", alert_type:"rsi_overbought", threshold:70 });
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    Promise.all([api.getAlertSettings(), api.getWatchlist()])
      .then(([s, w]) => {
        setSettings(s);
        setWatchlist(w);
        if (w.length) setForm(f => ({ ...f, ticker: w[0].ticker }));
      }).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!form.ticker) return;
    setSaving(true);
    await api.createAlert({ ...form, threshold: Number(form.threshold), enabled: true });
    const s = await api.getAlertSettings();
    setSettings(s); setSaving(false);
  };

  const handleToggle = async (id) => {
    await api.toggleAlert(id);
    setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: s.enabled ? 0 : 1 } : s));
  };

  const handleDelete = async (id) => {
    await api.deleteAlert(id);
    setSettings(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-lg font-semibold text-white mb-5">알림 설정</h2>

      {/* 추가 폼 */}
      <div className="bg-[#111318] border border-[#1e2330] rounded-xl p-5 mb-5">
        <div className="text-sm font-medium text-white mb-4">새 알림 조건 추가</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div>
            <label className="text-xs text-[#4a5568] block mb-1">종목</label>
            <select value={form.ticker} onChange={e => setForm(f => ({ ...f, ticker: e.target.value }))}
              className="w-full bg-[#0d1117] border border-[#1e2330] focus:border-[#00d48a] rounded-lg
                         px-3 py-2 text-white text-sm outline-none cursor-pointer transition-colors">
              {watchlist.map(s => <option key={s.ticker} value={s.ticker}>{s.ticker} ({s.market})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#4a5568] block mb-1">유형</label>
            <select value={form.alert_type}
              onChange={e => {
                const t = TYPES.find(t => t.id === e.target.value);
                setForm(f => ({ ...f, alert_type: e.target.value, threshold: t?.default ?? 0 }));
              }}
              className="w-full bg-[#0d1117] border border-[#1e2330] focus:border-[#00d48a] rounded-lg
                         px-3 py-2 text-white text-sm outline-none cursor-pointer transition-colors">
              {TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#4a5568] block mb-1">기준값</label>
            <input type="number" value={form.threshold}
              onChange={e => setForm(f => ({ ...f, threshold: e.target.value }))}
              className="w-full bg-[#0d1117] border border-[#1e2330] focus:border-[#00d48a] rounded-lg
                         px-3 py-2 text-white text-sm outline-none transition-colors" />
          </div>
        </div>
        <button onClick={handleCreate} disabled={saving || !form.ticker}
          className="w-full py-2 bg-[#00d48a] hover:bg-[#00f0a0] disabled:opacity-40
                     text-black font-semibold rounded-lg text-sm transition-colors">
          {saving ? "저장 중…" : "알림 추가"}
        </button>
      </div>

      {/* 목록 */}
      <div className="text-xs text-[#4a5568] mb-2">등록된 알림 조건 ({settings.length})</div>
      {settings.length === 0
        ? <Empty icon="🔔" title="등록된 알림이 없습니다" sub="" />
        : (
          <div className="space-y-2">
            {settings.map(s => {
              const typeInfo = TYPES.find(t => t.id === s.alert_type);
              return (
                <div key={s.id}
                  className="flex items-center justify-between bg-[#111318] border border-[#1e2330] rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-medium text-white text-sm">{s.ticker}</span>
                    <span className="text-xs text-[#8892a4]">{typeInfo?.label ?? s.alert_type}</span>
                    {s.threshold != null && (
                      <span className="font-mono text-xs px-2 py-0.5 bg-[#0d1117] border border-[#1e2330] text-[#4a5568] rounded">
                        ≥ {s.threshold}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {/* 토글 */}
                    <button onClick={() => handleToggle(s.id)}
                      className={`relative w-10 h-5 rounded-full transition-colors ${s.enabled ? "bg-[#00d48a]" : "bg-[#1e2330]"}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${s.enabled ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                    <button onClick={() => handleDelete(s.id)}
                      className="text-[#4a5568] hover:text-[#ff4d6a] transition-colors text-sm">✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      }

      <div className="mt-5 p-4 bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl text-xs text-[#f5a623]/70">
        ⚡ 실제 알림 발송(이메일·카카오톡)은 추후 연동 예정입니다. 조건 감지는 백엔드에서 실행되며 히스토리에 기록됩니다.
      </div>
    </div>
  );
}
