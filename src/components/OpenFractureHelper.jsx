import { useState, useMemo } from 'react';
import { Bone, Copy, Send, AlertTriangle, Clock } from 'lucide-react';
import { GUSTILO_TYPES, evaluateOpenFracture } from '../utils/openFractureCalc';
import { copyToClipboard } from '../utils/formatters';

export default function OpenFractureHelper({ targetCase, onSendOrders, showToast }) {
  const [gustiloType, setGustiloType] = useState('type1');
  const [soilOrBarnyard, setSoilOrBarnyard] = useState(false);
  const [waterExposure, setWaterExposure] = useState(false);
  const [betaLactamAllergy, setBetaLactamAllergy] = useState(false);
  const [weightKg, setWeightKg] = useState(targetCase?.weightKg || '60');
  const [ageYears, setAgeYears] = useState('30');

  const plan = useMemo(
    () => evaluateOpenFracture({ gustiloType, soilOrBarnyard, waterExposure, betaLactamAllergy, weightKg, ageYears }),
    [gustiloType, soilOrBarnyard, waterExposure, betaLactamAllergy, weightKg, ageYears]
  );

  const handleCopy = async () => {
    const text = [
      `=== OPEN FRACTURE MANAGEMENT — GUSTILO ${plan.meta.short.toUpperCase()} (DRAFT) ===`,
      ...plan.orderLines,
      '> ตรวจสอบขนาดยาปรับไต (CrCl) และแนวทาง ATB ประจำโรงพยาบาลก่อนสั่งจริง',
    ].join('\n');
    await copyToClipboard(text);
    showToast(`คัดลอกแผน Open Fracture (${plan.meta.short}) แล้ว`);
  };

  return (
    <div className="rounded-2xl border border-orange-200 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-orange-50 border-b border-orange-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-orange-950">
          <Bone className="w-4 h-4 text-orange-600" />
          Gustilo-Anderson Open Fracture Selector (เลือก Type → คำนวณ ATB ภายใน 1 ชม. & ปริมาณน้ำล้าง OR)
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-orange-200 text-[11px] font-semibold text-orange-900 hover:bg-orange-100">
            <Copy className="w-3 h-3" /> Copy Order
          </button>
          {targetCase && (
            <button type="button" onClick={() => onSendOrders?.(plan.orderLines)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-600 text-white text-[11px] font-semibold hover:bg-orange-700">
              <Send className="w-3 h-3" /> ส่งเข้าเคส {targetCase.code}
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {GUSTILO_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setGustiloType(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${gustiloType === t.id ? 'bg-orange-600 text-white border-orange-600 shadow-2xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-medium text-slate-800">
            <input type="checkbox" checked={soilOrBarnyard} onChange={(e) => setSoilOrBarnyard(e.target.checked)} className="rounded text-orange-600" />
            ปนเปื้อนดิน/ฟาร์ม/อุจจาระ (Auto Type III + Clostridium)
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-medium text-slate-800">
            <input type="checkbox" checked={waterExposure} onChange={(e) => setWaterExposure(e.target.checked)} className="rounded text-orange-600" />
            จมน้ำจืด/น้ำทะเล (Aeromonas/Vibrio)
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-medium text-rose-800">
            <input type="checkbox" checked={betaLactamAllergy} onChange={(e) => setBetaLactamAllergy(e.target.checked)} className="rounded text-rose-600" />
            แพ้ Penicillin / Cephalosporin รุนแรง
          </label>
          <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
            น้ำหนัก (kg):
            <input type="number" min="3" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-16 px-2 py-0.5 rounded-lg border border-slate-200 bg-white font-mono text-xs" />
          </label>
          <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
            อายุ (ปี):
            <input type="number" min="0" value={ageYears} onChange={(e) => setAgeYears(e.target.value)} className="w-14 px-2 py-0.5 rounded-lg border border-slate-200 bg-white font-mono text-xs" />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className={`p-3 rounded-xl border space-y-1.5 ${plan.isType3 ? 'bg-rose-50/70 border-rose-200' : 'bg-teal-50/60 border-teal-200'}`}>
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-600" />
              IV Antibiotics (ให้เข็มแรกภายใน 1 ชม.!) — {plan.meta.short}
              {plan.upgradedToType3 && <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px]">Auto-Upgraded</span>}
            </div>
            <p className="text-[11px] text-slate-600">{plan.meta.criteria}</p>
            <ul className="space-y-1 text-[11px] text-slate-900 font-semibold pt-0.5">
              {plan.abx.map((a, i) => <li key={i}>• {a}</li>)}
            </ul>
            <p className="text-[11px] text-slate-700 pt-0.5">• {plan.duration}</p>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              OR Irrigation, Stabilization & Consult Plan
            </div>
            <p className="text-[11px] text-slate-800">• <strong>ปริมาณน้ำล้างใน OR:</strong> {plan.meta.irrigation}</p>
            <p className="text-[11px] text-slate-800">• <strong>Definitive / OR Timing:</strong> {plan.meta.orTiming}</p>
            <p className="text-[11px] text-slate-800">• <strong>การปรึกษาทีม:</strong> {plan.meta.consult}</p>
            <p className="text-[11px] text-amber-900 font-semibold">• <strong>ER Do Not:</strong> ห้ามดันปลายกระดูกที่โผล่กลับเข้าแผล และห้ามเปิดผ้าปิดแผลดูซ้ำหลายรอบ (ถ่ายรูป 1 ครั้ง)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
