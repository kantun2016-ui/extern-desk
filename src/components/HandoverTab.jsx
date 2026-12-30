import { useState, useMemo } from 'react';
import { Copy, AlertTriangle, Square, CheckCircle2, FileText, ChevronDown, ChevronUp, ShieldAlert, Clock } from 'lucide-react';
import { PRIORITY_META, sortCasesByPriority, formatHandoverSummary, getCaseHandoverFields, copyToClipboard } from '../utils/formatters';
import { calculateCaseCrCl, evaluateCaseRenalAlert, evaluateAkiStatus } from '../utils/clinicalUtils';

export default function HandoverTab({ cases, onToggleTask, privacyMask, showToast }) {
  const [scope, setScope] = useState('urgent_watch');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [strictLineMode, setStrictLineMode] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const wards = useMemo(() => Array.from(new Set(cases.map((c) => c.ward).filter(Boolean))).sort(), [cases]);

  const handoverCases = useMemo(() => {
    const filtered = cases.filter((c) => {
      if (scope === 'urgent_watch' && c.priority === 'stable') return false;
      if (wardFilter !== 'ALL' && c.ward !== wardFilter) return false;
      return true;
    });
    return sortCasesByPriority(filtered);
  }, [cases, scope, wardFilter]);

  const summaryText = useMemo(() => formatHandoverSummary(handoverCases, { strictLineMode }), [handoverCases, strictLineMode]);
  const totalPending = useMemo(() => handoverCases.reduce((sum, c) => sum + (c.tasks || []).filter((t) => !t.done).length, 0), [handoverCases]);

  const handleCopy = async () => {
    await copyToClipboard(summaryText);
    showToast(strictLineMode ? `คัดลอก Handover แบบ Strict De-ID (${handoverCases.length} เคส) แล้ว` : `คัดลอก Handover (${handoverCases.length} เคส) แล้ว`);
  };

  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 leading-relaxed space-y-1">
          <div className="font-bold">ตรวจสอบนโยบายโรงพยาบาล / PDPA ก่อนคัดลอกส่งเวรใน LINE</div>
          <p>แม้ไม่มีชื่อหรือ HN แต่ <strong>เตียง + วอร์ด + อายุ + โรค</strong> รวมกันอาจระบุตัวตนผู้ป่วยได้ แนะนำให้เปิด <strong>Strict De-ID Mode</strong> เสมอ</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Handover & Sign-out Builder</h1>
          <p className="text-xs text-slate-500">ดึงเคสจาก Ward Board อัตโนมัติ • {handoverCases.length} เคส • งานค้างทั้งหมด {totalPending} รายการ</p>
        </div>
        <button type="button" id="btn-copy-handover" disabled={handoverCases.length === 0} onClick={handleCopy} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 shadow-xs">
          <Copy className="w-4 h-4" /> Copy Handover Summary
        </button>
      </div>

      <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[['urgent_watch', 'Urgent / Watch'], ['all', `ทุกเคส (${cases.length})`]].map(([key, label]) => (
              <button key={key} type="button" onClick={() => setScope(key)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${scope === key ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'}`}>
                {label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50/70 text-xs font-semibold text-amber-900 cursor-pointer">
            <input id="toggle-strict-line" type="checkbox" checked={strictLineMode} onChange={(e) => setStrictLineMode(e.target.checked)} className="rounded border-amber-400 text-teal-600" />
            Strict De-ID สำหรับ LINE (ซ่อนเตียง/อายุ)
          </label>
        </div>

        <div className="flex items-center gap-2">
          <select aria-label="เลือก Ward" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700">
            <option value="ALL">ทุก Ward</option>
            {wards.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>

          <button type="button" onClick={() => setShowPreview((v) => !v)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <FileText className="w-3.5 h-3.5" /> Preview
            {showPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {showPreview && (
        <pre className={`bg-slate-900 text-slate-100 p-4 rounded-2xl text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap ${maskCls}`}>
          {summaryText}
        </pre>
      )}

      {handoverCases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-1.5">
          <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">ไม่มีเคสในกลุ่มที่เลือก</p>
        </div>
      ) : (
        <div className="space-y-3">
          {handoverCases.map((c) => {
            const pMeta = PRIORITY_META[c.priority] || PRIORITY_META.stable;
            const pendingTasks = (c.tasks || []).filter((t) => !t.done);
            const renal = evaluateCaseRenalAlert(calculateCaseCrCl(c));
            const aki = evaluateAkiStatus(c.creatinine, c.baselineCr);
            const hf = getCaseHandoverFields(c);
            return (
              <article key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${pMeta.badgeClass}`}>{pMeta.label}</span>
                    <span className={`font-mono text-sm font-bold text-slate-900 ${maskCls}`}>{c.code}</span>
                    <span className={`text-xs text-slate-500 ${maskCls}`}>{strictLineMode ? c.ward : `${c.ward} • Bed ${c.bed} • ${c.ageSex}`}</span>
                    {c.allergies?.length > 0 && (
                      <span className={`px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold ${maskCls}`}>
                        แพ้ยา: {c.allergies.join(', ')}
                      </span>
                    )}
                    {renal && (
                      <span className={`px-2 py-0.5 rounded border font-mono text-[11px] font-semibold ${maskCls} ${renal.severity === 'normal' ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
                        {renal.badge}
                      </span>
                    )}
                    {aki && aki.stage >= 1 && (
                      <span className={`px-2 py-0.5 rounded border font-mono text-[11px] font-bold bg-rose-50 text-rose-800 border-rose-300 ${maskCls}`}>
                        {aki.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500">งานค้าง {pendingTasks.length} รายการ</span>
                </div>

                <div className={`space-y-1 text-xs text-slate-700 ${maskCls}`}>
                  <p className="text-sm font-semibold text-slate-900">{c.dx}</p>
                  {hf.cc && <p><span className="font-semibold text-slate-800">CC:</span> {hf.cc}</p>}
                  {hf.pi && <p><span className="font-semibold text-slate-800">PI:</span> {hf.pi}</p>}
                  {c.underlyingDisease && <p className="text-slate-600"><span className="font-semibold">U/D:</span> {c.underlyingDisease}</p>}
                  {c.homeMeds && <p className="text-indigo-900/90"><span className="font-semibold">ยาเดิม:</span> {c.homeMeds}</p>}
                  {hf.positivePe && <p><span className="font-semibold text-rose-800">Positive PE:</span> {hf.positivePe}</p>}
                  {hf.keyLabs && <p><span className="font-semibold text-blue-800">Key Labs:</span> {hf.keyLabs}</p>}
                  {hf.mgmtDone && <p><span className="font-semibold text-teal-800">Management Done:</span> {hf.mgmtDone}</p>}
                  {hf.currentStatus && <p><span className="font-semibold text-slate-800">อาการปัจจุบัน:</span> {hf.currentStatus}</p>}
                </div>

                <div className={`space-y-1 ${maskCls}`}>
                  {pendingTasks.length === 0 ? (
                    <p className="text-xs text-teal-700 font-medium">ไม่มีงานค้างเพิ่มเติม</p>
                  ) : (
                    <ul className="space-y-1">
                      {pendingTasks.map((t) => (
                        <li key={t.id}>
                          <button type="button" onClick={() => onToggleTask(c.id, t.id)} className="flex items-start gap-2 text-xs text-slate-700 hover:text-teal-700 text-left">
                            <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            <span>
                              {t.dueTime && (
                                <span className="inline-flex items-center gap-0.5 mr-1.5 px-1.5 rounded bg-blue-50 text-blue-800 font-mono text-[10px] font-semibold">
                                  <Clock className="w-2.5 h-2.5" /> {t.dueTime}
                                </span>
                              )}
                              {t.text}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className={`text-xs text-amber-900 ${maskCls}`}>
                    <span className="font-semibold">If-Then: </span>
                    {c.contingency || 'แจ้งแพทย์เวร/Resident หาก V/S เปลี่ยนแปลง'}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
