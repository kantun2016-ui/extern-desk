import { useMemo } from 'react';
import { Trash2, Copy, FileDown } from 'lucide-react';
import LogbookEntryForm from './LogbookEntryForm';
import {
  formatLogbookMarkdown,
  copyToClipboard,
  downloadFile,
} from '../utils/formatters';

const ROLE_BADGE = {
  Perform: 'bg-teal-50 text-teal-800 border-teal-200',
  Assist: 'bg-blue-50 text-blue-800 border-blue-200',
  Observe: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function RotationLogbook({
  logs,
  setLogs,
  reflection,
  setReflection,
  privacyMask,
  showToast,
}) {
  const stats = useMemo(
    () => [
      { label: 'Total Logs', value: logs.length, cls: 'text-slate-900' },
      { label: 'Perform', value: logs.filter((l) => l.role === 'Perform').length, cls: 'text-teal-700' },
      { label: 'Assist', value: logs.filter((l) => l.role === 'Assist').length, cls: 'text-blue-700' },
      { label: 'Observe', value: logs.filter((l) => l.role === 'Observe').length, cls: 'text-slate-600' },
    ],
    [logs]
  );

  const handleAddLog = (entry) => {
    setLogs((prev) => [entry, ...prev]);
    showToast('บันทึก Rotation Logbook แล้ว');
  };

  const handleDeleteLog = (id) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    showToast('ลบรายการ Logbook แล้ว', 'info');
  };

  const handleCopyAll = async () => {
    await copyToClipboard(formatLogbookMarkdown(logs, reflection));
    showToast('คัดลอก Logbook & Reflection แล้ว');
  };

  const handleExportMd = () => {
    const md = formatLogbookMarkdown(logs, reflection);
    downloadFile(md, `extern-logbook-${new Date().toISOString().slice(0, 10)}.md`, 'text/markdown');
    showToast('Export Logbook Markdown แล้ว');
  };

  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {s.label}
            </div>
            <div className={`text-2xl font-bold font-mono mt-1 ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <LogbookEntryForm onAdd={handleAddLog} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
            ประวัติการบันทึก ({logs.length})
          </h3>
          {logs.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">ยังไม่มีบันทึกใน Logbook</p>
          ) : (
            <ul className={`space-y-2 max-h-80 overflow-y-auto pr-1 ${maskCls}`}>
              {logs.map((item) => (
                <li
                  key={item.id}
                  className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] text-slate-500">{item.date}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">
                        {item.department}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded border text-[11px] font-semibold ${ROLE_BADGE[item.role] || ROLE_BADGE.Observe}`}>
                        {item.role}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                    {item.note && <p className="text-[11px] text-slate-600">{item.note}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLog(item.id)}
                    aria-label="ลบรายการ"
                    className="p-1 text-slate-400 hover:text-red-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Reflection Draft
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
              <button
                type="button"
                onClick={handleExportMd}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
              >
                <FileDown className="w-3.5 h-3.5" />
                Export MD
              </button>
            </div>
          </div>
          <textarea
            rows={12}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="เขียน Reflection หลังจบเวร / จบ Rotation..."
            className={`w-full flex-1 p-3 rounded-xl border border-slate-200 text-xs leading-relaxed focus:outline-none focus:border-teal-500 ${maskCls}`}
          />
        </div>
      </div>
    </div>
  );
}
