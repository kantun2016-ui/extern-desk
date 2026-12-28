import { useState } from 'react';

const CONTROL_ITEMS = [
  { key: 'day', label: 'อาการช่วงกลางวัน > 2 ครั้ง/สัปดาห์' },
  { key: 'night', label: 'ตื่นกลางคืนเพราะอาการหอบหืด (อย่างน้อย 1 ครั้ง)' },
  { key: 'saba', label: 'ใช้ยาพ่น SABA reliever > 2 ครั้ง/สัปดาห์ (ไม่นับ ICS-formoterol/ก่อนออกกำลังกาย)' },
  { key: 'limit', label: 'มีข้อจำกัดในการทำกิจวัตรประจำวันจากหอบหืด' },
];

export default function AsthmaControlDxPanel({ diagnosisCriteria }) {
  const [controlFlags, setControlFlags] = useState({});
  const yesCount = Object.values(controlFlags).filter(Boolean).length;

  const status =
    yesCount === 0
      ? { label: 'Well Controlled (0 ข้อ)', cls: 'bg-emerald-50 border-emerald-200 text-emerald-900', hint: 'คุมได้ดีต่อเนื่อง 2–3 เดือน พิจารณาลด Step ลง 25–50% (ห้ามหยุด ICS ทั้งหมดในผู้ใหญ่/วัยรุ่น)' }
      : yesCount <= 2
        ? { label: `Partly Controlled (${yesCount} ข้อ)`, cls: 'bg-amber-50 border-amber-200 text-amber-900', hint: 'เช็กเทคนิคพ่นยา, Adherence, โรคร่วม (Rhinitis/GERD/Obesity) และปัจจัยเสี่ยงก่อนพิจารณา Step up' }
        : { label: `Uncontrolled (${yesCount} ข้อ)`, cls: 'bg-rose-50 border-rose-200 text-rose-900', hint: 'เสี่ยงกำเริบรุนแรงสูง! ตรวจยืนยัน Dx, เทคนิคพ่น, Adherence, เปลี่ยนมา Track 1 (ICS-formoterol) และ Step up' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">Interactive 4-Week Symptom Control Checker (GINA 2026 Table 2A)</h3>
        <p className="text-xs text-slate-500">ติ๊กอาการในช่วง 4 สัปดาห์ที่ผ่านมา (เตือน: ใช้ SABA &gt;=3 หลอด/ปีเสี่ยงกำเริบ, &gt;=12 หลอด/ปีเสี่ยงเสียชีวิต!)</p>
        <div className="space-y-2">
          {CONTROL_ITEMS.map(({ key, label }) => (
            <label key={key} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs text-slate-800">
              <input type="checkbox" checked={!!controlFlags[key]} onChange={() => setControlFlags((p) => ({ ...p, [key]: !p[key] }))} className="mt-0.5 rounded accent-indigo-600" />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <div className={`rounded-xl border p-3 text-xs space-y-1 ${status.cls}`}>
          <div className="font-bold">{status.label}</div>
          <p className="leading-relaxed">{status.hint}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">เกณฑ์การวินิจฉัย Asthma (GINA 2026 Fig. 1 & Table 1)</h3>
        <div className="space-y-2 text-xs">
          {diagnosisCriteria.map((item, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="font-bold text-slate-900">{item.title}</div>
              <p className="text-slate-700 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
