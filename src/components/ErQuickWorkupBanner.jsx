import { Siren, Eye, FlaskConical, Info } from 'lucide-react';

export default function ErQuickWorkupBanner({ protocol }) {
  if (protocol?.setting !== 'ER') return null;

  return (
    <div className="rounded-2xl border border-rose-200 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-900">
          <Siren className="w-4 h-4 text-rose-600" />
          <span>ER Rapid Workup — สิ่งที่ต้องดู & Lab สำคัญ</span>
        </div>
        {protocol.triage_hint && (
          <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
            {protocol.triage_hint}
          </span>
        )}
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-600" />
            สิ่งที่ต้องประเมินทันทีที่ ER (Must Check)
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            {(protocol.must_check_first || []).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-blue-600" />
            Lab / Imaging ที่ต้องสั่งตรวจ (Key Workup)
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            {(protocol.key_labs || []).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {Array.isArray(protocol.quick_reference) && protocol.quick_reference.length > 0 && (
        <div className="px-4 py-3 bg-teal-50/70 border-t border-teal-200/80 space-y-1 text-xs">
          <div className="font-bold text-teal-900 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-teal-700" />
            Quick Decision Guide (เกณฑ์ตัดสินใจด่วน)
          </div>
          <ul className="space-y-0.5 text-teal-950">
            {protocol.quick_reference.map((line, i) => (
              <li key={i} className="leading-snug">• {line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
