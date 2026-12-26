import { CheckSquare, Square, AlertOctagon, Activity, FlaskConical, Droplets, Pill } from 'lucide-react';
import { checkAllergyConflict } from '../utils/clinicalUtils';

export const CATEGORY_META = [
  { key: 'monitoring', label: 'Monitoring', icon: Activity, boxClass: 'border-slate-200 bg-white', headerClass: 'text-teal-800 bg-teal-50/70' },
  { key: 'investigations', label: 'Investigations', icon: FlaskConical, boxClass: 'border-slate-200 bg-white', headerClass: 'text-blue-800 bg-blue-50/70' },
  { key: 'fluids_diet', label: 'Fluids & Diet / Wound Care', icon: Droplets, boxClass: 'border-slate-200 bg-white', headerClass: 'text-cyan-800 bg-cyan-50/70' },
  { key: 'medications', label: 'Medications / Vaccines / RIG', icon: Pill, boxClass: 'border-slate-200 bg-white', headerClass: 'text-indigo-800 bg-indigo-50/70' },
  { key: 'red_flags', label: 'Red Flags', icon: AlertOctagon, boxClass: 'border-red-200 bg-red-50/30', headerClass: 'text-red-800 bg-red-50' },
];

export default function StandingOrderChecklistGrid({ protocol, checkedKeys, targetAllergies, onToggleItem }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {CATEGORY_META.map(({ key, label, icon: Icon, boxClass, headerClass }) => (
        <div key={key} className={`rounded-2xl border overflow-hidden shadow-xs ${boxClass} ${key === 'red_flags' ? 'md:col-span-2' : ''}`}>
          <div className={`px-4 py-2.5 border-b border-slate-100 flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${headerClass}`}>
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </div>
          <ul className="p-3 space-y-1.5">
            {(protocol.categories[key] || []).map((text, idx) => {
              const isChecked = !!checkedKeys[`${protocol.id}:${key}:${idx}`];
              const conflict = targetAllergies.length > 0 ? checkAllergyConflict(targetAllergies, text) : null;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => onToggleItem(key, idx)}
                    className={`w-full flex items-start gap-2.5 text-left text-xs p-1.5 rounded-lg transition-colors ${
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
      ))}
    </div>
  );
}
