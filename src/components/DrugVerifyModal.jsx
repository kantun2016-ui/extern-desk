import { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function DrugVerifyModal({ drug, onClose, onSaveVerification }) {
  const [reviewer, setReviewer] = useState('');
  const [sourceOrg, setSourceOrg] = useState('');
  const [status, setStatus] = useState('verified_hospital');
  const [reviewedDate, setReviewedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!drug) return;
    const meta = drug.cpg_metadata || {};
    setReviewer(meta.verified_by || '');
    setSourceOrg(meta.source_org === 'PENDING_VERIFY' ? '' : meta.source_org || '');
    setStatus(meta.verification_status === 'verified_hospital' ? 'verified_hospital' : 'verified_hospital');
    setReviewedDate(new Date().toISOString().slice(0, 10));
    setNote(meta.verification_note || '');
  }, [drug]);

  if (!drug) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reviewer.trim() || !sourceOrg.trim()) return;
    onSaveVerification(drug.id, {
      verification_status: status,
      source_org: sourceOrg.trim(),
      verified_by: reviewer.trim(),
      last_reviewed_date: reviewedDate,
      verification_note: note.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            บันทึกการตรวจทาน — {drug.name}
          </div>
          <button type="button" onClick={onClose} aria-label="ปิด" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <p className="text-slate-600 leading-relaxed">
            บันทึกผลการตรวจทานขนาดยาและเกณฑ์ปรับยาตามค่าไตโดยเภสัชกรประจำหอผู้ป่วยหรืออาจารย์แพทย์
          </p>

          <label className="block font-semibold text-slate-700">
            ผู้ตรวจทาน (เภสัชกร / อาจารย์ / Resident) *
            <input
              required
              id="input-verify-reviewer"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              placeholder="เช่น ภก.หอผู้ป่วย Med 4 / อ.พญ. อายุรศาสตร์"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
            />
          </label>

          <label className="block font-semibold text-slate-700">
            แหล่งอ้างอิง / บัญชียาโรงพยาบาล (source_org) *
            <input
              required
              id="input-verify-org"
              value={sourceOrg}
              onChange={(e) => setSourceOrg(e.target.value)}
              placeholder="เช่น Hospital Formulary 2026 / IDSA-Med Protocol"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block font-semibold text-slate-700">
              สถานะการตรวจทาน
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option value="verified_hospital">Verified (ยืนยันแล้ว)</option>
                <option value="needs_hospital_check">Needs Check (รอตรวจซ้ำ)</option>
              </select>
            </label>
            <label className="block font-semibold text-slate-700">
              วันที่ตรวจทาน
              <input type="date" value={reviewedDate} onChange={(e) => setReviewedDate(e.target.value)} className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs" />
            </label>
          </div>

          <label className="block font-semibold text-slate-700">
            บันทึกเพิ่มเติม (เกณฑ์ไต / สูตรผสมของโรงพยาบาล)
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ยืนยันเกณฑ์ eGFR <30 และความเข้มข้น KCl peripheral <=40 mEq/L"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
            />
          </label>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">ยกเลิก</button>
          <button type="submit" id="btn-save-verification" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">
            <CheckCircle2 className="w-4 h-4" /> บันทึกการตรวจทาน
          </button>
        </div>
      </form>
    </div>
  );
}
