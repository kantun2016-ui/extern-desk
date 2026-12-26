import { useState, useEffect } from 'react';
import { X, LogOut, ShieldCheck } from 'lucide-react';

export default function WardDischargeModal({ caseItem, onClose, onConfirm }) {
  const [actionType, setActionType] = useState('Discharge');

  useEffect(() => {
    if (caseItem) setActionType('Discharge');
  }, [caseItem]);

  if (!caseItem) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    onConfirm({ caseId: caseItem.id, actionType });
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

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="font-bold text-slate-900">{caseItem.code} — {caseItem.ward} Bed {caseItem.bed}</div>
            <div className="text-slate-600">{caseItem.dx}</div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            เคสและไฟล์รูป/วิดีโอแนบในเครื่องจะถูกนำออกจากกระดาน Ward Board ทันที (และซิงก์ลบข้ามอุปกรณ์หากเปิด Cloud Sync)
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
