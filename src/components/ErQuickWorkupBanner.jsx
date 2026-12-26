import { Siren, Baby, HeartHandshake, Eye, FlaskConical, Info, AlertTriangle } from 'lucide-react';

const THEME = {
  ER: {
    border: 'border-rose-200',
    headerBg: 'bg-rose-50 border-rose-200 text-rose-900',
    badgeBg: 'bg-rose-600 text-white',
    icon: Siren,
    title: 'ER Rapid Workup — สิ่งที่ต้องดู, Lab สำคัญ & Pediatric Caution',
    cautionTitle: 'Pediatric Dose & Caution (ข้อควรระวังขนาดยาในเด็ก)',
  },
  PED: {
    border: 'border-sky-200',
    headerBg: 'bg-sky-50 border-sky-200 text-sky-900',
    badgeBg: 'bg-sky-600 text-white',
    icon: Baby,
    title: 'Pediatric Rapid Workup — สิ่งที่ต้องดู, Lab สำคัญ & Weight-Based Dose',
    cautionTitle: 'Pediatric Dose & Caution (ขนาดยาตามน้ำหนักและข้อควรระวังในเด็ก)',
  },
  OBGYN: {
    border: 'border-fuchsia-200',
    headerBg: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900',
    badgeBg: 'bg-fuchsia-600 text-white',
    icon: HeartHandshake,
    title: 'OB-GYN Rapid Workup — สิ่งที่ต้องดู, Lab สำคัญ & Maternal-Fetal Caution',
    cautionTitle: 'Maternal-Fetal & Neonatal Caution (ความปลอดภัยมารดาและทารก)',
  },
};

export default function ErQuickWorkupBanner({ protocol }) {
  const cfg = THEME[protocol?.setting];
  if (!cfg) return null;
  const Icon = cfg.icon;

  return (
    <div className={`rounded-2xl border bg-white overflow-hidden shadow-xs ${cfg.border}`}>
      <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${cfg.headerBg}`}>
        <div className="flex items-center gap-2 text-xs font-bold">
          <Icon className="w-4 h-4 shrink-0" />
          <span>{cfg.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {protocol.source_note && (
            <span className="px-2 py-0.5 rounded-full bg-white/90 text-slate-700 border border-slate-200 text-[10px] font-semibold">
              {protocol.source_note}
            </span>
          )}
          {protocol.triage_hint && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.badgeBg}`}>
              {protocol.triage_hint}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-amber-600" /> สิ่งที่ต้องประเมินทันที (Must Check)
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            {(protocol.must_check_first || []).map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="space-y-1.5">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-blue-600" /> Lab / Imaging สำคัญ (Key Workup)
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            {(protocol.key_labs || []).map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      </div>

      {Array.isArray(protocol.pediatric_dose_caution) && protocol.pediatric_dose_caution.length > 0 && (
        <div className="px-4 py-3 bg-amber-50/90 border-t border-amber-200 space-y-1 text-xs">
          <div className="font-bold text-amber-950 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            {cfg.cautionTitle}
          </div>
          <ul className="list-disc pl-4 space-y-1 text-amber-950 leading-relaxed">
            {protocol.pediatric_dose_caution.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </div>
      )}

      {Array.isArray(protocol.quick_reference) && protocol.quick_reference.length > 0 && (
        <div className="px-4 py-3 bg-teal-50/70 border-t border-teal-200/80 space-y-1 text-xs">
          <div className="font-bold text-teal-900 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-teal-700" /> Quick Decision Guide (เกณฑ์ตัดสินใจด่วน)
          </div>
          <ul className="space-y-0.5 text-teal-950">
            {protocol.quick_reference.map((line, i) => <li key={i} className="leading-snug">• {line}</li>)}
          </ul>
        </div>
      )}

      {Array.isArray(protocol.review_highlights) && protocol.review_highlights.length > 0 && (
        <div className="px-4 py-3 bg-yellow-50 border-t border-yellow-300 space-y-1 text-xs text-yellow-950">
          <div className="font-bold">Highlight เพื่อตรวจยืนยัน/แก้ไขภายหลัง (Needs Verify)</div>
          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
            {protocol.review_highlights.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
