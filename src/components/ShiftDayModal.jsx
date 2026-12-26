import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { SHIFT_TYPES } from '../utils/shiftUtils';

export default function ShiftDayModal({ dateKey, existingShift, onClose, onSave, onRemove }) {
  const [type, setType] = useState('call24');
  const [ward, setWard] = useState('Med 4');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!dateKey) return;
    setType(existingShift?.type || 'day');
    setWard(existingShift?.ward || 'Med 4');
    setNote(existingShift?.note || '');
  }, [dateKey, existingShift]);

  if (!dateKey) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(dateKey, { type, ward: ward.trim(), note: note.trim() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">จัดเวรวันที่ {dateKey}</h2>
          <button type="button" onClick={onClose} aria-label="ปิด" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <div>
            <div className="font-semibold text-slate-700 mb-2">ประเภทเวร</div>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(SHIFT_TYPES).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setType(st.id)}
                  className={`px-3 py-2 rounded-xl border text-left font-semibold transition-all ${
                    type === st.id
                      ? `${st.badge} ring-2 ring-teal-500/40`
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div>{st.label}</div>
                  <div className="text-[10px] opacity-75 font-mono">{st.hours} ชม.</div>
                </button>
              ))}
            </div>
          </div>

          <label className="block font-semibold text-slate-700">
            วอร์ด / แผนก
            <input value={ward} onChange={(e) => setWard(e.target.value)} placeholder="เช่น Med 4, ER, Surg 2" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </label>

          <label className="block font-semibold text-slate-700">
            บันทึกเพิ่มเติม (เช่น แลกเวร / อยู่กับเพื่อน)
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="เช่น แลกเวรจากวันที่ 28" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </label>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {existingShift ? (
            <button type="button" onClick={() => { onRemove(dateKey); onClose(); }} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50">
              <Trash2 className="w-3.5 h-3.5" /> ลบเวรวันนี้
            </button>
          ) : <span />}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70">ยกเลิก</button>
            <button type="submit" id="btn-save-shift" className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700">บันทึกเวร</button>
          </div>
        </div>
      </form>
    </div>
  );
}
