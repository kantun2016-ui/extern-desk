import { Clock, CheckSquare, Square, Timer, Zap } from 'lucide-react';

const TONE_MAP = {
  rose: {
    active: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    box: 'bg-rose-50/80 border-rose-200 text-rose-950',
    badge: 'bg-rose-600 text-white',
  },
  amber: {
    active: 'bg-amber-600 text-white border-amber-600 shadow-xs',
    box: 'bg-amber-50/80 border-amber-200 text-amber-950',
    badge: 'bg-amber-600 text-white',
  },
  indigo: {
    active: 'bg-indigo-600 text-white border-indigo-600 shadow-xs',
    box: 'bg-indigo-50/80 border-indigo-200 text-indigo-950',
    badge: 'bg-indigo-600 text-white',
  },
  slate: {
    active: 'bg-slate-800 text-white border-slate-800 shadow-xs',
    box: 'bg-slate-100/80 border-slate-300 text-slate-900',
    badge: 'bg-slate-700 text-white',
  },
};

export default function TimeWindowSelector({ protocol, activeWindow, onSelectWindow }) {
  if (!protocol?.onset_windows?.length || !activeWindow) return null;
  const activeTone = TONE_MAP[activeWindow.tone] || TONE_MAP.rose;

  return (
    <div className="rounded-2xl border-2 border-rose-300 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-950">
          <Clock className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{protocol.onset_prompt || 'ติ๊กเลือกช่วงเวลา Onset (Time-Dependent) — รายการ Management ด้านล่างจะเปลี่ยนตามช่วงเวลาอัตโนมัติ'}</span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${activeTone.badge}`}>
          <Timer className="w-3 h-3" /> {activeWindow.target_time}
        </span>
      </div>

      <div className="p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {protocol.onset_windows.map((win) => {
            const isSelected = win.id === activeWindow.id;
            const winTone = TONE_MAP[win.tone] || TONE_MAP.rose;
            return (
              <button
                key={win.id}
                type="button"
                id={`onset-option-${win.id}`}
                onClick={() => onSelectWindow(win.id)}
                aria-pressed={isSelected}
                className={`flex items-start gap-2 text-left p-2.5 rounded-xl border transition-all ${
                  isSelected ? winTone.active : 'bg-slate-50/80 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isSelected ? (
                  <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-snug">{win.label}</div>
                  <div className={`text-[10px] mt-0.5 font-medium ${isSelected ? 'text-white/90' : 'text-slate-500'}`}>
                    {win.badge}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className={`rounded-xl border p-3 text-xs space-y-1.5 ${activeTone.box}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>แนวทางหลักช่วง {activeWindow.label}: {activeWindow.strategy}</span>
            </div>
            {activeWindow.bp_or_goal && (
              <span className="px-2 py-0.5 rounded-md bg-white/85 border border-current/20 text-[11px] font-semibold">
                {activeWindow.bp_or_goal}
              </span>
            )}
          </div>
          {Array.isArray(activeWindow.key_points) && activeWindow.key_points.length > 0 && (
            <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
              {activeWindow.key_points.map((pt, i) => <li key={i}>{pt}</li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
