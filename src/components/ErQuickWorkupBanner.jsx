import { Siren, Baby, HeartHandshake, BedDouble, Eye, Stethoscope, Scissors, Bone, FlaskConical, Info, AlertTriangle, BookOpen, GitBranch } from 'lucide-react';
import OrthoSurgicalGuidePanel from './OrthoSurgicalGuidePanel';
import { getCpgAgeInfo } from '../utils/clinicalUtils';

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
  NEONATE: {
    border: 'border-cyan-200',
    headerBg: 'bg-cyan-50 border-cyan-200 text-cyan-900',
    badgeBg: 'bg-cyan-600 text-white',
    icon: Baby,
    title: 'Neonatology / NICU Rapid Workup — สิ่งที่ต้องดู, Lab สำคัญ & Neonatal Dose',
    cautionTitle: 'Neonatal Dose & Caution (ขนาดยาและข้อควรระวังในทารกแรกเกิด)',
  },
  OBGYN: {
    border: 'border-fuchsia-200',
    headerBg: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900',
    badgeBg: 'bg-fuchsia-600 text-white',
    icon: HeartHandshake,
    title: 'OB-GYN Rapid Workup — สิ่งที่ต้องดู, Lab สำคัญ & Maternal-Fetal Caution',
    cautionTitle: 'Maternal-Fetal & Neonatal Caution (ความปลอดภัยมารดาและทารก)',
  },
  EYE_ENT: {
    border: 'border-violet-200',
    headerBg: 'bg-violet-50 border-violet-200 text-violet-900',
    badgeBg: 'bg-violet-600 text-white',
    icon: Eye,
    title: 'Eye / ENT Emergency & Rapid Workup — สิ่งที่ต้องดู, Workup สำคัญ & Pediatric Caution',
    cautionTitle: 'Pediatric & Specialty Caution (ข้อควรระวังในเด็กและหัตถการเฉพาะทาง)',
  },
  MED: {
    border: 'border-teal-200',
    headerBg: 'bg-teal-50 border-teal-200 text-teal-900',
    badgeBg: 'bg-teal-600 text-white',
    icon: Stethoscope,
    title: 'อายุรกรรม (Internal Medicine Ward) — แนวทางอ้างอิง & จุดสำคัญที่ต้องประเมิน',
    cautionTitle: 'Special Population / Clinical Caution',
  },
  SURG: {
    border: 'border-amber-200',
    headerBg: 'bg-amber-50 border-amber-200 text-amber-950',
    badgeBg: 'bg-amber-600 text-white',
    icon: Scissors,
    title: 'ศัลยกรรม (Surgery Ward) — แนวทางอ้างอิง, Pre-op & จุดสำคัญที่ต้องประเมิน',
    cautionTitle: 'Surgical & Perioperative Caution',
  },
  ORTHO: {
    border: 'border-indigo-200',
    headerBg: 'bg-indigo-50 border-indigo-200 text-indigo-950',
    badgeBg: 'bg-indigo-600 text-white',
    icon: Bone,
    title: 'ออโธปิดิกส์ (Orthopedics) — ท่า Film, Classification, เกณฑ์ผ่าตัด & วิธีวัดมุม/ระยะ',
    cautionTitle: 'Pediatric & Orthopedic Caution (ข้อควรระวังในเด็กและกระดูก)',
  },
  WARD: {
    border: 'border-teal-200',
    headerBg: 'bg-teal-50 border-teal-200 text-teal-900',
    badgeBg: 'bg-teal-600 text-white',
    icon: BedDouble,
    title: 'Ward Inpatient Protocol — แนวทางอ้างอิง & จุดสำคัญที่ต้องประเมิน',
    cautionTitle: 'Special Population / Clinical Caution',
  },
};

export default function ErQuickWorkupBanner({ protocol, onOpenAlgorithm }) {
  const cfg = THEME[protocol?.setting];
  if (!cfg) return null;
  const Icon = cfg.icon;
  const hasMustCheck = Array.isArray(protocol.must_check_first) && protocol.must_check_first.length > 0;
  const hasKeyLabs = Array.isArray(protocol.key_labs) && protocol.key_labs.length > 0;
  const cpgAge = getCpgAgeInfo(protocol.cpg_verified_date);

  return (
    <div className={`rounded-2xl border bg-white overflow-hidden shadow-xs ${cfg.border}`}>
      <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${cfg.headerBg}`}>
        <div className="flex items-center gap-2 text-xs font-bold">
          <Icon className="w-4 h-4 shrink-0" />
          <span>{cfg.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {cpgAge.isStale && <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">CPG &gt;180 วัน</span>}
          {protocol.triage_hint && <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cfg.badgeBg}`}>{protocol.triage_hint}</span>}
          {protocol.algorithm_link && onOpenAlgorithm && (
            <button type="button" onClick={() => onOpenAlgorithm(protocol.algorithm_link.disease, protocol.algorithm_link.section)} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold hover:bg-slate-700">
              <GitBranch className="w-3 h-3" /> เปิด Algorithm
            </button>
          )}
        </div>
      </div>

      {(protocol.evidence_basis || protocol.source_note) && (
        <div className="px-4 py-2 bg-slate-50/90 border-b border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-700">
          <span className="inline-flex items-center gap-1 font-bold text-indigo-800">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" /> Evidence / Reference:
          </span>
          {protocol.evidence_basis && (
            <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900 font-semibold">
              {protocol.evidence_basis}
            </span>
          )}
          {protocol.source_note && (
            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium">
              Drive: {protocol.source_note}
            </span>
          )}
        </div>
      )}

      {(hasMustCheck || hasKeyLabs) && (
        <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {hasMustCheck && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-amber-600" /> สิ่งที่ต้องประเมินทันที (Must Check)
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                {protocol.must_check_first.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}

          {hasKeyLabs && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-blue-600" /> Lab / Imaging สำคัญ (Key Workup)
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                {protocol.key_labs.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {protocol.ortho_guide && <OrthoSurgicalGuidePanel guide={protocol.ortho_guide} />}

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
