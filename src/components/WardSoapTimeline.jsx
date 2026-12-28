import { useState } from 'react';
import { History, CopyPlus, Pencil, Check } from 'lucide-react';
import { getAllSoapDays } from '../utils/clinicalUtils';

const FIELDS = [
  ['s', 'S', 'อาการสำคัญ / เปลี่ยนแปลงวันนี้...'],
  ['o', 'O', 'V/S, PE, Lab เด่นวันนี้...'],
  ['a', 'A', 'Assessment วันนี้...'],
  ['p', 'P', 'Plan / การรักษาวันนี้...'],
];

export default function WardSoapTimeline({ caseItem, privacyMask, onUpdateTodaySoap, onUpdateHistorySoap }) {
  const days = getAllSoapDays(caseItem);
  const [editingHistIdx, setEditingHistIdx] = useState(null);
  const [histDraft, setHistDraft] = useState({ s: '', o: '', a: '', p: '' });
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';
  const today = days[0];
  const yesterday = days[1];

  const startEditHistory = (histIdx, day) => {
    setEditingHistIdx(histIdx);
    setHistDraft({ s: day.s || '', o: day.o || '', a: day.a || '', p: day.p || '' });
  };

  const saveEditHistory = (histIdx) => {
    onUpdateHistorySoap?.(caseItem.id, histIdx, histDraft);
    setEditingHistIdx(null);
  };

  return (
    <div className="px-4 pb-3 pt-2 bg-slate-50/70 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1">
          <History className="w-3.5 h-3.5 text-teal-600" />
          กรอก/แก้ไข SOAP วันนี้ได้ทันที และเลื่อนเทียบย้อนหลัง ({days.length} วัน)
        </span>
        {yesterday?.p && !today?.p && (
          <button
            type="button"
            onClick={() => onUpdateTodaySoap?.(caseItem.id, 'p', yesterday.p)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 text-[10px] font-semibold"
          >
            <CopyPlus className="w-3 h-3" /> ดึง Plan เมื่อวาน
          </button>
        )}
      </div>

      <div className={`flex gap-3.5 overflow-x-auto pb-2 snap-x ${maskCls}`}>
        {/* Editable Today Column */}
        <div className="min-w-[310px] sm:min-w-[360px] max-w-[440px] flex-1 shrink-0 snap-start rounded-xl border-2 border-teal-300 bg-white p-3 text-xs space-y-2 shadow-xs">
          <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-1.5">
            <span className="font-bold text-xs text-teal-800">{today.label}</span>
            <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 text-[10px] font-semibold">
              พิมพ์แก้ได้เลย
            </span>
          </div>
          {FIELDS.map(([key, label, ph]) => (
            <label key={key} className="flex items-start gap-2">
              <span className="font-bold text-teal-700 w-4 pt-1.5 shrink-0">{label}:</span>
              <textarea
                rows={3}
                value={today[key] || ''}
                onChange={(e) => onUpdateTodaySoap?.(caseItem.id, key, e.target.value)}
                placeholder={ph}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:outline-none focus:border-teal-500 text-xs leading-relaxed resize-y"
              />
            </label>
          ))}
        </div>

        {/* Previous Days Columns (Side-by-Side Comparison + Optional Inline Edit) */}
        {days.slice(1).map((day, idx) => {
          const isEditing = editingHistIdx === idx;
          return (
            <div
              key={`${day.date}-${idx}`}
              className="min-w-[280px] sm:min-w-[320px] max-w-[390px] flex-1 shrink-0 snap-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-2"
            >
              <div className="flex items-center justify-between gap-1 border-b border-slate-200/70 pb-1.5">
                <span className="font-bold text-xs text-slate-800">{day.label}</span>
                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => saveEditHistory(idx)}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-teal-600 text-white text-[10px] font-semibold"
                  >
                    <Check className="w-3 h-3" /> บันทึก
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEditHistory(idx, day)}
                    title="แก้ไขบันทึกวันก่อนหน้า"
                    className="p-1 rounded text-slate-400 hover:text-teal-700 hover:bg-white"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {isEditing ? (
                FIELDS.map(([key, label]) => (
                  <label key={key} className="flex items-start gap-2">
                    <span className="font-bold text-slate-600 w-4 pt-1.5 shrink-0">{label}:</span>
                    <textarea
                      rows={3}
                      value={histDraft[key] || ''}
                      onChange={(e) => setHistDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs leading-relaxed"
                    />
                  </label>
                ))
              ) : (
                FIELDS.map(([key, label]) => (
                  <div key={key} className="leading-relaxed text-xs">
                    <span className="font-bold text-slate-800">{label}:</span> {day[key] || '-'}
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
