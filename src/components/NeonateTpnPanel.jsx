import { useState, useMemo } from 'react';
import { Syringe, AlertTriangle, Copy, Send } from 'lucide-react';
import { TPN_PRESETS, calcNeonateTpn, buildNeonateTpnOrderLines } from '../utils/neonateTpnCalc';
import { copyToClipboard } from '../utils/formatters';

export default function NeonateTpnPanel({ weightKg, tfi, milk, targetCase, onSendOrders, showToast }) {
  const [npoMode, setNpoMode] = useState(true);
  const [protein, setProtein] = useState('3.0');
  const [lipid, setLipid] = useState('2.0');
  const [tpnGir, setTpnGir] = useState('6');
  const [na, setNa] = useState('3');
  const [k, setK] = useState('2');
  const [ca, setCa] = useState('1.5');

  const enteralMilkKgDay = npoMode ? 0 : (milk?.actualMilkKgDay || 0);
  const enteralKcalKgDay = npoMode ? 0 : (milk?.enteralKcalKgDay || 0);

  const tpn = useMemo(
    () => calcNeonateTpn({
      weightKg,
      tfiMlKgDay: tfi,
      enteralMilkKgDay,
      enteralKcalKgDay,
      proteinGKgDay: protein,
      lipidGKgDay: lipid,
      targetGir: tpnGir,
      naMeqKgDay: na,
      kMeqKgDay: k,
      caMeqKgDay: ca,
    }),
    [weightKg, tfi, enteralMilkKgDay, enteralKcalKgDay, protein, lipid, tpnGir, na, k, ca]
  );

  const tpnOrderLines = useMemo(
    () => buildNeonateTpnOrderLines(tpn, { proteinGKgDay: protein, lipidGKgDay: lipid, targetGir: tpnGir, naMeqKgDay: na, kMeqKgDay: k, caMeqKgDay: ca }),
    [tpn, protein, lipid, tpnGir, na, k, ca]
  );

  const applyPreset = (p) => {
    setProtein(p.protein);
    setLipid(p.lipid);
    setTpnGir(p.gir);
    setNa(p.na);
    setK(p.k);
    setCa(p.ca);
  };

  const handleCopyTpn = async () => {
    if (!tpnOrderLines.length) return showToast('ปริมาณ IV คงเหลือเป็น 0 mL — สลับเป็น NPO หรือปรับ TFI ก่อน', 'error');
    const clean = tpnOrderLines.map((l) => `- ${l.replace(/^\[[^\]]+\]\s*/, '').replace(/[*#]/g, '')}`);
    await copyToClipboard(['ORDER FOR CONTINUATION', '', 'TPN (Neonate)', ...clean].join('\n'));
    showToast('คัดลอกคำสั่ง TPN ทารกแรกเกิดแล้ว');
  };

  return (
    <div className="rounded-xl bg-white border border-emerald-200/90 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="font-bold text-emerald-950 inline-flex items-center gap-1.5">
          <Syringe className="w-3.5 h-3.5 text-emerald-600" /> 3. คำนวณ TPN ทารกแรกเกิด
        </span>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-semibold">
          <button type="button" onClick={() => setNpoMode(true)} className={`px-2 py-0.5 rounded-md ${npoMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>
            NPO (Full TPN)
          </button>
          <button type="button" onClick={() => setNpoMode(false)} className={`px-2 py-0.5 rounded-md ${!npoMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>
            หักนมแล้ว
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {TPN_PRESETS.map((p) => (
          <button key={p.id} type="button" onClick={() => applyPreset(p)} className="px-2 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-[10px] font-semibold">
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">AA (g/kg/d)</span>
          <input type="number" step="0.5" min="0" max="4.5" value={protein} onChange={(e) => setProtein(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200 font-semibold" />
        </label>
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">Lipid 20% (g/kg/d)</span>
          <input type="number" step="0.5" min="0" max="4" value={lipid} onChange={(e) => setLipid(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200 font-semibold" />
        </label>
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">Target GIR</span>
          <input type="number" step="0.5" min="0" max="16" value={tpnGir} onChange={(e) => setTpnGir(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200 font-semibold" />
        </label>
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">Na (mEq/kg)</span>
          <input type="number" step="0.5" min="0" max="8" value={na} onChange={(e) => setNa(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200" />
        </label>
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">K (mEq/kg)</span>
          <input type="number" step="0.5" min="0" max="6" value={k} onChange={(e) => setK(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200" />
        </label>
        <label className="space-y-0.5"><span className="text-[10px] font-semibold text-slate-600">Ca (mEq/kg)</span>
          <input type="number" step="0.5" min="0" max="4" value={ca} onChange={(e) => setCa(e.target.value)} className="w-full px-2 py-1 rounded-lg border border-slate-200" />
        </label>
      </div>

      {tpn && tpn.ivTotalDay <= 0 ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-900">
          นมที่กินเต็ม TFI แล้ว (IV คงเหลือ 0 mL) — กด <strong>NPO (Full TPN)</strong> หรือลดนมจริง/มื้อในช่อง 1 เพื่อคิด TPN
        </div>
      ) : tpn && (
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 p-2.5 space-y-1 text-[11px]">
          <div className="flex flex-wrap justify-between gap-1 font-bold text-emerald-950">
            <span>Aqueous TPN: {tpn.aqueousRateHr} mL/hr ({tpn.aqueousVolDay} mL/d)</span>
            <span>~{tpn.dextrosePctInBag ?? '-'}% DW</span>
          </div>
          <div className="text-slate-700">
            10% AA: <strong>{tpn.aaVolDay} mL/d</strong> ({tpn.aaGramsDay} g) • 20% Lipid: <strong>{tpn.lipidRateHr} mL/hr</strong> ({tpn.lipidVolDay} mL/d)
          </div>
          <div className="text-slate-700">
            Elyte/วัน: Na <strong>{tpn.naMeqDay}</strong> • K <strong>{tpn.kMeqDay}</strong> • Ca <strong>{tpn.caMeqDay} mEq</strong> (10% CaGluc ~{tpn.caGluconate10MlDay} mL)
          </div>
          <div className="flex flex-wrap justify-between gap-1 text-emerald-900 font-semibold">
            <span>พลังงาน TPN: {tpn.parenteralKcalKgDay} kcal/kg/d {!npoMode && `(รวม ${tpn.grandTotalKcalKgDay})`}</span>
            <span>NPC:N ≈ {tpn.npcToNRatio ?? '-'}:1 • ~{tpn.estimatedOsmolarity} mOsm/L</span>
          </div>
          {(tpn.requiresCentralLine || tpn.volumeDeficit) && (
            <div className="flex items-start gap-1.5 text-red-800 font-bold bg-red-50 border border-red-200 rounded-md px-2 py-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-600" />
              <span>
                {tpn.volumeDeficit
                  ? 'ปริมาตร TFI ไม่พอสำหรับ Lipid + AA ที่ตั้งไว้ กรุณาเพิ่ม TFI หรือลด AA/Lipid'
                  : 'ความเข้มข้น >12.5% DW หรือ >900 mOsm/L — ต้องให้ทาง Central Line / UVC / PICC เท่านั้น!'}
              </span>
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-1.5 pt-1">
            <button type="button" onClick={handleCopyTpn} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-50">
              <Copy className="w-3 h-3" /> Copy TPN
            </button>
            {targetCase && onSendOrders && (
              <button type="button" onClick={() => onSendOrders(tpnOrderLines)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700">
                <Send className="w-3 h-3" /> ส่ง TPN เข้าเคส
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
