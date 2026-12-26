import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Edit3, Trash2, Plus, CheckSquare, Square, AlertTriangle, X, LogOut, Clock, ShieldAlert, Camera, Sparkles } from 'lucide-react';
import { PRIORITY_META } from '../utils/formatters';
import { calculateCaseCrCl, evaluateCaseRenalAlert, normalizeAllergies, parseTaskWithTime, getAllSoapDays } from '../utils/clinicalUtils';
import { generateDailySuggestions } from '../utils/caseSuggestions';
import WardSoapTimeline from './WardSoapTimeline';

export default function WardCaseCard({
  item,
  mediaCount = 0,
  privacyMask,
  onEdit,
  onDelete,
  onDischarge,
  onOpenMedia,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [soapOpen, setSoapOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(true);
  const [taskInput, setTaskInput] = useState('');
  const [dueTime, setDueTime] = useState('');

  const pMeta = PRIORITY_META[item.priority] || PRIORITY_META.stable;
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';
  const tasks = item.tasks || [];
  const pendingCount = tasks.filter((t) => !t.done).length;
  const allergies = normalizeAllergies(item.allergies);
  const crcl = calculateCaseCrCl(item);
  const renalAlert = evaluateCaseRenalAlert(crcl);
  const soapDayCount = getAllSoapDays(item).length;
  const suggestions = useMemo(() => generateDailySuggestions(item, mediaCount), [item, mediaCount]);

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const parsed = parseTaskWithTime(taskInput, dueTime);
    onAddTask(item.id, parsed.text, parsed.dueTime);
    setTaskInput('');
    setDueTime('');
  };

  const renalBannerCls =
    renalAlert?.severity === 'critical' || renalAlert?.severity === 'high'
      ? 'bg-red-50 border-red-200 text-red-900'
      : 'bg-amber-50 border-amber-200 text-amber-900';

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-colors overflow-hidden flex flex-col">
      <div className="p-4 border-b border-slate-100 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border ${pMeta.badgeClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dotClass}`} /> {pMeta.label}
              </span>
              <span className={`font-mono text-sm font-bold text-slate-900 ${maskCls}`}>{item.code}</span>
              <span className={`text-xs text-slate-500 ${maskCls}`}>{item.ward} • Bed {item.bed} • {item.ageSex}</span>
            </div>
            <p className={`text-sm font-semibold text-slate-800 leading-snug ${maskCls}`}>{item.dx || 'ยังไม่ระบุ Diagnosis'}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button type="button" onClick={() => onOpenMedia(item)} title="อัปโหลด/ดูรูปแผล Lab EKG วิดีโอ" className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800 text-[11px] font-semibold">
              <Camera className="w-3.5 h-3.5" /> {mediaCount > 0 ? mediaCount : 'แนบรูป'}
            </button>
            <button type="button" onClick={() => onDischarge(item)} title="จำหน่าย/ย้ายเคส" className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50">
              <LogOut className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => onEdit(item)} aria-label={`แก้ไขเคส ${item.code}`} className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50">
              <Edit3 className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => onDelete(item.id)} aria-label={`ลบเคส ${item.code}`} className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Allergies + Weight + Auto CrCl Strip */}
        <div className={`flex flex-wrap items-center gap-1.5 text-[11px] ${maskCls}`}>
          {allergies.length > 0 ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-800 border border-red-200 font-semibold">
              <ShieldAlert className="w-3 h-3 text-red-600" /> แพ้ยา: {allergies.join(', ')}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">NKDA</span>
          )}
          {item.weightKg && <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono">Wt {item.weightKg} kg</span>}
          {item.creatinine && (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono">
              Cr {item.creatinine}{item.crDate ? ` (${item.crDate})` : ''}
            </span>
          )}
          {renalAlert && (
            <span className={`px-2 py-0.5 rounded-md font-mono font-semibold border ${renalAlert.severity === 'normal' ? 'bg-teal-50 text-teal-800 border-teal-200' : renalBannerCls}`}>
              {renalAlert.badge}
            </span>
          )}
        </div>

        {/* Automatic Renal Dosing Alert Banner */}
        {renalAlert?.shortAlert && (
          <div className={`rounded-xl border px-3 py-2 flex items-start gap-2 text-[11px] leading-snug ${renalBannerCls}`}>
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <div><span className="font-bold">แจ้งเตือนปรับยาตามค่าไต: </span>{renalAlert.shortAlert}</div>
          </div>
        )}
      </div>

      {/* Multi-Day SOAP Comparison */}
      <div className="border-b border-slate-100">
        <button type="button" onClick={() => setSoapOpen((v) => !v)} className="w-full px-4 py-2 flex items-center justify-between text-xs font-semibold text-slate-600 hover:bg-slate-50">
          <span>S / O / A / P — เทียบทุกวัน ({soapDayCount} วัน)</span>
          {soapOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {soapOpen && <WardSoapTimeline caseItem={item} privacyMask={privacyMask} />}
      </div>

      {/* Smart Daily Suggestions */}
      {suggestions.length > 0 && (
        <div className="border-b border-slate-100 bg-teal-50/40">
          <button type="button" onClick={() => setSuggestionsOpen((v) => !v)} className="w-full px-4 py-2 flex items-center justify-between text-xs font-bold text-teal-900">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" /> แนะนำวันนี้ ({suggestions.length})
            </span>
            {suggestionsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {suggestionsOpen && (
            <ul className={`px-4 pb-3 space-y-1.5 ${maskCls}`}>
              {suggestions.map((sg) => (
                <li key={sg.id} className="flex items-start justify-between gap-2 text-[11px] bg-white rounded-lg border border-teal-100 px-2.5 py-1.5">
                  <div className="leading-snug text-slate-700">
                    <span className="font-bold text-teal-800 mr-1">[{sg.category}]</span>
                    {sg.text}
                  </div>
                  <button type="button" onClick={() => onAddTask(item.id, sg.taskText, '')} className="shrink-0 px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 font-semibold">
                    + Task
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Pending Tasks Checklist */}
      <div className="p-4 space-y-2.5 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Pending Tasks</span>
          <span className="text-xs font-medium text-slate-500">ค้าง {pendingCount} / {tasks.length}</span>
        </div>

        <ul className={`space-y-1.5 ${maskCls}`}>
          {tasks.length === 0 && <li className="text-xs text-slate-400 italic">ยังไม่มีรายการงานค้าง</li>}
          {tasks.map((t) => (
            <li key={t.id} className="flex items-start justify-between gap-2 text-xs group">
              <button type="button" onClick={() => onToggleTask(item.id, t.id)} className="flex items-start gap-2 text-left flex-1 text-slate-700 hover:text-slate-900">
                {t.done ? <CheckSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                <span className={t.done ? 'line-through text-slate-400' : ''}>
                  {t.dueTime && (
                    <span className="inline-flex items-center gap-0.5 mr-1.5 px-1.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[10px] font-semibold">
                      <Clock className="w-2.5 h-2.5" /> {t.dueTime}
                    </span>
                  )}
                  {t.text}
                </span>
              </button>
              <button type="button" onClick={() => onDeleteTask(item.id, t.id)} aria-label="ลบงาน" className="opacity-60 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-0.5">
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleTaskSubmit} className="flex items-center gap-1.5 pt-1">
          <input type="text" value={taskInput} onChange={(e) => setTaskInput(e.target.value)} placeholder="เพิ่มงาน เช่น Hct 18:00" className="flex-1 min-w-0 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-teal-500" />
          <input type="time" aria-label="เวลาครบกำหนด" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="w-24 text-xs px-1.5 py-1.5 rounded-lg border border-slate-200 text-slate-600" />
          <button type="submit" aria-label="เพิ่ม task" className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 text-xs font-medium flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {item.contingency && (
        <div className="px-4 py-2.5 bg-amber-50/80 border-t border-amber-200/70 flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <div className={`text-xs text-amber-900 leading-snug ${maskCls}`}>
            <span className="font-semibold">If-Then: </span>{item.contingency}
          </div>
        </div>
      )}
    </article>
  );
}
