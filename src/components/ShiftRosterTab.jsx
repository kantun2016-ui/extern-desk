import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import ShiftDayModal from './ShiftDayModal';
import {
  SHIFT_TYPES,
  getMonthGridDays,
  analyzeMonthShifts,
  formatShiftRosterText,
  formatShiftRosterIcs,
} from '../utils/shiftUtils';
import { copyToClipboard, downloadFile } from '../utils/formatters';

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export default function ShiftRosterTab({ shifts, setShifts, showToast }) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [editingDate, setEditingDate] = useState(null);

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString('th-TH', {
        month: 'long',
        year: 'numeric',
      }),
    [viewYear, viewMonth]
  );

  const cells = useMemo(() => getMonthGridDays(viewYear, viewMonth), [viewYear, viewMonth]);
  const analysis = useMemo(
    () => analyzeMonthShifts(shifts, viewYear, viewMonth),
    [shifts, viewYear, viewMonth]
  );

  const stepMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSaveShift = (dateKey, payload) => {
    setShifts((prev) => ({ ...prev, [dateKey]: payload }));
    showToast(`บันทึกเวรวันที่ ${dateKey} แล้ว`);
  };

  const handleRemoveShift = (dateKey) => {
    setShifts((prev) => {
      const next = { ...prev };
      delete next[dateKey];
      return next;
    });
    showToast(`ลบเวรวันที่ ${dateKey} แล้ว`, 'info');
  };

  const handleCopyRoster = async () => {
    await copyToClipboard(formatShiftRosterText(monthLabel, analysis.monthEntries));
    showToast(`คัดลอกตารางเวร ${monthLabel} แล้ว`);
  };

  const handleExportIcs = () => {
    const ics = formatShiftRosterIcs(analysis.monthEntries);
    downloadFile(ics, `extern-shifts-${viewYear}-${String(viewMonth + 1).padStart(2, '0')}.ics`, 'text/calendar');
    showToast('Export ไฟล์ปฏิทิน (.ics) แล้ว — นำเข้า Google/Apple Calendar ได้ทันที');
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Shift Roster (จัดตารางเวร)</h1>
          <p className="text-xs text-slate-500">
            คลิกวันที่บนปฏิทินเพื่อจัดเวร ตรวจสอบเวรติดกัน และ Export เข้าแอปปฏิทิน (.ics)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" id="btn-copy-roster" onClick={handleCopyRoster} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Copy className="w-3.5 h-3.5" /> Copy ตารางเวร
          </button>
          <button type="button" id="btn-export-ics" onClick={handleExportIcs} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-xs">
            <Calendar className="w-3.5 h-3.5" /> Export .ics
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'ชั่วโมงรวม/เดือน', value: `${analysis.totalHours}h`, cls: 'text-slate-900' },
          { label: 'เวร 24 ชม.', value: analysis.call24Count, cls: 'text-red-700' },
          { label: 'เวรบ่าย / ดึก', value: analysis.eveningNightCount, cls: 'text-amber-700' },
          { label: 'วันที่ลงตาราง', value: analysis.totalScheduledDays, cls: 'text-teal-700' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">{s.label}</div>
            <div className={`text-2xl font-bold font-mono mt-1 ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Fatigue / Conflict Warnings */}
      {analysis.warnings.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">แจ้งเตือนตารางเวรติดกัน / Post-call Check:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {analysis.warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <button type="button" onClick={() => stepMonth(-1)} aria-label="เดือนก่อนหน้า" className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-sm font-bold text-slate-900">{monthLabel}</div>
          <button type="button" onClick={() => stepMonth(1)} aria-label="เดือนถัดไป" className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-center text-[11px] font-bold text-slate-500 py-2">
          {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="min-h-[76px] bg-slate-50/40" />;
            const entry = shifts?.[cell.dateKey];
            const meta = entry ? SHIFT_TYPES[entry.type] : null;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setEditingDate(cell.dateKey)}
                className="min-h-[76px] p-1.5 sm:p-2 text-left flex flex-col justify-between hover:bg-teal-50/40 transition-colors"
              >
                <span className={`text-xs font-mono font-semibold ${cell.weekday === 0 || cell.weekday === 6 ? 'text-red-500' : 'text-slate-700'}`}>
                  {cell.day}
                </span>
                {meta && (
                  <div className="space-y-0.5 mt-1">
                    <span className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold truncate max-w-full ${meta.badge}`}>
                      {meta.short} • {entry.ward || meta.label}
                    </span>
                    {entry.note && <div className="text-[10px] text-slate-500 truncate hidden sm:block">{entry.note}</div>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <ShiftDayModal
        dateKey={editingDate}
        existingShift={editingDate ? shifts?.[editingDate] : null}
        onClose={() => setEditingDate(null)}
        onSave={handleSaveShift}
        onRemove={handleRemoveShift}
      />
    </section>
  );
}
