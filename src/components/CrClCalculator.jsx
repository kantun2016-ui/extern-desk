import { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { calculateCockcroftGault } from '../utils/clinicalScores';
import { copyToClipboard } from '../utils/formatters';

export default function CrClCalculator({ showToast }) {
  const [vals, setVals] = useState({ age: '68', weightKg: '65', heightCm: '165', creatinine: '1.8', sex: 'M' });

  const update = (k, v) => setVals((prev) => ({ ...prev, [k]: v }));
  const res = calculateCockcroftGault(vals);

  const handleCopy = async () => {
    const lines = [
      `Cockcroft-Gault CrCl (Drug Dosing Reference):`,
      `- Age ${vals.age} (${vals.sex}), Wt ${vals.weightKg} kg, Ht ${vals.heightCm || '-'} cm, SCr ${vals.creatinine} mg/dL`,
      `- Actual BW CrCl = ${res.crclActual ?? '-'} mL/min`,
      res.ibw ? `- IBW (${res.ibw} kg) CrCl = ${res.crclIbw} mL/min` : null,
      res.adjBw ? `- AdjBW (${res.adjBw} kg) CrCl = ${res.crclAdj} mL/min (แนะนำในผู้ป่วยน้ำหนัก >120% IBW)` : null,
    ].filter(Boolean);
    await copyToClipboard(lines.join('\n'));
    showToast('คัดลอกผล CrCl (Cockcroft-Gault) แล้ว');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">CrCl — Cockcroft-Gault Equation</h2>
          <p className="text-xs text-slate-500">ใช้ประเมิน Creatinine Clearance สำหรับปรับขนาดยา (Antibiotics / Enoxaparin) ตามสูตรโรงพยาบาล</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setVals({ age: '', weightKg: '', heightCm: '', creatinine: '', sex: 'M' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">
            <RotateCcw className="w-3.5 h-3.5" /> ล้างค่า
          </button>
          <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
            <Copy className="w-3.5 h-3.5" /> Copy Result
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <label className="block text-xs font-semibold text-slate-700">
          เพศ (Sex)
          <select value={vals.sex} onChange={(e) => update('sex', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
            <option value="M">ชาย (×1.0)</option>
            <option value="F">หญิง (×0.85)</option>
          </select>
        </label>
        {[
          ['age', 'อายุ (ปี)', '68'],
          ['weightKg', 'น้ำหนัก (kg)', '65'],
          ['heightCm', 'ส่วนสูง (cm)', '165'],
          ['creatinine', 'SCr (mg/dL)', '1.8'],
        ].map(([key, label, ph]) => (
          <label key={key} className="block text-xs font-semibold text-slate-700">
            {label}
            <input type="number" step="0.01" value={vals[key]} onChange={(e) => update(key, e.target.value)} placeholder={ph} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-500" />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`p-3.5 rounded-xl border ${res.crclActual !== null && res.crclActual < 30 ? 'bg-red-50 border-red-200' : 'bg-teal-50/70 border-teal-200'}`}>
          <div className="text-[11px] font-semibold uppercase text-slate-600">CrCl (Actual BW)</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.crclActual ?? '-'} <span className="text-xs font-normal">mL/min</span></div>
          {res.crclActual !== null && res.crclActual < 30 && <div className="text-[11px] font-semibold text-red-700 mt-0.5">CrCl &lt;30 — ตรวจสอบการปรับขนาดยาทุกตัว</div>}
        </div>
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-semibold uppercase text-slate-600">CrCl (Ideal BW)</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.crclIbw ?? '-'} <span className="text-xs font-normal">mL/min</span></div>
          <div className="text-[11px] text-slate-500 mt-0.5">{res.ibw ? `IBW = ${res.ibw} kg` : 'กรอกส่วนสูงเพื่อคำนวณ IBW'}</div>
        </div>
        <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/60">
          <div className="text-[11px] font-semibold uppercase text-blue-800">CrCl (Adjusted BW)</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{res.crclAdj ?? '-'} <span className="text-xs font-normal">mL/min</span></div>
          <div className="text-[11px] text-blue-900 mt-0.5">{res.adjBw ? `AdjBW = ${res.adjBw} kg (น้ำหนัก >120% IBW)` : 'แสดงอัตโนมัติเมื่อน้ำหนัก >120% IBW'}</div>
        </div>
      </div>
    </div>
  );
}
