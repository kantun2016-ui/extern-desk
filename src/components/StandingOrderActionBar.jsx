import { Copy, Send, ShieldAlert, AlertTriangle } from 'lucide-react';

export default function StandingOrderActionBar({
  protocol,
  activeWindow,
  flatSelectedCount,
  cases,
  effectiveTargetCaseId,
  onChangeTargetCase,
  privacyMask,
  onSelectAll,
  onCopyDraft,
  onSend,
  targetCase,
  targetAllergies,
  targetRenal,
  pendingAllergyConfirm,
  onCancelAllergyConfirm,
}) {
  return (
    <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-800">{protocol.title}{activeWindow ? ` • ${activeWindow.label}` : ''}</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono">{protocol.verification_status}</span>
          <button type="button" onClick={() => onSelectAll(true)} className="text-xs font-semibold text-teal-700 hover:underline ml-1">เลือกทั้งหมด</button>
          <button type="button" onClick={() => onSelectAll(false)} className="text-xs font-medium text-slate-500 hover:underline">ล้างที่เลือก</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" id="btn-copy-standing-draft" onClick={onCopyDraft} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Copy className="w-3.5 h-3.5" /> Copy Draft ({flatSelectedCount})
          </button>
          <select aria-label="เลือกเคสปลายทาง" value={effectiveTargetCaseId} onChange={(e) => onChangeTargetCase(e.target.value)} className={`px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 max-w-[190px] ${privacyMask ? 'privacy-blur' : ''}`}>
            {cases.length === 0 ? <option value="">ไม่มีเคส</option> : cases.map((c) => <option key={c.id} value={c.id}>{c.code} ({c.ward} B{c.bed})</option>)}
          </select>
          <button type="button" id="btn-send-to-ward" disabled={!effectiveTargetCaseId} onClick={() => onSend(false)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 shadow-xs">
            <Send className="w-3.5 h-3.5" /> Send to Ward Case
          </button>
        </div>
      </div>

      {(targetAllergies.length > 0 || targetRenal?.shortAlert) && (
        <div className={`flex flex-wrap items-center gap-3 text-xs font-semibold ${privacyMask ? 'privacy-blur' : ''}`}>
          {targetAllergies.length > 0 && <span className="inline-flex items-center gap-1 text-red-700"><ShieldAlert className="w-3.5 h-3.5 shrink-0" /> เคส {targetCase?.code} แพ้ยา: {targetAllergies.join(', ')}</span>}
          {targetRenal?.shortAlert && <span className="inline-flex items-center gap-1 text-amber-800"><AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {targetRenal.badge} — ตรวจสอบขนาดยาปรับไตก่อนสั่ง</span>}
        </div>
      )}

      {pendingAllergyConfirm && (
        <div className="rounded-xl bg-red-50 border border-red-300 p-3 space-y-2 text-xs text-red-900">
          <div className="font-bold flex items-center gap-1.5 text-red-800"><ShieldAlert className="w-4 h-4 text-red-600" /> ตรวจพบคำสั่งที่อาจตรงกับประวัติแพ้ยาของเคส {targetCase?.code}:</div>
          <ul className="list-disc pl-5 space-y-0.5">{pendingAllergyConfirm.map((c, i) => <li key={i}><strong>{c.match.reason}</strong> — {c.item}</li>)}</ul>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onCancelAllergyConfirm} className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-800 font-semibold">ยกเลิกเพื่อแก้ไข</button>
            <button type="button" id="btn-confirm-allergy-override" onClick={() => onSend(true)} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700">ยืนยันส่งเป็น Draft</button>
          </div>
        </div>
      )}
    </div>
  );
}
