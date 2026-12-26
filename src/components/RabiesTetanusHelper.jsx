import { useState, useMemo } from 'react';
import { Syringe, CalendarClock, Copy, Send, AlertTriangle } from 'lucide-react';
import { evaluateRabiesPlan, evaluateTetanusPlan } from '../utils/rabiesTetanusCalc';
import { copyToClipboard } from '../utils/formatters';

const WHO_CATS = [
  ['cat1', 'WHO Cat I (เลียผิวปกติ)'],
  ['cat2', 'WHO Cat II (ถลอกไม่มีเลือด)'],
  ['cat3', 'WHO Cat III (เลือดออก/ทะลุผิว/เยื่อเมือก)'],
];

const RABIES_IMM = [
  ['none_or_incomplete', 'ไม่เคยฉีด / <3 เข็ม / ไม่ทราบ'],
  ['complete_lte6m', 'เคยครบ >=3 เข็ม (<=6 เดือน)'],
  ['complete_gt6m', 'เคยครบ >=3 เข็ม (>6 เดือน)'],
  ['immunocompromised', 'ภูมิคุ้มกันบกพร่อง (HIV/Steroid)'],
];

const TETANUS_IMM = [
  ['lt3_or_unknown', '<3 เข็ม / ไม่ทราบ'],
  ['complete_lte5y', 'ครบ >=3 เข็ม (<=5 ปี)'],
  ['complete_5_10y', 'ครบ >=3 เข็ม (5–10 ปี)'],
  ['complete_gt10y', 'ครบ >=3 เข็ม (>10 ปี)'],
];

export default function RabiesTetanusHelper({ targetCase, onSendOrders, showToast }) {
  const [whoCat, setWhoCat] = useState('cat3');
  const [rabiesImmunity, setRabiesImmunity] = useState('none_or_incomplete');
  const [route, setRoute] = useState('trc_id');
  const [woundType, setWoundType] = useState('dirty');
  const [tetanusImmunity, setTetanusImmunity] = useState('lt3_or_unknown');
  const [weightKg, setWeightKg] = useState(targetCase?.weightKg || '60');
  const [ageYears, setAgeYears] = useState('30');

  const isImmunocomp = rabiesImmunity === 'immunocompromised';
  const rabies = useMemo(() => evaluateRabiesPlan({ whoCat, rabiesImmunity, weightKg, route }), [whoCat, rabiesImmunity, weightKg, route]);
  const tetanus = useMemo(() => evaluateTetanusPlan({ woundType, tetanusImmunity, isImmunocomp, ageYears, weightKg }), [woundType, tetanusImmunity, isImmunocomp, ageYears, weightKg]);

  const combinedLines = [...rabies.orderLines, ...tetanus.orderLines];

  const handleCopy = async () => {
    const text = [
      '=== RABIES & TETANUS VACCINATION PLAN (DRAFT) ===',
      `Rabies: ${rabies.summary}`,
      ...rabies.appointments.map((a) => `  - ${a.label}: ${a.date} (${a.note})`),
      `RIG: ${rabies.rigText}`,
      '',
      `Tetanus: ${tetanus.summary}`,
      ...tetanus.appointments.map((a) => `  - ${a.label}: ${a.date} (${a.note})`),
      `TIG: ${tetanus.tigText}`,
      '> ตรวจสอบสูตรวัคซีน/Skin Test ERIG ตามแนวทาง รพ. ก่อนฉีดจริง',
    ].join('\n');
    await copyToClipboard(text);
    showToast('คัดลอกแผนฉีดยาและตารางนัด Rabies + Tetanus แล้ว');
  };

  return (
    <div className="rounded-2xl border border-indigo-200 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-indigo-50 border-b border-indigo-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
          <Syringe className="w-4 h-4 text-indigo-600" />
          ตารางนัดฉีด Rabies & Tetanus (คำนวณอัตโนมัติตาม WHO Cat + ประวัติวัคซีน + แผล Dirty/Clean)
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100">
            <Copy className="w-3 h-3" /> Copy ใบนัด
          </button>
          {targetCase && (
            <button type="button" onClick={() => onSendOrders?.(combinedLines.map((l) => `[VACCINE] ${l}`))} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold hover:bg-indigo-700">
              <Send className="w-3 h-3" /> ส่งเข้าเคส {targetCase.code}
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3 text-xs">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Rabies Inputs */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-800">1. ประเมิน Rabies (WHO Category & ประวัติวัคซีน)</div>
            <div className="flex flex-wrap gap-1.5">
              {WHO_CATS.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setWhoCat(id)} className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${whoCat === id ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'}`}>{label}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {RABIES_IMM.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRabiesImmunity(id)} className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${rabiesImmunity === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}>{label}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                น้ำหนัก (kg):
                <input type="number" min="1" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono text-xs" />
              </label>
              <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5">
                {[['trc_id', 'TRC-ID (0,3,7,28)'], ['essen_im', 'ESSEN IM (0,3,7,14,28)']].map(([r, lbl]) => (
                  <button key={r} type="button" onClick={() => setRoute(r)} className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${route === r ? 'bg-teal-600 text-white' : 'text-slate-600'}`}>{lbl}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Tetanus Inputs */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="font-bold text-slate-800">2. ประเมิน Tetanus (ลักษณะแผล & ประวัติวัคซีน dT)</div>
            <div className="flex flex-wrap gap-1.5">
              {[['dirty', 'Dirty / Bite Wound (แผลสัตว์กัด/ปนเปื้อน/ลึก)'], ['clean', 'Clean Minor Wound (แผลสะอาดตื้น)']].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setWoundType(id)} className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${woundType === id ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200'}`}>{label}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TETANUS_IMM.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setTetanusImmunity(id)} className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${tetanusImmunity === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}>{label}</button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 pt-1">
              อายุผู้ป่วย (ปี — เด็ก &lt;7 ปีใช้ DTP/DT &amp; TIG 4 IU/kg):
              <input type="number" min="0" value={ageYears} onChange={(e) => setAgeYears(e.target.value)} className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono text-xs" />
            </label>
          </div>
        </div>

        {/* Computed Outputs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className={`p-3 rounded-xl border space-y-1.5 ${rabies.needRig ? 'bg-rose-50/70 border-rose-200' : 'bg-teal-50/60 border-teal-200'}`}>
            <div className="font-bold text-slate-900 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5 text-teal-700" /> แผน Rabies PEP & ตารางนัด</div>
            <p className="text-[11px] font-semibold text-slate-800">{rabies.summary}</p>
            <p className={`text-[11px] font-bold ${rabies.needRig ? 'text-rose-800' : 'text-slate-600'}`}>• RIG: {rabies.rigText}</p>
            {rabies.appointments.length > 0 && (
              <ul className="space-y-0.5 text-[11px] text-slate-700 pt-0.5">
                {rabies.appointments.map((a, i) => <li key={i}>• <strong>{a.label}</strong>: <span className="font-mono font-bold text-teal-900">{a.date}</span> — {a.note}</li>)}
              </ul>
            )}
          </div>

          <div className={`p-3 rounded-xl border space-y-1.5 ${tetanus.needTig ? 'bg-amber-50/80 border-amber-300' : 'bg-blue-50/60 border-blue-200'}`}>
            <div className="font-bold text-slate-900 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5 text-blue-700" /> แผน Tetanus (dT/DTP) & TIG</div>
            <p className="text-[11px] font-semibold text-slate-800">{tetanus.summary}</p>
            <p className={`text-[11px] font-bold flex items-start gap-1 ${tetanus.needTig ? 'text-amber-900' : 'text-slate-600'}`}>
              {tetanus.needTig && <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />}
              <span>• TIG: {tetanus.tigText}</span>
            </p>
            {tetanus.appointments.length > 0 && (
              <ul className="space-y-0.5 text-[11px] text-slate-700 pt-0.5">
                {tetanus.appointments.map((a, i) => <li key={i}>• <strong>{a.label}</strong>: <span className="font-mono font-bold text-blue-900">{a.date}</span> — {a.note}</li>)}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
