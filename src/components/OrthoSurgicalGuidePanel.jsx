import { Layers, Scissors, Ruler } from 'lucide-react';

export default function OrthoSurgicalGuidePanel({ guide }) {
  if (!guide) return null;
  const classifications = Array.isArray(guide.classifications) ? guide.classifications : [];
  const indications = Array.isArray(guide.surgical_indications) ? guide.surgical_indications : [];
  const measurements = Array.isArray(guide.measurements) ? guide.measurements : [];

  if (classifications.length === 0 && indications.length === 0 && measurements.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-indigo-200 bg-indigo-50/40 px-4 py-3.5 space-y-3.5 text-xs">
      {classifications.length > 0 && (
        <div className="space-y-2">
          <div className="font-bold text-indigo-950 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            Classification (การจำแนกประเภทมาตรฐาน)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {classifications.map((cls, idx) => (
              <div key={idx} className="rounded-xl bg-white border border-indigo-200/80 p-2.5 space-y-1">
                <div className="font-bold text-indigo-900">{cls.name}</div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700 leading-relaxed">
                  {(cls.details || []).map((line, i) => <li key={i}>{line}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {indications.length > 0 && (
        <div className="rounded-xl bg-rose-50/80 border border-rose-200 p-3 space-y-1.5">
          <div className="font-bold text-rose-950 flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            Surgical Indications (เกณฑ์ผ่าตัด — Displacement / มุมองศา / Instability)
          </div>
          <ul className="list-disc pl-4 space-y-1 text-rose-950 leading-relaxed">
            {indications.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      )}

      {measurements.length > 0 && (
        <div className="space-y-2">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            Radiographic Measurement Guide (วิธีวัดมุมและระยะบนฟิล์ม + ค่าปกติ/Cut-off)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {measurements.map((m, idx) => (
              <div key={idx} className="rounded-xl bg-white border border-slate-200 p-2.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-bold text-slate-900">{m.metric}</span>
                  {m.normal_cutoff && (
                    <span className="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-900 text-[11px] font-semibold">
                      {m.normal_cutoff}
                    </span>
                  )}
                </div>
                <p className="text-slate-700 leading-relaxed">{m.how_to_measure}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
