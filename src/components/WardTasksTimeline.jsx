import { Clock, Square, CheckCircle2 } from 'lucide-react';
import { PRIORITY_META } from '../utils/formatters';
import { sortAllWardTasks } from '../utils/clinicalUtils';

export default function WardTasksTimeline({ cases, privacyMask, onToggleTask }) {
  const allTasks = sortAllWardTasks(cases);
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  if (allTasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-1.5">
        <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto" />
        <p className="text-sm font-semibold text-slate-700">ไม่มีงานค้างในทุกเตียง</p>
        <p className="text-xs text-slate-500">งานค้างใหม่ที่เพิ่มพร้อมเวลา เช่น "Hct 18:00" จะมาเรียงที่นี่อัตโนมัติ</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Clock className="w-4 h-4 text-teal-600" />
          รวมงานค้างทุกเตียง เรียงตามเวลาครบกำหนด ({allTasks.length} รายการ)
        </div>
        <span className="text-[11px] text-slate-500">คลิกเพื่อติ๊กเสร็จ</span>
      </div>

      <ul className="divide-y divide-slate-100">
        {allTasks.map((t) => {
          const pMeta = PRIORITY_META[t.priority] || PRIORITY_META.stable;
          return (
            <li key={`${t.caseId}-${t.id}`}>
              <button
                type="button"
                onClick={() => onToggleTask(t.caseId, t.id)}
                className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors"
              >
                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div className="w-16 shrink-0">
                  {t.dueTime ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 font-mono text-xs font-bold">
                      {t.dueTime}
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-medium">ไม่ระบุเวลา</span>
                  )}
                </div>
                <div className={`flex-1 min-w-0 space-y-0.5 ${maskCls}`}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${pMeta.dotClass}`} />
                    <span className="font-mono text-xs font-bold text-slate-900">{t.caseCode}</span>
                    <span className="text-[11px] text-slate-500">
                      {t.ward} • Bed {t.bed}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 leading-snug">{t.text}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
