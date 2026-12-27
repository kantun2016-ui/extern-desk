import { useState, useEffect } from 'react';
import { X, ShieldAlert, Siren, Stethoscope } from 'lucide-react';
import CaseAssessmentFields from './CaseAssessmentFields';
import { SOAP_FIELDS, makeEmptyCaseForm, caseToForm, formToCase } from '../utils/caseAssessmentSchema';
import { calculateCaseCrCl, evaluateCaseRenalAlert, evaluateAkiStatus, normalizeAllergies, getTodayLocalDate } from '../utils/clinicalUtils';

export default function WardCaseModal({ isOpen, editingCase, onClose, onSave }) {
  const [form, setForm] = useState(() => makeEmptyCaseForm(getTodayLocalDate()));

  useEffect(() => {
    setForm(caseToForm(editingCase, getTodayLocalDate(), normalizeAllergies));
  }, [editingCase, isOpen]);

  if (!isOpen) return null;

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setNonTrauma = (k, v) => setForm((p) => ({ ...p, assessment: { ...p.assessment, nonTrauma: { ...p.assessment.nonTrauma, [k]: v } } }));
  const setPe = (k, v) => setForm((p) => ({ ...p, assessment: { ...p.assessment, nonTrauma: { ...p.assessment.nonTrauma, pe: { ...p.assessment.nonTrauma.pe, ...(typeof k === 'object' ? k : { [k]: v }) } } } }));
  const setPrimary = (k, v) => setForm((p) => ({ ...p, assessment: { ...p.assessment, trauma: { ...p.assessment.trauma, primary: { ...p.assessment.trauma.primary, [k]: v } } } }));
  const setSecondary = (k, v) =>
    setForm((p) => ({
      ...p,
      ...(k === 'allergy' ? { allergiesText: v } : {}),
      ...(k === 'medications' ? { homeMeds: v } : {}),
      ...(k === 'pastHistory' ? { underlyingDisease: v } : {}),
      assessment: { ...p.assessment, trauma: { ...p.assessment.trauma, secondary: { ...p.assessment.trauma.secondary, [k]: v } } },
    }));

  const liveRenal = evaluateCaseRenalAlert(calculateCaseCrCl(form));
  const liveAki = evaluateAkiStatus(form.creatinine, form.baselineCr);
  const isTrauma = form.caseType === 'trauma';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.dx.trim()) return;
    onSave(formToCase(form, editingCase, getTodayLocalDate(), normalizeAllergies));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl my-6 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">{editingCase ? 'แก้ไขเคส' : 'เพิ่มเคสใหม่ (ยังไม่มี SOAP จนกว่าจะ Admit)'}</h2>
          <button type="button" onClick={onClose} aria-label="ปิดหน้าต่าง" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[84vh] overflow-y-auto">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>ห้ามกรอกชื่อ-นามสกุลจริง หรือ HN • เลือกประเภทเคสก่อน (SOAP จะเปิดหลังกด Admit เข้า Ward)</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" id="btn-case-type-nontrauma" onClick={() => updateField('caseType', 'non-trauma')} className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${!isTrauma ? 'bg-teal-600 text-white border-teal-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
              <Stethoscope className="w-4 h-4" /> Non-Trauma (CC / PI / PH / PE)
            </button>
            <button type="button" id="btn-case-type-trauma" onClick={() => updateField('caseType', 'trauma')} className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${isTrauma ? 'bg-rose-600 text-white border-rose-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
              <Siren className="w-4 h-4" /> Trauma (Primary &amp; Secondary Survey)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[['code', 'รหัสแทนตัว *', isTrauma ? 'TR-01' : 'M4-03', true], ['ward', 'Ward / ER', 'ER', false], ['bed', 'Bed', '1', false], ['ageSex', 'Age/Sex', '32M', false]].map(([key, label, ph, req]) => (
              <label key={key} className="block text-xs font-medium text-slate-700">
                {label}
                <input required={req} value={form[key]} onChange={(e) => updateField(key, e.target.value)} placeholder={ph} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-500" />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="sm:col-span-2 block text-xs font-medium text-slate-700">
              Provisional Dx / Active Problems *
              <input required value={form.dx} onChange={(e) => updateField('dx', e.target.value)} placeholder={isTrauma ? 'เช่น Open Fx Rt Tibia Gustilo IIIA, Blunt chest trauma' : 'เช่น Acute Pyelonephritis, CAP'} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-500" />
            </label>
            <label className="block text-xs font-medium text-slate-700">
              Priority
              <select value={form.priority} onChange={(e) => updateField('priority', e.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm bg-white">
                <option value="urgent">Urgent (เร่งด่วน)</option>
                <option value="watch">Watch (เฝ้าระวัง)</option>
                <option value="stable">Stable (คงที่)</option>
              </select>
            </label>
          </div>

          <CaseAssessmentFields caseType={form.caseType} assessment={form.assessment} onChangeNonTrauma={setNonTrauma} onChangePe={setPe} onChangeTraumaPrimary={setPrimary} onChangeTraumaSecondary={setSecondary} />

          {!isTrauma && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block text-xs font-medium text-slate-700">Underlying Disease (โรคประจำตัว)<input value={form.underlyingDisease} onChange={(e) => updateField('underlyingDisease', e.target.value)} placeholder="เช่น DM type 2, HTN, CKD stage 3" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" /></label>
              <label className="block text-xs font-medium text-slate-700">Medications / ยาเดิม (Home Meds)<input value={form.homeMeds} onChange={(e) => updateField('homeMeds', e.target.value)} placeholder="เช่น Metformin 500 bid, Enalapril 5 OD" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" /></label>
            </div>
          )}

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            {!isTrauma && (
              <label className="block text-xs font-semibold text-red-700">ประวัติแพ้ยา (คั่นด้วยจุลภาค — เว้นว่างหาก NKDA)<input value={form.allergiesText} onChange={(e) => updateField('allergiesText', e.target.value)} placeholder="NKDA หรือระบุชื่อยา/กลุ่มยาที่แพ้" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900" /></label>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="block text-xs font-medium text-slate-700">Weight (kg)<input type="number" step="0.5" min="1" value={form.weightKg} onChange={(e) => updateField('weightKg', e.target.value)} placeholder="60" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">Baseline Cr<input type="number" step="0.01" min="0.1" value={form.baselineCr} onChange={(e) => updateField('baselineCr', e.target.value)} placeholder="1.0" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">Cr ล่าสุด<input type="number" step="0.01" min="0.1" value={form.creatinine} onChange={(e) => updateField('creatinine', e.target.value)} placeholder="1.8" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">วันที่ตรวจ Cr<input type="date" value={form.crDate} onChange={(e) => updateField('crDate', e.target.value)} className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" /></label>
            </div>
            {(liveRenal || liveAki) && (
              <div className="space-y-1 text-[11px]">
                {liveRenal && <div className={`px-2.5 py-1 rounded-lg border font-medium ${liveRenal.severity === 'normal' ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-red-50 text-red-900 border-red-200'}`}><strong>Auto CrCl:</strong> {liveRenal.badge}{liveRenal.shortAlert ? ` — ${liveRenal.shortAlert}` : ''}</div>}
                {liveAki && <div className={`px-2.5 py-1 rounded-lg border font-medium ${liveAki.stage >= 1 ? 'bg-amber-50 text-amber-950 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200'}`}><strong>Baseline Check:</strong> {liveAki.badge}{liveAki.alert ? ` — ${liveAki.alert}` : ''}</div>}
              </div>
            )}
          </div>

          {editingCase && form.admitted && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SOAP_FIELDS.map(([key, label, ph]) => (
                <label key={key} className="block text-xs font-medium text-slate-700">{label} (วันนี้)<textarea rows={2} value={form[key]} onChange={(e) => updateField(key, e.target.value)} placeholder={ph} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" /></label>
              ))}
            </div>
          )}

          <label className="block text-xs font-medium text-slate-700">Contingency Plan (If-Then)<textarea rows={2} value={form.contingency} onChange={(e) => updateField('contingency', e.target.value)} placeholder="เช่น If BP < 90/60 -> load NSS 500 mL & notify Resident" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" /></label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100">ยกเลิก</button>
            <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 shadow-xs">{editingCase ? 'บันทึกการแก้ไข' : 'เพิ่มเคส'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
