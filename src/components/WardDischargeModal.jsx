import { useState, useEffect } from 'react';
import { X, LogOut, BookMarked, ShieldCheck } from 'lucide-react';

const DEPARTMENTS = ['Med', 'Surg', 'OB-GYN', 'Ped', 'ER', 'Ortho', 'FamMed', 'Other'];
const ROLES = ['Perform', 'Assist', 'Observe'];

export default function WardDischargeModal({ caseItem, onClose, onConfirm }) {
  const [actionType, setActionType] = useState('Discharge');
  const [sendToLogbook, setSendToLogbook] = useState(true);
  const [department, setDepartment] = useState('Med');
  const [role, setRole] = useState('Perform');

  useEffect(() => {
    if (!caseItem) return;
    const w = (caseItem.ward || '').toLowerCase();
    if (w.includes('surg')) setDepartment('Surg');
    else if (w.includes('ped')) setDepartment('Ped');
    else if (w.includes('ob')) setDepartment('OB-GYN');
    else if (w.includes('er')) setDepartment('ER');
    else setDepartment('Med');
    setSendToLogbook(true);
    setActionType('Discharge');
  }, [caseItem]);

  if (!caseItem) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    onConfirm({
      caseId: caseItem.id,
      actionType,
      sendToLogbook,
      logEntry: sendToLogbook
        ? {
            id: `log-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            department,
            role,
            title: caseItem.dx,
            note: `${actionType} case (ส่งเฉพาะชื่อโรคอัตโนมัติ)`,
          }
        : null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form
        onSubmit={handleConfirm}
        className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <LogOut className="w-4 h-4 text-blue-600" />
            จำหน่าย / ย้ายเคส ({caseItem.code})
          </div>
          <button type="button" onClick={onClose} aria-label="ปิด" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {['Discharge', 'Transfer'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActionType(t)}
                className={`py-2 rounded-xl text-xs font-semibold border ${
                  actionType === t ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {t === 'Discharge' ? 'จำหน่าย (Discharge)' : 'ย้ายแผนก (Transfer)'}
              </button>
            ))}
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-teal-50/70 border border-teal-200 cursor-pointer">
            <input
              type="checkbox"
              checked={sendToLogbook}
              onChange={(e) => setSendToLogbook(e.target.checked)}
              className="mt-0.5 rounded border-teal-400 text-teal-600"
            />
            <div className="text-xs space-y-1">
              <div className="font-bold text-teal-900 flex items-center gap-1">
                <BookMarked className="w-3.5 h-3.5" />
                ส่งเฉพาะชื่อโรคเข้า Rotation Logbook
              </div>
              <p className="text-teal-800 leading-snug">
                บันทึกเฉพาะ: <span className="font-semibold">"{caseItem.dx}"</span> (ไม่ส่งรหัสเตียง อายุ หรือ SOAP เพื่อคงความเป็นส่วนตัว)
              </p>
            </div>
          </label>

          {sendToLogbook && (
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs font-medium text-slate-700">
                แผนกใน Logbook
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="mt-1 w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-700">
                บทบาท
                <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-1 w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white">
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            เคสนี้จะถูกนำออกจากกระดาน Ward Board ทันที
          </div>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">ยกเลิก</button>
          <button type="submit" id="btn-confirm-discharge" className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700">
            ยืนยันนำออกจากกระดาน
          </button>
        </div>
      </form>
    </div>
  );
}
