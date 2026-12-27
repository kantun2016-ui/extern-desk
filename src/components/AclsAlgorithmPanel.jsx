import { useState, useEffect } from 'react';
import { HeartPulse, Maximize2, X, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react';

export const ACLS_ALGORITHMS = [
  {
    id: 'er-cardiac-arrest',
    badge: 'ACLS 2025',
    shortLabel: 'Cardiac Arrest (VF/pVT • PEA/Asystole)',
    title: 'AHA 2025 Adult Cardiac Arrest Algorithm (VF/pVT & Asystole/PEA)',
    src: '/acls/acls-2025-arrest.webp',
    sourceRef: '2025 AHA Guidelines for CPR & ECC (Y5/TheHeart/CPG/ACLS AHA 2025.pdf)',
    highlights: [
      'IV access first-line (IO alternative) • ตัด Endotracheal (ET) drug route ออกจาก 2025 Guideline',
      'Biphasic start 200 J (200→300→360 J) • Epinephrine 1 mg IV q3–5min (Asystole/PEA ให้ ASAP)',
      'Refractory VF/pVT: Amiodarone 300→150 mg หรือ Lidocaine 1–1.5→0.5–0.75 mg/kg • ไม่แนะนำให้ Ca/NaHCO3/Mg แบบ Routine',
    ],
  },
  {
    id: 'er-tachyarrhythmia',
    badge: 'ACLS 2025',
    shortLabel: 'Tachycardia w/ Pulse',
    title: 'AHA 2025 Adult Tachycardia With a Pulse Algorithm',
    src: '/acls/acls-2025-tachycardia.webp',
    sourceRef: '2025 AHA Guidelines for CPR & ECC (Y5/TheHeart/CPG/ACLS AHA 2025.pdf)',
    highlights: [
      'Unstable → Synchronized Cardioversion ทันที: AF/AFlutter 200 J • Narrow-complex / Monomorphic VT 100 J',
      'Polymorphic VT → Unsynchronized High-Energy Defibrillation ทันที (Long QT: IV MgSO4 + แก้ Hypo-K)',
      'Stable Regular Narrow/Monomorphic: Adenosine 6 mg → 12 mg IV rapid push + NSS flush (ห้ามใน Irregular WCT/Pre-excited AF!)',
    ],
  },
  {
    id: 'er-bradycardia',
    badge: 'ACLS 2025',
    shortLabel: 'Bradycardia w/ Pulse',
    title: 'AHA 2025 Adult Bradycardia With a Pulse Algorithm',
    src: '/acls/acls-2025-bradycardia.webp',
    sourceRef: '2025 AHA Guidelines for CPR & ECC (Y5/TheHeart/CPG/ACLS AHA 2025.pdf)',
    highlights: [
      'Atropine 1 mg IV bolus q3–5min (max 3 mg) — หากไม่ตอบสนอง / High-degree AV block → TCP หรือ Infusion',
      'Transcutaneous Pacing (TCP): ตั้ง HR 60–80/min, ไต่ Output จน Capture + เพิ่ม 10% (เช็กทั้ง Electrical & Mechanical capture!)',
      'Infusion: Dopamine 5–20 mcg/kg/min หรือ Epinephrine 2–10 mcg/min + ประสาน Transvenous Pacing เมื่อเสถียร',
    ],
  },
  {
    id: 'ped-nrp-2025',
    badge: 'NRP 2025',
    shortLabel: 'Neonatal Resus (NRP 2025)',
    title: 'AHA/AAP 2025 Neonatal Resuscitation Algorithm (NRP)',
    src: '/acls/nrp-2025-algorithm.webp',
    sourceRef: '2025 AHA/AAP Guidelines for Neonatal Resuscitation (Y5/TheHeart/2025 Neonnatal resus.pdf)',
    highlights: [
      'Golden Minute (1 min): ประเมิน Term / Tone / Breathing → ถ้าไม่ดี: Warm, Dry, Position, Stimulate/Clear airway → Apnea/Gasping หรือ HR <100 ให้ PPV + Preductal SpO2',
      'HR ยัง <100 → Ventilation corrective steps (MR. SOPA) + พิจารณา ETT หรือ Laryngeal Mask (LMA) + Cardiac monitor',
      'HR <60 → Intubate/LMA + กดหน้าอก 3:1 (2 thumb-encircling) + 100% O2 + เปิด UVC/IO → ยัง <60 ให้ UVC/IO Epinephrine 0.01–0.03 mg/kg (+ 3 mL flush) q3–5min & หา Hypovolemia/Pneumothorax',
    ],
  },
];

export const ACLS_PROTOCOL_IDS = ACLS_ALGORITHMS.map((a) => a.id);

export default function AclsAlgorithmPanel({ activeProtocolId, onSelectProtocol }) {
  const [selectedId, setSelectedId] = useState(
    ACLS_PROTOCOL_IDS.includes(activeProtocolId) ? activeProtocolId : 'er-cardiac-arrest'
  );
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    if (ACLS_PROTOCOL_IDS.includes(activeProtocolId)) setSelectedId(activeProtocolId);
  }, [activeProtocolId]);

  const current = ACLS_ALGORITHMS.find((a) => a.id === selectedId) || ACLS_ALGORITHMS[0];
  const isNrp = current.id === 'ped-nrp-2025';

  const handlePick = (id) => {
    setSelectedId(id);
    if (onSelectProtocol) onSelectProtocol(id);
  };

  return (
    <div className={`rounded-2xl border ${isNrp ? 'border-sky-200' : 'border-red-200'} bg-white overflow-hidden shadow-xs`}>
      <div className={`px-4 py-3 bg-gradient-to-r ${isNrp ? 'from-sky-600 to-teal-600' : 'from-red-600 to-rose-600'} text-white flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center gap-2 text-xs font-bold">
          <HeartPulse className="w-4 h-4 shrink-0" />
          <span>{isNrp ? 'AHA/AAP 2025 Neonatal Resuscitation Official Algorithm' : 'AHA 2025 ACLS & NRP Official Algorithms (CPR & ECC)'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setZoomScale(1); setZoomOpen(true); }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
          >
            <Maximize2 className="w-3.5 h-3.5" /> ขยายเต็มจอ
          </button>
          <a
            href={current.src}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" /> เปิดรูปเต็ม
          </a>
        </div>
      </div>

      <div className="p-3 bg-rose-50/50 border-b border-slate-200 flex flex-wrap gap-1.5">
        {ACLS_ALGORITHMS.map((alg) => (
          <button
            key={alg.id}
            type="button"
            onClick={() => handlePick(alg.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              alg.id === current.id
                ? (alg.id === 'ped-nrp-2025' ? 'bg-sky-600 text-white border-sky-600 shadow-2xs' : 'bg-red-600 text-white border-red-600 shadow-2xs')
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {alg.shortLabel}
          </button>
        ))}
      </div>

      <div className="px-4 py-2.5 bg-amber-50/70 border-b border-amber-200/80 space-y-1 text-[11px] text-amber-950">
        <div className={`font-bold ${isNrp ? 'text-sky-900' : 'text-red-900'}`}>{current.title}</div>
        {current.highlights.map((h, i) => (
          <div key={i} className="leading-snug">• {h}</div>
        ))}
      </div>

      <div className="p-3 bg-slate-50 flex flex-col items-center">
        <button
          type="button"
          onClick={() => { setZoomScale(1); setZoomOpen(true); }}
          className="group relative w-full max-w-4xl rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs hover:border-red-300 transition-colors cursor-zoom-in"
          title="แตะเพื่อขยายเต็มจอ"
        >
          <img
            src={current.src}
            alt={current.title}
            className="w-full h-auto block"
            loading="eager"
          />
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-semibold opacity-90 group-hover:opacity-100">
            แตะที่รูปเพื่อขยายซูม
          </span>
        </button>
        <p className="mt-2 text-[11px] text-slate-500 text-center">
          แหล่งอ้างอิง: {current.sourceRef} • รองรับการเปิดดูแบบ Offline
        </p>
      </div>

      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col">
          <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs font-bold truncate">{current.title}</span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setZoomScale((s) => Math.max(0.75, +(s - 0.25).toFixed(2)))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20" aria-label="ย่อ">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono w-12 text-center">{Math.round(zoomScale * 100)}%</span>
              <button type="button" onClick={() => setZoomScale((s) => Math.min(2.5, +(s + 0.25).toFixed(2)))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20" aria-label="ขยาย">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => setZoomOpen(false)} className="ml-2 p-1.5 rounded-lg bg-red-600 hover:bg-red-700" aria-label="ปิด">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-3 flex justify-center items-start">
            <img
              src={current.src}
              alt={current.title}
              style={{ width: `${Math.round(zoomScale * 100)}%`, maxWidth: zoomScale <= 1 ? '1000px' : 'none' }}
              className="h-auto rounded-lg bg-white shadow-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
