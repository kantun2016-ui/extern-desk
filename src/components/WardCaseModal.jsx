import { useState, useEffect } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import {
  calculateCaseCrCl,
  evaluateCaseRenalAlert,
  evaluateAkiStatus,
  normalizeAllergies,
  getTodayLocalDate,
} from '../utils/clinicalUtils';

const makeEmptyForm = () => ({
  code: '',
  ward: 'Med 4',
  bed: '',
  ageSex: '',
  priority: 'watch',
  dx: '',
  underlyingDisease: '',
  homeMeds: '',
  allergiesText: '',
  weightKg: '',
  creatinine: '',
  baselineCr: '',
  crDate: getTodayLocalDate(),
  s: '',
  o: '',
  a: '',
  p: '',
  contingency: '',
});

const SOAP_FIELDS = [
  ['s', 'S (Subjective)', 'อาการสำคัญ / อาการเปลี่ยนแปลง'],
  ['o', 'O (Objective)', 'V/S, PE, Lab เด่น'],
  ['a', 'A (Assessment)', 'การประเมินภาวะปัจจุบัน'],
  ['p', 'P (Plan)', 'แผนการรักษาและติดตาม'],
];

export default function WardCaseModal({ isOpen, editingCase, onClose, onSave }) {
  const [form, setForm] = useState(makeEmptyForm);

  useEffect(() => {
    setForm(
      editingCase
        ? {
            code: editingCase.code || '',
            ward: editingCase.ward || '',
            bed: editingCase.bed || '',
            ageSex: editingCase.ageSex || '',
            priority: editingCase.priority || 'watch',
            dx: editingCase.dx || '',
            underlyingDisease: editingCase.underlyingDisease || '',
            homeMeds: editingCase.homeMeds || '',
            allergiesText: normalizeAllergies(editingCase.allergies).join(', '),
            weightKg: editingCase.weightKg || '',
            creatinine: editingCase.creatinine || '',
            baselineCr: editingCase.baselineCr || '',
            crDate: editingCase.crDate || getTodayLocalDate(),
            s: editingCase.soap?.s || '',
            o: editingCase.soap?.o || '',
            a: editingCase.soap?.a || '',
            p: editingCase.soap?.p || '',
            contingency: editingCase.contingency || '',
          }
        : makeEmptyForm()
    );
  }, [editingCase, isOpen]);

  if (!isOpen) return null;

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const liveRenal = evaluateCaseRenalAlert(calculateCaseCrCl(form));
  const liveAki = evaluateAkiStatus(form.creatinine, form.baselineCr);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.dx.trim()) return;
    onSave({
      ...editingCase,
      id: editingCase?.id || `case-${Date.now()}`,
      code: form.code.trim(),
      ward: form.ward.trim() || 'General',
      bed: form.bed.trim() || '-',
      ageSex: form.ageSex.trim() || '-',
      priority: form.priority,
      dx: form.dx.trim(),
      underlyingDisease: form.underlyingDisease.trim(),
      homeMeds: form.homeMeds.trim(),
      allergies: normalizeAllergies(form.allergiesText),
      weightKg: form.weightKg.trim(),
      creatinine: form.creatinine.trim(),
      baselineCr: form.baselineCr.trim(),
      crDate: form.creatinine.trim() ? form.crDate : '',
      soapDate: editingCase?.soapDate || getTodayLocalDate(),
      soap: { s: form.s.trim(), o: form.o.trim(), a: form.a.trim(), p: form.p.trim() },
      soapHistory: editingCase?.soapHistory || [],
      tasks: editingCase?.tasks || [],
      contingency: form.contingency.trim(),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl my-6 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">{editingCase ? 'แก้ไขเคสบนวอร์ด' : 'เพิ่มเคสใหม่ (De-identified)'}</h2>
          <button type="button" onClick={onClose} aria-label="ปิดหน้าต่าง" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>ห้ามกรอกชื่อ-นามสกุลจริง หรือ HN ให้ใช้รหัสแทนตัว (เช่น M4-01) เท่านั้น</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[['code', 'รหัสแทนตัว *', 'M4-03', true], ['ward', 'Ward', 'Med 4', false], ['bed', 'Bed', '14', false], ['ageSex', 'Age/Sex', '56F', false]].map(([key, label, ph, req]) => (
              <label key={key} className="block text-xs font-medium text-slate-700">
                {label}
                <input required={req} value={form[key]} onChange={(e) => updateField(key, e.target.value)} placeholder={ph} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-500" />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="sm:col-span-2 block text-xs font-medium text-slate-700">
              Diagnosis / Active Problems *
              <input required value={form.dx} onChange={(e) => updateField('dx', e.target.value)} placeholder="เช่น Acute Pyelonephritis, CAP" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-500" />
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block text-xs font-medium text-slate-700">
              Underlying Disease (โรคประจำตัว)
              <input value={form.underlyingDisease} onChange={(e) => updateField('underlyingDisease', e.target.value)} placeholder="เช่น DM type 2, HTN, CKD stage 3, AF" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
            </label>
            <label className="block text-xs font-medium text-slate-700">
              Medications / ยาเดิม (Home Meds)
              <input value={form.homeMeds} onChange={(e) => updateField('homeMeds', e.target.value)} placeholder="เช่น Metformin 500 bid, Enalapril 5 OD, Warfarin" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
            </label>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <label className="block text-xs font-semibold text-red-700">
              ประวัติแพ้ยา (คั่นด้วยจุลภาค เช่น Penicillin, NSAIDs — เว้นว่างหาก NKDA)
              <input value={form.allergiesText} onChange={(e) => updateField('allergiesText', e.target.value)} placeholder="NKDA หรือระบุชื่อยา/กลุ่มยาที่แพ้" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-red-400" />
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="block text-xs font-medium text-slate-700">Weight (kg)<input type="number" step="0.5" min="1" value={form.weightKg} onChange={(e) => updateField('weightKg', e.target.value)} placeholder="60" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">Baseline Cr<input type="number" step="0.01" min="0.1" value={form.baselineCr} onChange={(e) => updateField('baselineCr', e.target.value)} placeholder="1.0" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">Cr ล่าสุด<input type="number" step="0.01" min="0.1" value={form.creatinine} onChange={(e) => updateField('creatinine', e.target.value)} placeholder="1.8" className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono" /></label>
              <label className="block text-xs font-medium text-slate-700">วันที่ตรวจ Cr<input type="date" value={form.crDate} onChange={(e) => updateField('crDate', e.target.value)} className="mt-1 w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs" /></label>
            </div>
            {(liveRenal || liveAki) && (
              <div className="space-y-1 text-[11px]">
                {liveRenal && <div className={`px-2.5 py-1.5 rounded-lg border font-medium ${liveRenal.severity === 'normal' ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-red-50 text-red-900 border-red-200'}`}><strong>Auto CrCl:</strong> {liveRenal.badge}{liveRenal.shortAlert ? ` — ${liveRenal.shortAlert}` : ''}</div>}
                {liveAki && <div className={`px-2.5 py-1.5 rounded-lg border font-medium ${liveAki.stage >= 1 ? 'bg-amber-50 text-amber-950 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200'}`}><strong>Baseline Check:</strong> {liveAki.badge}{liveAki.alert ? ` — ${liveAki.alert}` : ''}</div>}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SOAP_FIELDS.map(([key, label, ph]) => (
              <label key={key} className="block text-xs font-medium text-slate-700">
                {label} (วันนี้)
                <textarea rows={2} value={form[key]} onChange={(e) => updateField(key, e.target.value)} placeholder={ph} className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
              </label>
            ))}
          </div>

          <label className="block text-xs font-medium text-slate-700">
            Contingency Plan (If-Then)
            <textarea rows={2} value={form.contingency} onChange={(e) => updateField('contingency', e.target.value)} placeholder="เช่น If BP < 90/60 -> load NSS 500 mL & notify Resident" className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100">ยกเลิก</button>
            <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 shadow-xs">{editingCase ? 'บันทึกการแก้ไข' : 'เพิ่มเคส'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
