import { Sunrise, X, CheckCircle2, History } from 'lucide-react';

export default function WardNewDayModal({ isOpen, cases, onClose, onConfirm }) {
  if (!isOpen) return null;

  const doneTaskCount = cases.reduce(
    (sum, c) => sum + (c.tasks || []).filter((t) => t.done).length,
    0
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Sunrise className="w-5 h-5 text-amber-500" />
            เริ่มวันใหม่ (Start New Day)
          </div>
          <button type="button" onClick={onClose} aria-label="ปิด" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs text-slate-700">
          <p className="text-slate-600">
            ระบบจะเตรียมกระดานสำหรับการ Round เช้าวันนี้สำหรับทั้ง <strong>{cases.length} เคส</strong>:
          </p>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-blue-900">
            <History className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>บันทึก SOAP ปัจจุบันเข้า <strong>ประวัติ SOAP รายวัน</strong> เพื่อเปิดเทียบกันได้ครบทุกวัน (คง Plan เดิมไว้เป็นจุดตั้งต้นวันนี้)</span>
          </div>
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 flex items-start gap-2.5 text-teal-900">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <span>ล้างงานที่ติ๊กเสร็จแล้วออก <strong>{doneTaskCount} รายการ</strong> (คงเหลือเฉพาะงานที่ยังค้างอยู่)</span>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">ยกเลิก</button>
          <button type="button" id="btn-confirm-new-day" onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700">
            ยืนยันเริ่มวันใหม่
          </button>
        </div>
      </div>
    </div>
  );
}
