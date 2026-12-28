import { useState, useEffect } from 'react';
import { GitBranch, Wind, Stethoscope, AlertTriangle, ArrowUpRight, Sparkles } from 'lucide-react';
import algorithmsData from '../data/clinicalAlgorithms.json';
import CopdAlgorithmView from './CopdAlgorithmView';
import AsthmaAlgorithmView from './AsthmaAlgorithmView';
import { getCpgAgeInfo } from '../utils/clinicalUtils';

export default function AlgorithmsTab({ initialTarget, onOpenStandingOrder }) {
  const [disease, setDisease] = useState(initialTarget?.disease || 'copd');
  const [sectionHint, setSectionHint] = useState(initialTarget?.section || 'abe');

  useEffect(() => {
    if (initialTarget?.disease) {
      setDisease(initialTarget.disease);
      setSectionHint(initialTarget.section || (initialTarget.disease === 'copd' ? 'abe' : 'exacerbation'));
    }
  }, [initialTarget]);

  const activeData = algorithmsData[disease];
  const ageInfo = getCpgAgeInfo(activeData.verified_date);
  const highlights = disease === 'copd' ? activeData.highlights_2027 : activeData.highlights_2026;

  return (
    <section className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-teal-600" /> Clinical Algorithms (GOLD 2027 & GINA 2026)
          </h1>
          <p className="text-xs text-slate-500">แผนผังการประเมินและตัดสินใจรักษาด่วน ณ จุดดูแล อ้างอิงตรงจากไฟล์ Gold2027.pdf และ GINA 2026.pdf</p>
        </div>

        <div className="flex rounded-xl bg-white border border-slate-200 p-1 self-start shadow-2xs gap-1">
          <button
            type="button"
            id="algo-disease-copd"
            onClick={() => { setDisease('copd'); setSectionHint('abe'); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              disease === 'copd' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wind className="w-3.5 h-3.5" /> COPD (GOLD 2027)
          </button>
          <button
            type="button"
            id="algo-disease-asthma"
            onClick={() => { setDisease('asthma'); setSectionHint('exacerbation'); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              disease === 'asthma' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" /> Asthma (GINA 2026)
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{activeData.source_label} • {activeData.published_label}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[10px] font-mono text-amber-900">
              {algorithmsData.meta.verification_status}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] text-slate-700">
              Verified: {activeData.verified_date}{ageInfo.days !== null ? ` (${ageInfo.days} วัน)` : ''}
            </span>
            {ageInfo.isStale && (
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                CPG เกิน 180 วัน — ควรตรวจสอบอัปเดต!
              </span>
            )}
          </div>
        </div>
        <p className="text-[11px] text-amber-900 leading-relaxed">{algorithmsData.meta.disclaimer}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-600" /> จุดอัปเดตสำคัญ ({activeData.name})
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {activeData.linked_orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => onOpenStandingOrder?.(ord.setting, ord.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-semibold hover:bg-teal-100"
              >
                Standing Order: {ord.label} <ArrowUpRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-700">
          {highlights.map((h, i) => (
            <li key={i} className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5 leading-snug">• {h}</li>
          ))}
        </ul>
      </div>

      {disease === 'copd' ? (
        <CopdAlgorithmView key={`copd-${sectionHint}`} data={algorithmsData.copd} initialSection={sectionHint} />
      ) : (
        <AsthmaAlgorithmView key={`asthma-${sectionHint}`} data={algorithmsData.asthma} initialSection={sectionHint} />
      )}
    </section>
  );
}
