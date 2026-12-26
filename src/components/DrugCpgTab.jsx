import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, AlertOctagon, Download, Upload, RotateCcw, Scale, Activity, ShieldAlert, UserCheck, X } from 'lucide-react';
import DrugCard from './DrugCard';
import DrugVerifyModal from './DrugVerifyModal';
import defaultDrugs from '../data/drugs.json';
import { downloadFile } from '../utils/formatters';
import { estimateEgfrFromCr, normalizeAllergies, HIGH_ALERT_DRUG_IDS } from '../utils/clinicalUtils';

export default function DrugCpgTab({
  drugs,
  setDrugs,
  cases,
  activeCaseId,
  onSelectActiveCase,
  privacyMask,
  showToast,
}) {
  const [weightKg, setWeightKg] = useState('60');
  const [egfr, setEgfr] = useState('');
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('ALL');
  const [verifyingDrug, setVerifyingDrug] = useState(null);
  const fileInputRef = useRef(null);

  const activeCase = useMemo(
    () => (cases || []).find((c) => c.id === activeCaseId) || null,
    [cases, activeCaseId]
  );

  useEffect(() => {
    if (!activeCase) return;
    if (activeCase.weightKg) setWeightKg(String(activeCase.weightKg));
    const est = estimateEgfrFromCr(activeCase.creatinine, activeCase.ageSex);
    if (est !== null) setEgfr(String(est));
  }, [activeCase]);

  const highAlertVerifiedCount = useMemo(
    () =>
      drugs.filter(
        (d) => HIGH_ALERT_DRUG_IDS.has(d.id) && d.cpg_metadata?.verification_status === 'verified_hospital'
      ).length,
    [drugs]
  );

  const filteredDrugs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drugs.filter((d) => {
      if (filterMode === 'HIGH_ALERT' && !HIGH_ALERT_DRUG_IDS.has(d.id)) return false;
      if (filterMode === 'PENDING' && d.cpg_metadata?.verification_status === 'verified_hospital') return false;
      if (!q) return true;
      return `${d.name} ${d.drug_class} ${d.indication_summary} ${d.route}`.toLowerCase().includes(q);
    });
  }, [drugs, query, filterMode]);

  const handleSaveVerification = (drugId, metaPatch) => {
    setDrugs((prev) =>
      prev.map((d) =>
        d.id === drugId ? { ...d, cpg_metadata: { ...(d.cpg_metadata || {}), ...metaPatch } } : d
      )
    );
    showToast('บันทึกผลการตรวจทานยาและเกณฑ์ไตเรียบร้อยแล้ว');
  };

  const handleExportDrugs = () => {
    downloadFile(JSON.stringify(drugs, null, 2), `extern-desk-drugs-${new Date().toISOString().slice(0, 10)}.json`);
    showToast(`Export drugs.json (${drugs.length} รายการ) แล้ว`);
  };

  const handleImportDrugs = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.length === 0 || !parsed[0].name) throw new Error('รูปแบบ JSON ไม่ถูกต้อง');
        setDrugs(parsed);
        showToast(`นำเข้า drugs.json สำเร็จ (${parsed.length} รายการ)`);
      } catch (err) {
        showToast(`นำเข้าไม่สำเร็จ: ${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const activeAllergies = activeCase ? normalizeAllergies(activeCase.allergies) : [];
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-3">
        <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div className="text-xs text-red-900 leading-relaxed">
          <span className="font-bold">Clinical Disclaimer & High-Alert Review: </span>
          ให้เภสัชกร/อาจารย์ตรวจทานยา High-Alert 3 ตัว (Enoxaparin, KCl, Regular Insulin) และเกณฑ์ไตที่ยังเป็น <code className="px-1 bg-red-100 rounded">PENDING_VERIFY</code> ก่อนใช้งานจริง (ตรวจทานแล้ว {highAlertVerifiedCount}/3 ตัว)
        </div>
      </div>

      {/* Active Case Context Banner */}
      {activeCase && (
        <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className={`flex flex-wrap items-center gap-2 text-xs ${maskCls}`}>
            <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span className="font-bold text-teal-900">เคสที่เชื่อมอยู่: {activeCase.code} ({activeCase.ward} B{activeCase.bed})</span>
            {activeCase.creatinine && (
              <span className="font-mono text-teal-800">Cr {activeCase.creatinine}{activeCase.crDate ? ` (${activeCase.crDate})` : ''}</span>
            )}
            {activeAllergies.length > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-semibold">
                <ShieldAlert className="w-3 h-3" /> แพ้ยา: {activeAllergies.join(', ')}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-white text-slate-600 border border-teal-200">NKDA</span>
            )}
          </div>
          <button type="button" onClick={() => onSelectActiveCase('')} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline">
            <X className="w-3.5 h-3.5" /> ล้างการเชื่อมเคส
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Drug-Dose Handbook & CPG</h1>
          <p className="text-xs text-slate-500">คำนวณขนาดยา ตรวจไต และเช็กประวัติแพ้ยาประจำเคสแบบ Real-time ({filteredDrugs.length} รายการ)</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImportDrugs} className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="w-3.5 h-3.5" /> Import JSON
          </button>
          <button type="button" onClick={handleExportDrugs} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button type="button" onClick={() => { setDrugs(defaultDrugs); showToast('รีเซ็ตข้อมูลยากลับเป็นค่าเริ่มต้นแล้ว', 'info'); }} title="รีเซ็ตกลับเป็น Seed Data" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Patient Parameters + Case Selector + Quick Verify Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block text-xs font-semibold text-slate-700">
            ดึงข้อมูลจากเคสบนวอร์ด
            <select value={activeCaseId || ''} onChange={(e) => onSelectActiveCase(e.target.value)} className={`mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white ${privacyMask ? 'privacy-blur' : ''}`}>
              <option value="">-- กรอกน้ำหนัก/eGFR เอง --</option>
              {(cases || []).map((c) => <option key={c.id} value={c.id}>{c.code} ({c.ward} B{c.bed})</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1 text-teal-700"><Scale className="w-3.5 h-3.5" /> Weight (kg)</span>
            <input id="input-drug-weight" type="number" min="1" max="250" step="0.5" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono" />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1 text-blue-700"><Activity className="w-3.5 h-3.5" /> eGFR (mL/min)</span>
            <input id="input-drug-egfr" type="number" min="0" max="180" value={egfr} onChange={(e) => setEgfr(e.target.value)} placeholder="เช่น 25" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono" />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            ค้นหายา / ข้อบ่งชี้
            <div className="relative mt-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ceftriaxone, KCl..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            ['ALL', `ทั้งหมด (${drugs.length})`],
            ['HIGH_ALERT', `High-Alert 3 ตัว (${highAlertVerifiedCount}/3 Verified)`],
            ['PENDING', 'รอตรวจทาน (PENDING_VERIFY)'],
          ].map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilterMode(k)} className={`px-3 py-1 rounded-lg text-xs font-semibold border ${filterMode === k ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredDrugs.map((drug) => (
          <DrugCard key={drug.id} drug={drug} weightKg={weightKg} egfr={egfr} activeCase={activeCase} onOpenVerify={setVerifyingDrug} />
        ))}
      </div>

      <DrugVerifyModal drug={verifyingDrug} onClose={() => setVerifyingDrug(null)} onSaveVerification={handleSaveVerification} />
    </section>
  );
}
