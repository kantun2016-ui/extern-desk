import { useMemo } from 'react';
import { CheckSquare, Square, AlertOctagon, Activity, FlaskConical, Droplets, Pill, Zap, Repeat } from 'lucide-react';
import { checkAllergyConflict } from '../utils/clinicalUtils';
import { ORDER_SCHEDULE_META, splitProtocolBySchedule } from '../utils/orderScheduleClassifier';

export const CATEGORY_META = [
  { key: 'monitoring', label: 'Monitoring', icon: Activity, boxClass: 'border-slate-200 bg-white', headerClass: 'text-teal-800 bg-teal-50/70' },
  { key: 'investigations', label: 'Investigations', icon: FlaskConical, boxClass: 'border-slate-200 bg-white', headerClass: 'text-blue-800 bg-blue-50/70' },
  { key: 'fluids_diet', label: 'Fluids & Diet / Wound Care', icon: Droplets, boxClass: 'border-slate-200 bg-white', headerClass: 'text-cyan-800 bg-cyan-50/70' },
  { key: 'medications', label: 'Medications / Vaccines / RIG', icon: Pill, boxClass: 'border-slate-200 bg-white', headerClass: 'text-indigo-800 bg-indigo-50/70' },
  { key: 'red_flags', label: 'Red Flags / Notify Physician', icon: AlertOctagon, boxClass: 'border-red-200 bg-red-50/30', headerClass: 'text-red-800 bg-red-50' },
];

export default function StandingOrderChecklistGrid({ protocol, checkedKeys, targetAllergies, onToggleItem, onSelectSchedule }) {
  const split = useMemo(() => splitProtocolBySchedule(protocol, CATEGORY_META), [protocol]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {ORDER_SCHEDULE_META.map((sec) => {
        const side = split[sec.key];
        const SecIcon = sec.key === 'one_day' ? Zap : Repeat;
        const checkedCount = side.groups.reduce(
          (sum, g) => sum + g.items.filter(({ idx }) => !!checkedKeys[`${protocol.id}:${g.key}:${idx}`]).length,
          0
        );

        return (
          <div key={sec.key} id={`order-sheet-${sec.key}`} className={`rounded-2xl border overflow-hidden shadow-xs ${sec.panelClass}`}>
            <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${sec.bannerClass}`}>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <SecIcon className="w-4 h-4 shrink-0" />
                  <span>{sec.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sec.badgeClass}`}>
                    {checkedCount > 0 ? `${checkedCount}/${side.total}` : `${side.total} รายการ`}
                  </span>
                </div>
                <p className="text-[11px] opacity-90 mt-0.5">{sec.subtitle}</p>
              </div>
              {onSelectSchedule && side.total > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => onSelectSchedule(sec.key, true)}
                    className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25"
                  >
                    เลือกฝั่งนี้
                  </button>
                  {checkedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectSchedule(sec.key, false)}
                      className="px-2 py-1 rounded-lg bg-black/15 hover:bg-black/25"
                    >
                      ล้าง
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="p-3 space-y-3 bg-slate-50/50">
              {side.groups.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">ไม่มีรายการในฝั่งนี้</p>
              ) : (
                side.groups.map(({ key, label, icon: Icon, boxClass, headerClass, items }) => (
                  <div key={key} className={`rounded-xl border overflow-hidden ${boxClass}`}>
                    <div className={`px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide ${headerClass}`}>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {label}
                      </span>
                      <span className="opacity-75 font-mono">{items.length}</span>
                    </div>
                    <ul className="p-2 space-y-1">
                      {items.map(({ idx, text }) => {
                        const isChecked = !!checkedKeys[`${protocol.id}:${key}:${idx}`];
                        const conflict = targetAllergies.length > 0 ? checkAllergyConflict(targetAllergies, text) : null;
                        return (
                          <li key={idx}>
                            <button
                              type="button"
                              onClick={() => onToggleItem(key, idx)}
                              className={`w-full flex items-start gap-2 text-left text-xs p-1.5 rounded-lg transition-colors ${
                                conflict ? 'bg-red-50/70 text-red-900 hover:bg-red-100/70' : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {isChecked ? <CheckSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                              <span className="leading-relaxed">
                                {text}
                                {conflict && (
                                  <span className="ml-1.5 inline-block px-1.5 py-0.2 rounded bg-red-600 text-white text-[10px] font-bold">
                                    แพ้: {conflict.allergy}
                                  </span>
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
