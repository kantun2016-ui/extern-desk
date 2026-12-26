import { History } from 'lucide-react';
import { getAllSoapDays } from '../utils/clinicalUtils';

export default function WardSoapTimeline({ caseItem, privacyMask }) {
  const days = getAllSoapDays(caseItem);
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <div className="px-4 pb-3 pt-1.5 bg-slate-50/70 space-y-2">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1">
          <History className="w-3.5 h-3.5 text-teal-600" />
          เปรียบเทียบ SOAP ทุกวัน ({days.length} วัน — เลื่อนซ้าย/ขวาได้)
        </span>
      </div>

      <div className={`flex gap-3 overflow-x-auto pb-1.5 snap-x ${maskCls}`}>
        {days.map((day, idx) => (
          <div
            key={`${day.date}-${idx}`}
            className={`min-w-[235px] max-w-[270px] flex-1 shrink-0 snap-start rounded-xl border p-2.5 text-xs space-y-1.5 ${
              day.isToday
                ? 'bg-white border-teal-300 shadow-2xs'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-1">
              <span className={`font-bold text-[11px] ${day.isToday ? 'text-teal-800' : 'text-slate-600'}`}>
                {day.label}
              </span>
              {day.isToday && (
                <span className="px-1.5 py-0.2 rounded bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-semibold">
                  ล่าสุด
                </span>
              )}
            </div>
            <div className="leading-snug"><span className="font-bold text-teal-700">S:</span> {day.s || '-'}</div>
            <div className="leading-snug"><span className="font-bold text-teal-700">O:</span> {day.o || '-'}</div>
            <div className="leading-snug"><span className="font-bold text-teal-700">A:</span> {day.a || '-'}</div>
            <div className="leading-snug"><span className="font-bold text-teal-700">P:</span> {day.p || '-'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
