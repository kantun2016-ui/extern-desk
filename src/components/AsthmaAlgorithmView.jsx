import { useState } from 'react';
import { ClipboardCheck, Layers, Baby, Siren, ShieldAlert } from 'lucide-react';
import { ClinicalChecklistCard } from './AlgorithmFlowSection';
import AsthmaControlDxPanel from './AsthmaControlDxPanel';

const ASTHMA_SUBTABS = [
  { id: 'exacerbation', label: 'Acute Exacerbation (Fig. 9)', icon: Siren },
  { id: 'adults', label: 'Adults/Adol 12+y (Track 1 & 2)', icon: Layers },
  { id: 'children', label: 'Children 6–11y (Fig. 8)', icon: Baby },
  { id: 'dx_control', label: 'Diagnosis & Control', icon: ClipboardCheck },
];

export default function AsthmaAlgorithmView({ data, initialSection = 'exacerbation' }) {
  const [subTab, setSubTab] = useState(ASTHMA_SUBTABS.some((t) => t.id === initialSection) ? initialSection : 'exacerbation');
  const [track, setTrack] = useState('track1');
  const [severity, setSeverity] = useState('moderate');

  const activeTriage = data.exacerbation_triage[severity];
  const stepsList = track === 'track1' ? data.adult_track1 : data.adult_track2;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
        {ASTHMA_SUBTABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            id={`asthma-subtab-${id}`}
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              subTab === id ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {subTab === 'exacerbation' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">GINA 2026 Acute Asthma Exacerbation Algorithm (Fig. 9)</h3>
                <p className="text-xs text-slate-500">เช็ก Anaphylaxis ก่อนเสมอ (ให้ Epinephrine IM ทันที!) • Target SpO2 = 92–95% • ห้ามให้ Sedatives</p>
              </div>
              <div className="flex gap-1.5">
                {[
                  ['mild', 'Mild', 'bg-emerald-600'],
                  ['moderate', 'Moderate', 'bg-amber-600'],
                  ['severe', 'Severe / Life-Threatening', 'bg-rose-600'],
                ].map(([key, label, activeBg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSeverity(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      severity === key ? `${activeBg} text-white border-transparent` : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-900">เกณฑ์ประเมิน — {activeTriage.label}</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  {activeTriage.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 space-y-1.5">
                <div className="font-bold text-teal-900">ลำดับการรักษาทันที (Immediate Actions)</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-800 leading-relaxed">
                  {activeTriage.actions.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <ClinicalChecklistCard title="เกณฑ์จำหน่าย & นัดติดตามหลังกำเริบ (GINA 2026 Fig. 9 & p.35–37)" items={data.discharge_checklist} tone="teal" />
        </div>
      )}

      {subTab === 'adults' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">GINA 2026 Adults & Adolescents (12+ Years) — Stepwise Treatment (Fig. 5–7)</h3>
                <p className="text-xs text-slate-500">วงจร Assess -&gt; Adjust -&gt; Review ทุกครั้ง • Track 1 ใช้หลอดเดียว (ICS-formoterol) ลดกำเริบรุนแรงได้ดีกว่า Track 2</p>
              </div>
              <div className="flex rounded-xl bg-slate-100 p-1 gap-1">
                <button type="button" onClick={() => setTrack('track1')} className={`px-3 py-1 rounded-lg text-xs font-semibold ${track === 'track1' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}>
                  Track 1 (Preferred — ICS-formoterol)
                </button>
                <button type="button" onClick={() => setTrack('track2')} className={`px-3 py-1 rounded-lg text-xs font-semibold ${track === 'track2' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>
                  Track 2 (Alternative — ICS-SABA/SABA)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {stepsList.map((item, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5 flex flex-col">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-indigo-900">{item.step}</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-semibold">{item.badge}</span>
                  </div>
                  <div className="font-semibold text-slate-900 leading-snug">{item.regimen}</div>
                  <p className="text-slate-600 leading-relaxed mt-auto pt-1 border-t border-slate-200/70">{item.dose}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 font-medium flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{track === 'track1' ? 'RELIEVER (ทุก Step): As-needed low-dose ICS-formoterol (สูงสุด 12 puffs/24 ชม. ของ Budesonide-formoterol 160/4.5 mcg)' : 'RELIEVER (Track 2): แนะนำ As-needed low-dose ICS-SABA (หรือ SABA เฉพาะเมื่อไม่มี AIR — ต้องมั่นใจว่าใช้ ICS ประจำ!)'}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs overflow-x-auto">
            <h3 className="text-sm font-bold text-slate-900">Initial Treatment Selection (GINA 2026 Table 3 — ผู้ใหญ่และวัยรุ่น)</h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-2 border border-slate-200">อาการแรกพบ (Presenting Symptoms)</th>
                  <th className="p-2 border border-slate-200">Track 1 (Preferred)</th>
                  <th className="p-2 border border-slate-200">Track 2 (Alternative)</th>
                </tr>
              </thead>
              <tbody>
                {data.initial_selection_adult.map((row, i) => (
                  <tr key={i} className="odd:bg-white even:bg-slate-50/50">
                    <td className="p-2 border border-slate-200 font-medium text-slate-800">{row.presentation}</td>
                    <td className="p-2 border border-slate-200 text-indigo-900 font-semibold">{row.track1}</td>
                    <td className="p-2 border border-slate-200 text-slate-700">{row.track2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'children' && (
        <div className="rounded-2xl border border-sky-200 bg-white p-4 space-y-3 shadow-2xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900">GINA 2026 Children 6–11 Years — Stepwise Algorithm (Fig. 8 & Table 7)</h3>
            <p className="text-xs text-slate-500">Reliever: As-needed low-dose ICS-formoterol หรือ ICS-SABA (หรือ SABA หากไม่มี AIR) • ห้ามรักษาด้วย SABA เดี่ยว!</p>
          </div>
          <div className="space-y-2 text-xs">
            {data.children_steps.map((c, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-3 grid grid-cols-1 md:grid-cols-12 gap-2 bg-slate-50/60">
                <div className="md:col-span-2 font-bold text-sky-800">{c.step}</div>
                <div className="md:col-span-6 text-slate-900 font-medium leading-relaxed"><span className="text-sky-700 font-bold">Preferred: </span>{c.preferred}</div>
                <div className="md:col-span-4 text-slate-600 leading-relaxed"><span className="font-semibold">Other: </span>{c.other}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'dx_control' && <AsthmaControlDxPanel diagnosisCriteria={data.diagnosis_criteria} />}
    </div>
  );
}
