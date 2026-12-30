import { useState } from 'react';
import { GitBranch, CheckSquare, Square, ShieldAlert, HeartPulse, Images, ZoomIn, X } from 'lucide-react';

const KD_SUBTABS = [
  { id: 'pathway', label: 'Complete vs Incomplete KD (Interactive)', icon: GitBranch },
  { id: 'highrisk', label: 'High-Risk & IVIG-Resistant (Table 3)', icon: ShieldAlert },
  { id: 'zscore', label: 'Coronary Z-Score & F/U (Fig. 2)', icon: HeartPulse },
];

export default function KawasakiAlgorithmView({ data, initialSection = 'pathway' }) {
  const [subTab, setSubTab] = useState(KD_SUBTABS.some((t) => t.id === initialSection) ? initialSection : 'pathway');
  const [mode, setMode] = useState('complete'); // 'complete' | 'incomplete'
  const [checkedCriteria, setCheckedCriteria] = useState({});
  const [crpEsrHigh, setCrpEsrHigh] = useState(true);
  const [checkedLabs, setCheckedLabs] = useState({});
  const [echoPositive, setEchoPositive] = useState(false);
  const [zoomImg, setZoomImg] = useState(null);

  const toggle = (setter, id) => setter((prev) => ({ ...prev, [id]: !prev[id] }));
  const criteriaCount = data.principal_criteria.filter((c) => checkedCriteria[c.id]).length;
  const labCount = data.supplemental_labs.filter((l) => checkedLabs[l.id]).length;
  const completeMet = criteriaCount >= 4;
  const incompleteMet = crpEsrHigh && (labCount >= 3 || echoPositive);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
        {KD_SUBTABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" id={`kd-subtab-${id}`} onClick={() => setSubTab(id)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${subTab === id ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'}`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {subTab === 'pathway' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">AHA 2024 Diagnostic &amp; Management Algorithm — เลือก Complete vs Incomplete KD</h3>
                <p className="text-xs text-slate-500">ติ๊กเกณฑ์ทางคลินิกและผล Lab/Echo ด้านล่างเพื่อเช็กแนวทางตัดสินใจเริ่ม IVIG + Aspirin แบบ Real-time</p>
              </div>
              <div className="flex rounded-xl bg-slate-100 p-1 gap-1">
                <button type="button" id="kd-branch-complete" onClick={() => setMode('complete')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${mode === 'complete' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-200'}`}>
                  Complete KD (≥4/5 ข้อ)
                </button>
                <button type="button" id="kd-branch-incomplete" onClick={() => setMode('incomplete')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${mode === 'incomplete' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-700 hover:bg-slate-200'}`}>
                  Incomplete KD (2–3 ข้อ / ทารก ≤6 ด.)
                </button>
              </div>
            </div>

            {mode === 'complete' ? (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 font-semibold text-rose-950">
                  เงื่อนไขตั้งต้น Complete KD (AHA 2024 Box C): ไข้ ≥ 4 วัน (Day 1 = วันเริ่มไข้) + อาการหลัก ≥ 4 จาก 5 ข้อ (ไม่จำเป็นต้องเกิดพร้อมกัน!)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {data.principal_criteria.map((c) => {
                    const on = Boolean(checkedCriteria[c.id]);
                    return (
                      <button key={c.id} type="button" onClick={() => toggle(setCheckedCriteria, c.id)} className={`flex items-start gap-2 text-left p-2.5 rounded-xl border transition-colors ${on ? 'bg-rose-50 border-rose-400 text-rose-950 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
                        {on ? <CheckSquare className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className={`rounded-xl p-3 border font-bold ${completeMet ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-amber-50 border-amber-300 text-amber-950'}`}>
                  {completeMet
                    ? `✓ เข้าเกณฑ์ Complete KD (${criteriaCount}/5 ข้อ) → เริ่ม IVIG 2 g/kg IV + Moderate-dose ASA 30–50 mg/kg/d ทันที! + ทำ Baseline Echo ประเมิน High-Risk (อายุ ≤6 เดือน / Z ≥ 2.5 / KDSS / MAS)`
                    : `ติ๊กแล้ว ${criteriaCount}/5 ข้อ (ยังไม่ครบ 4/5) → หากมีไข้ ≥ 5 วัน + 2–3 ข้อ หรือทารก ≤ 6 เดือนไข้ ≥ 7 วัน ให้กดสลับไปฝั่ง "Incomplete KD" เพื่อประเมิน CRP/ESR + Supplemental Labs + Echo!`}
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-1.5 text-amber-950">
                  <div className="font-bold">Step 1 — Inflammatory Markers Gate (AHA 2024 Box D):</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setCrpEsrHigh(true)} className={`px-3 py-1 rounded-lg font-bold border ${crpEsrHigh ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'}`}>CRP ≥ 3.0 mg/dL และ/หรือ ESR ≥ 40 mm/hr</button>
                    <button type="button" onClick={() => setCrpEsrHigh(false)} className={`px-3 py-1 rounded-lg font-bold border ${!crpEsrHigh ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-300'}`}>CRP &lt; 3.0 mg/dL และ ESR &lt; 40 mm/hr</button>
                  </div>
                </div>
                {crpEsrHigh ? (
                  <>
                    <div className="font-bold text-slate-800">Step 2A — Supplemental Laboratory Criteria (ต้องการ ≥ 3/6 ข้อ):</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {data.supplemental_labs.map((l) => {
                        const on = Boolean(checkedLabs[l.id]);
                        return (
                          <button key={l.id} type="button" onClick={() => toggle(setCheckedLabs, l.id)} className={`flex items-start gap-2 text-left p-2.5 rounded-xl border transition-colors ${on ? 'bg-amber-50 border-amber-400 text-amber-950 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
                            {on ? <CheckSquare className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                            <span>{l.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button type="button" onClick={() => setEchoPositive((v) => !v)} className={`w-full flex items-start gap-2 text-left p-3 rounded-xl border transition-colors ${echoPositive ? 'bg-rose-50 border-rose-400 text-rose-950 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
                      {echoPositive ? <CheckSquare className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                      <span><strong>Step 2B — Positive Echocardiogram:</strong> {data.echo_positive_criteria.join(' | ')}</span>
                    </button>
                    <div className={`rounded-xl p-3 border font-bold ${incompleteMet ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-slate-100 border-slate-300 text-slate-800'}`}>
                      {incompleteMet
                        ? `✓ เข้าเกณฑ์ Incomplete KD (Labs ${labCount}/6${echoPositive ? ' + Echo Positive' : ''}) → รักษาด้วย IVIG 2 g/kg + Aspirin ทันที! (หากอายุ ≤ 6 เดือนหรือ Z ≥ 2.5 ให้เพิ่ม IV Methylprednisolone!)`
                        : `Labs ${labCount}/6 และ Echo ยังไม่บวก → ส่ง Echocardiogram ด่วน (หากยังไม่ทำ) และปรึกษา Ped Cardio / ติดตามอาการและ Lab ซ้ำหากไข้ยังไม่ลง`}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl p-3 border bg-sky-50 border-sky-200 text-sky-950 font-semibold">
                    CRP &lt; 3.0 mg/dL และ ESR &lt; 40 mm/hr → ยังไม่เริ่ม IVIG; ให้ Serial clinical &amp; lab re-evaluation ทุก 24–48 ชม. หากไข้ยังอยู่ และส่ง Echocardiogram ทันทีหากพบ Typical periungual peeling!
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Images className="w-4 h-4 text-rose-600" /> รูปแผนภาพ AHA 2024 &amp; ตัวอย่างเกณฑ์วินิจฉัย Kawasaki Disease (คลิกเพื่อขยาย)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {data.reference_images.map((img, i) => (
                <button key={i} type="button" onClick={() => setZoomImg(img)} className="group text-left rounded-xl border border-slate-200 bg-slate-50 overflow-hidden hover:border-rose-400 transition-colors">
                  <div className="relative h-32 bg-slate-950 flex items-center justify-center overflow-hidden">
                    <img src={img.src} alt={img.title} loading="lazy" className="w-full h-full object-contain group-hover:scale-105 transition-transform" />
                    <span className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-900/80 text-white"><ZoomIn className="w-3 h-3" /></span>
                  </div>
                  <div className="p-2 text-[11px] font-semibold text-slate-800 line-clamp-2">{img.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'highrisk' && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-3 shadow-2xs text-xs">
          <h3 className="text-sm font-bold text-slate-900">AHA 2024 Table 3 — High-Risk Intensification &amp; IVIG-Resistant Management</h3>
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-1 text-rose-950">
            <div className="font-bold">High-Risk Criteria (AHA 2024 Box E):</div>
            <ul className="list-disc pl-4 space-y-0.5">{data.high_risk_criteria.map((h, i) => <li key={i}>{h}</li>)}</ul>
          </div>
          <div className="space-y-2">
            {data.intensification_table.map((row, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="font-bold text-indigo-900">{row.group}</div>
                <div className="text-slate-900 font-medium">{row.regimen}</div>
                <div className="text-[11px] text-slate-600">• {row.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'zscore' && (
        <div className="rounded-2xl border border-teal-200 bg-white p-4 space-y-3 shadow-2xs text-xs overflow-x-auto">
          <h3 className="text-sm font-bold text-slate-900">AHA 2024 Figure 2 — Coronary Artery Aneurysm Z-Score &amp; Antithrombotic Therapy</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="p-2 border border-slate-200">กลุ่มความเสี่ยง (CAA Tier)</th>
                <th className="p-2 border border-slate-200">Z-Score / ขนาด</th>
                <th className="p-2 border border-slate-200">Antithrombotic Regimen</th>
                <th className="p-2 border border-slate-200">Echo Follow-Up &amp; Counseling</th>
              </tr>
            </thead>
            <tbody>
              {data.zscore_tiers.map((r, i) => (
                <tr key={i} className="odd:bg-white even:bg-slate-50/60">
                  <td className="p-2 border border-slate-200 font-bold text-slate-900">{r.tier}</td>
                  <td className="p-2 border border-slate-200 font-semibold text-rose-800">{r.cutoff}</td>
                  <td className="p-2 border border-slate-200 text-slate-800">{r.therapy}</td>
                  <td className="p-2 border border-slate-200 text-slate-600">{r.followup}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {zoomImg && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4" onClick={() => setZoomImg(null)}>
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-2.5 bg-slate-50 border-b flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">{zoomImg.title}</span>
              <button type="button" onClick={() => setZoomImg(null)} className="p-1.5 rounded-lg bg-slate-900 text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="bg-slate-950 p-3 flex-1 overflow-auto flex items-center justify-center">
              <img src={zoomImg.src} alt={zoomImg.title} className="max-h-[80vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
