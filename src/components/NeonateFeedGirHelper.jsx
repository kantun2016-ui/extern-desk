import { useState, useMemo, useEffect } from 'react';
import { Baby, ChevronDown, ChevronUp, Copy, Send, AlertTriangle, ArrowDownToLine } from 'lucide-react';
import {
  TFI_PRESETS, MILK_CALORIES, FEED_SCHEDULES,
  calcNeonateMilkAndFluid, calcNeonateGir, buildNeonateOrderLines,
} from '../utils/neonateCalc';
import NeonateTpnPanel from './NeonateTpnPanel';
import { copyToClipboard } from '../utils/formatters';

export default function NeonateFeedGirHelper({ targetCase, onSendOrders, showToast }) {
  const [open, setOpen] = useState(true);
  const [gestation, setGestation] = useState('term');
  const [weightKg, setWeightKg] = useState('3.0');
  const [tfi, setTfi] = useState('80');
  const [feedsPerDay, setFeedsPerDay] = useState(8);
  const [milkCalId, setMilkCalId] = useState('20');
  const [actualMilkPerFeed, setActualMilkPerFeed] = useState('');
  const [dextrosePct, setDextrosePct] = useState('10');
  const [ivRateMlHr, setIvRateMlHr] = useState('10');
  const [targetGir, setTargetGir] = useState('6');

  useEffect(() => {
    const w = parseFloat(targetCase?.weightKg);
    if (w > 0 && w <= 6) setWeightKg(String(w));
  }, [targetCase?.id, targetCase?.weightKg]);

  const milk = useMemo(
    () => calcNeonateMilkAndFluid({ weightKg, tfiMlKgDay: tfi, feedsPerDay, milkCalId, actualMilkPerFeed }),
    [weightKg, tfi, feedsPerDay, milkCalId, actualMilkPerFeed]
  );
  const gir = useMemo(
    () => calcNeonateGir({ weightKg, dextrosePct, ivRateMlHr, targetGir }),
    [weightKg, dextrosePct, ivRateMlHr, targetGir]
  );
  const totalKcalKgDay = milk && gir ? Math.round((milk.enteralKcalKgDay + gir.ivKcalKgDay) * 10) / 10 : null;
  const orderLines = useMemo(() => buildNeonateOrderLines({ milk, gir, dextrosePct, ivRateMlHr }), [milk, gir, dextrosePct, ivRateMlHr]);

  const handleCopy = async () => {
    if (!orderLines.length) return showToast('กรุณากรอกน้ำหนักและค่าที่ต้องการคำนวณก่อน', 'error');
    const cleanLines = orderLines.map((l) => `- ${l.replace(/^\[[^\]]+\]\s*/, '').replace(/[*#]/g, '')}`);
    await copyToClipboard(['ORDER FOR CONTINUATION', '', 'Fluids & Diet', ...cleanLines].join('\n'));
    showToast('คัดลอกคำสั่งนม & GIR ทารกแรกเกิดแล้ว');
  };

  return (
    <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/80 to-white overflow-hidden shadow-xs">
      <button type="button" onClick={() => setOpen((o) => !o)} className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-sky-50/70 transition-colors">
        <div className="flex items-center gap-2 min-w-0">
          <Baby className="w-4 h-4 text-sky-600 shrink-0" />
          <span className="text-xs font-bold text-sky-950">เครื่องมือคำนวณนม (Milk/TFI), GIR &amp; TPN ทารกแรกเกิด (Neonate)</span>
          {milk && <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold">Full feed {milk.fullMilkPerFeed} mL × {milk.feeds} | GIR {gir?.gir ?? '-'} | TPN พร้อมใช้</span>}
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-sky-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-sky-600 shrink-0" />}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-sky-100 space-y-3 text-xs">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
            {/* LEFT: MILK & TFI */}
            <div className="rounded-xl bg-white border border-sky-200/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sky-900">1. คิดนม &amp; Total Fluid Intake (TFI)</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                  {['term', 'preterm'].map((g) => (
                    <button key={g} type="button" onClick={() => setGestation(g)} className={`px-2 py-0.5 rounded-md ${gestation === g ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>
                      {g === 'term' ? 'Term ≥37w' : 'Preterm <37w'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {TFI_PRESETS[gestation].map((p) => (
                  <button key={p.dol} type="button" onClick={() => setTfi(String(p.tfi))} className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${Number(tfi) === p.tfi ? 'bg-sky-600 text-white border-sky-600' : 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'}`}>
                    {p.dol}: {p.range}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">น้ำหนัก (kg)</span>
                  <input type="number" step="0.05" min="0.4" max="8" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-semibold" />
                </label>
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">TFI (mL/kg/d)</span>
                  <input type="number" step="5" min="30" max="220" value={tfi} onChange={(e) => setTfi(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-semibold" />
                </label>
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">ความถี่มื้อนม</span>
                  <select value={feedsPerDay} onChange={(e) => setFeedsPerDay(Number(e.target.value))} className="w-full px-1.5 py-1.5 rounded-lg border border-slate-200 bg-white">
                    {FEED_SCHEDULES.map((f) => <option key={f.feeds} value={f.feeds}>{f.label}</option>)}
                  </select>
                </label>
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">นมจริง/มื้อ (mL)</span>
                  <input type="number" step="1" min="0" placeholder="ว่าง=Full" value={actualMilkPerFeed} onChange={(e) => setActualMilkPerFeed(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200" />
                </label>
              </div>

              <label className="block space-y-0.5">
                <span className="text-[11px] font-semibold text-slate-600">ความเข้มข้นนม (Caloric Density)</span>
                <select value={milkCalId} onChange={(e) => setMilkCalId(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white">
                  {MILK_CALORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </label>

              {milk && (
                <div className="rounded-lg bg-sky-50 border border-sky-200/80 p-2.5 space-y-1 text-[11px]">
                  <div className="flex flex-wrap justify-between gap-1 font-bold text-sky-950">
                    <span>Full feed: {milk.fullMilkPerFeed} mL × {milk.feeds} มื้อ/วัน ({milk.totalFluidDay} mL/วัน)</span>
                    <span>นมได้: {milk.enteralKcalKgDay} kcal/kg/d</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-700">
                    <span>IV คงเหลือ (หากกินนม {milk.usedMilkPerFeed} mL/มื้อ): <strong>{milk.remainingIvRateHr} mL/hr</strong> ({milk.remainingIvKgDay} mL/kg/d)</span>
                    {milk.remainingIvRateHr > 0 && (
                      <button type="button" onClick={() => setIvRateMlHr(String(milk.remainingIvRateHr))} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-600 text-white font-semibold hover:bg-sky-700">
                        <ArrowDownToLine className="w-3 h-3" /> ส่งไปคิด GIR
                      </button>
                    )}
                  </div>
                  <div className="text-slate-500">Hypoglycemia Minibolus (10% DW 2 mL/kg): <strong>{milk.d10MinibolusMl} mL IV</strong></div>
                </div>
              )}
            </div>

            {/* RIGHT: GIR CALCULATOR */}
            <div className="rounded-xl bg-white border border-indigo-200/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-indigo-950">2. คำนวณ GIR (Glucose Infusion Rate)</span>
                <span className="text-[10px] font-mono text-slate-500">GIR = (%D × Rate) / (6 × BW)</span>
              </div>

              <div className="flex flex-wrap gap-1">
                {['5', '7.5', '10', '12.5', '15', '20'].map((d) => (
                  <button key={d} type="button" onClick={() => setDextrosePct(d)} className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${dextrosePct === d ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'}`}>
                    D{d}W
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">% Dextrose</span>
                  <input type="number" step="0.5" min="1" max="50" value={dextrosePct} onChange={(e) => setDextrosePct(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-semibold" />
                </label>
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">IV Rate (mL/hr)</span>
                  <input type="number" step="0.1" min="0" max="100" value={ivRateMlHr} onChange={(e) => setIvRateMlHr(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-semibold" />
                </label>
                <label className="space-y-0.5"><span className="text-[11px] font-semibold text-slate-600">Target GIR</span>
                  <input type="number" step="0.5" min="2" max="20" value={targetGir} onChange={(e) => setTargetGir(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-semibold" />
                </label>
              </div>

              {gir && (
                <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/80 p-2.5 space-y-1.5 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-sm font-extrabold text-indigo-950">GIR = {gir.gir} mg/kg/min</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${gir.girBadge.cls}`}>{gir.girBadge.label}</span>
                  </div>
                  <div className="text-slate-700">IV: <strong>{gir.ivMlKgDay} mL/kg/d</strong> ({gir.ivKcalKgDay} kcal/kg/d){totalKcalKgDay !== null && <> • พลังงานรวม (นม+IV): <strong>{totalKcalKgDay} kcal/kg/d</strong></>}</div>
                  {(gir.reqDextrosePct || gir.reqRateMlHr) && (
                    <div className="text-indigo-900">
                      ถ้าต้องการ <strong>GIR {targetGir}</strong>: ใช้ <strong>{gir.reqDextrosePct ?? '-'}% DW</strong> (ที่ Rate {ivRateMlHr}) หรือ <strong>{gir.reqRateMlHr ?? '-'} mL/hr</strong> (ที่ D{dextrosePct}W)
                    </div>
                  )}
                  {gir.mixRecipe && <div className="text-teal-900 font-semibold bg-teal-50 border border-teal-200 rounded-md px-2 py-1">{gir.mixRecipe}</div>}
                  {gir.peripheralWarning && (
                    <div className="flex items-start gap-1.5 text-red-800 font-bold bg-red-50 border border-red-200 rounded-md px-2 py-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
                      <span>&gt;12.5% DW ห้ามให้ทาง Peripheral IV! ต้องเปิด UVC / Central line เท่านั้น</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: TPN CALCULATOR */}
            <NeonateTpnPanel weightKg={weightKg} tfi={tfi} milk={milk} targetCase={targetCase} onSendOrders={onSendOrders} showToast={showToast} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[10px] text-slate-500">อ้างอิงสูตร: AAP / Harriet Lane 23e / NB Survival Card (PMK) • ตรวจสอบกับ Resident/สูตร รพ. ก่อนสั่งจริง (needs_hospital_check)</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50">
                <Copy className="w-3.5 h-3.5" /> Copy Order นม/GIR
              </button>
              {targetCase && onSendOrders && (
                <button type="button" onClick={() => onSendOrders(orderLines)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700">
                  <Send className="w-3.5 h-3.5" /> ส่งเข้าเคส {targetCase.code}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
