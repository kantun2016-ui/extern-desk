import { AlertTriangle, Sparkles } from 'lucide-react';
import algorithmsData from '../data/clinicalAlgorithms.json';
import CopdAlgorithmView from './CopdAlgorithmView';
import AsthmaAlgorithmView from './AsthmaAlgorithmView';
import KawasakiAlgorithmView from './KawasakiAlgorithmView';
import { getCpgAgeInfo } from '../utils/clinicalUtils';

export default function InlineAlgorithmPanel({ disease, section }) {
  const activeData = algorithmsData[disease];
  if (!activeData) return null;

  const ageInfo = getCpgAgeInfo(activeData.verified_date);
  const highlights = activeData.highlights_2027 || activeData.highlights_2026 || activeData.highlights_2024 || [];
  const initialSection = section || (disease === 'kawasaki' ? 'pathway' : 'exacerbation');

  return (
    <div className="space-y-4">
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

      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-2xs">
        <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-teal-600" /> จุดอัปเดตสำคัญ ({activeData.name})
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-700">
          {highlights.map((h, i) => (
            <li key={i} className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5 leading-snug">• {h}</li>
          ))}
        </ul>
      </div>

      {disease === 'copd' ? (
        <CopdAlgorithmView key={`copd-${initialSection}`} data={algorithmsData.copd} initialSection={initialSection} />
      ) : disease === 'kawasaki' ? (
        <KawasakiAlgorithmView key={`kawasaki-${initialSection}`} data={algorithmsData.kawasaki} initialSection={initialSection} />
      ) : (
        <AsthmaAlgorithmView key={`asthma-${initialSection}`} data={algorithmsData.asthma} initialSection={initialSection} />
      )}
    </div>
  );
}
