import { Building2, ChevronRight, AlertCircle, Clock, BedDouble, Plus } from 'lucide-react';
import { sortCasesByPriority, PRIORITY_META } from '../utils/formatters';

export default function WardPickerView({ cases, privacyMask, onSelectWard, onSelectCase, onAddCase }) {
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';
  const wardMap = new Map();
  cases.forEach((c) => {
    const key = (c.ward || 'ไม่ระบุ Ward').trim();
    if (!wardMap.has(key)) wardMap.set(key, []);
    wardMap.get(key).push(c);
  });

  const wardGroups = Array.from(wardMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([ward, list]) => {
      const sorted = sortCasesByPriority(list);
      const urgent = sorted.filter((c) => c.priority === 'urgent').length;
      const watch = sorted.filter((c) => c.priority === 'watch').length;
      const pendingTasks = sorted.reduce((sum, c) => sum + (c.tasks || []).filter((t) => !t.done).length, 0);
      return { ward, list: sorted, urgent, watch, pendingTasks };
    });

  if (wardGroups.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-700">ยังไม่มีเคสในกระดาน Ward</p>
        <p className="text-xs text-slate-500">กด "เพิ่มเคส" เพื่อเริ่มจัดกลุ่มคนไข้แยกตามวอร์ดและเตียง</p>
        <button type="button" onClick={onAddCase} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
          <Plus className="w-4 h-4" /> เพิ่มเคสแรก
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-teal-600" /> ขั้นที่ 1: เลือกวอร์ดที่ต้องการ Round ({wardGroups.length} วอร์ด • {cases.length} เคส)
        </h2>
        {wardGroups.length > 1 && (
          <button type="button" onClick={() => onSelectWard('ALL')} className="text-xs font-semibold text-teal-700 hover:underline">
            ดูเตียงรวมทุกวอร์ด ({cases.length}) →
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {wardGroups.map((g) => (
          <div
            key={g.ward}
            role="button"
            tabIndex={0}
            onClick={() => onSelectWard(g.ward)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectWard(g.ward); }}
            className="bg-white rounded-2xl border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all p-4 flex flex-col justify-between gap-3 cursor-pointer group"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{g.ward}</h3>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5" /> {g.list.length} เตียง / เคส
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                {g.urgent > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                    <AlertCircle className="w-3 h-3" /> {g.urgent} Urgent
                  </span>
                )}
                {g.watch > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    {g.watch} Watch
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  <Clock className="w-3 h-3" /> งานค้าง {g.pendingTasks}
                </span>
              </div>

              <div className={`flex flex-wrap gap-1.5 pt-1 ${maskCls}`}>
                {g.list.slice(0, 6).map((c) => {
                  const pMeta = PRIORITY_META[c.priority] || PRIORITY_META.stable;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelectCase(g.ward, c.id); }}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 text-[11px] font-mono font-semibold text-slate-700"
                      title="กดเพื่อเปิดเคสนี้ทันที"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dotClass}`} />
                      <span>B{c.bed || '-'}</span>
                      <span className="text-slate-400">•</span>
                      <span>{c.code}</span>
                    </button>
                  );
                })}
                {g.list.length > 6 && (
                  <span className="px-2 py-1 rounded-lg text-[11px] text-slate-500">+{g.list.length - 6} เตียง</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700">
              <span>เปิดรายชื่อเตียงทั้งหมด</span>
              <span>→</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
