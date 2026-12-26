import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { calculateAnionGapAndCorrectedNa } from '../utils/clinicalScores';
import { copyToClipboard } from '../utils/formatters';

export default function AnionGapCalculator({ showToast }) {
  const [vals, setVals] = useState({ na: '132', cl: '96', hco3: '12', glucose: '480', albumin: '3.5' });

  const update = (k, v) => setVals((prev) => ({ ...prev, [k]: v }));
  const res = calculateAnionGapAndCorrectedNa(vals);

  const handleCopy = async () => {
    const lines = [
      `Anion Gap & Corrected Na:`,
      `- Na ${vals.na}, Cl ${vals.cl}, HCO3 ${vals.hco3}, Glucose ${vals.glucose}, Albumin ${vals.albumin || '4.0'}`,
      `- Anion Gap = ${res.anionGap ?? '-'} mEq/L (Albumin-corrected AG = ${res.correctedAg ?? '-'})`,
      `- Corrected Na (+1.6) = ${res.correctedNa16 ?? '-'} mEq/L${res.correctedNa24 ? ` | (+2.4 if Glu>400) = ${res.correctedNa24} mEq/L` : ''}`,
    ];
    await copyToClipboard(lines.join('\n'));
    showToast('คัดลอกผล Anion Gap & Corrected Na แล้ว');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Anion Gap & Corrected Sodium (DKA / Metabolic)</h2>
          <p className="text-xs text-slate-500">คำนวณ AG, Albumin-corrected AG และ Corrected Na ตามระดับน้ำตาล</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setVals({ na: '', cl: '', hco3: '', glucose: '', albumin: '' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">
            <RotateCcw className="w-3.5 h-3.5" /> ล้างค่า
          </button>
          <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
            <Copy className="w-3.5 h-3.5" /> Copy Result
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['na', 'Na+ (mEq/L)', '132'],
          ['cl', 'Cl- (mEq/L)', '96'],
          ['hco3', 'HCO3- (mEq/L)', '12'],
          ['glucose', 'Glucose (mg/dL)', '480'],
          ['albumin', 'Albumin (g/dL)', '4.0'],
        ].map(([key, label, ph]) => (
          <label key={key} className="block text-xs font-semibold text-slate-700">
            {label}
            <input
              type="number"
              step="0.1"
              value={vals[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={ph}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-500"
            />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`p-3.5 rounded-xl border ${res.anionGap !== null && res.anionGap > 12 ? 'bg-red-50 border-red-200' : 'bg-teal-50/70 border-teal-200'}`}>
          <div className="text-[11px] font-semibold uppercase text-slate-600">Anion Gap (ปกติ 8–12)</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.anionGap ?? '-'} <span className="text-xs font-normal">mEq/L</span></div>
          {res.anionGap !== null && res.anionGap > 12 && <div className="text-[11px] font-semibold text-red-700 mt-0.5">High Anion Gap Metabolic Acidosis (HAGMA)</div>}
        </div>
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-semibold uppercase text-slate-600">Albumin-Corrected AG</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.correctedAg ?? '-'} <span className="text-xs font-normal">mEq/L</span></div>
          <div className="text-[11px] text-slate-500 mt-0.5">AG + 2.5 × (4.0 − Albumin)</div>
        </div>
        <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/60">
          <div className="text-[11px] font-semibold uppercase text-blue-800">Corrected Na+</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.correctedNa16 ?? '-'} <span className="text-xs font-normal">mEq/L</span></div>
          <div className="text-[11px] text-blue-900 mt-0.5">
            {res.correctedNa24 ? `สูตร 2.4 (Glu >400): ${res.correctedNa24} mEq/L` : 'สูตร Katz (+1.6 ต่อ Glu ทุก 100)'}
          </div>
        </div>
      </div>
    </div>
  );
}
