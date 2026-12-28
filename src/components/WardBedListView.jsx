import { ArrowLeft, BedDouble, ChevronRight, ShieldAlert, AlertTriangle, Clock, Camera, FileText, Plus } from 'lucide-react';
import { PRIORITY_META } from '../utils/formatters';
import { calculateCaseCrCl, evaluateCaseRenalAlert, evaluateAkiStatus, normalizeAllergies, getAllSoapDays } from '../utils/clinicalUtils';
import { isCaseAdmitted } from '../utils/caseAssessmentSchema';

export default function WardBedListView({
  selectedWard,
  wards,
  cases,
  mediaCounts,
  privacyMask,
  priorityFilter,
  onChangePriority,
  onBackToWards,
  onSelectWard,
  onSelectCase,
  onAddCase,
}) {
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <div className="space-y-3">
      <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToWards}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> เลือกวอร์ด
          </button>
          <div className="flex flex-wrap gap-1">
            {wards.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onSelectWard(w)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedWard === w ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {w}
              </button>
            ))}
            {wards.length > 1 && (
              <button
                type="button"
                onClick={() => onSelectWard('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedWard === 'ALL' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                ทุกวอร์ด
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="กรองตาม Priority"
            value={priorityFilter}
            onChange={(e) => onChangePriority(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
          >
            <option value="ALL">ทุก Priority</option>
            <option value="urgent">Urgent</option>
            <option value="watch">Watch</option>
            <option value="stable">Stable</option>
          </select>
          <button
            type="button"
            onClick={onAddCase}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
          >
            <Plus className="w-3.5 h-3.5" /> เพิ่มเคส
          </button>
        </div>
      </div>

      <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
        <BedDouble className="w-4 h-4 text-teal-600" />
        ขั้นที่ 2: เลือกเตียง / รหัสเคส (HN ไม่ระบุชื่อ) ใน {selectedWard === 'ALL' ? 'ทุกวอร์ด' : `Ward ${selectedWard}`} ({cases.length} เคส)
      </div>

      {cases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-500">
          ไม่พบเคสในวอร์ดหรือเงื่อนไขที่เลือก
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {cases.map((item) => {
            const pMeta = PRIORITY_META[item.priority] || PRIORITY_META.stable;
            const admitted = isCaseAdmitted(item);
            const hasTodaySoap = Boolean((item.soap?.s || '').trim() || (item.soap?.o || '').trim() || (item.soap?.a || '').trim() || (item.soap?.p || '').trim());
            const pendingCount = (item.tasks || []).filter((t) => !t.done).length;
            const allergies = normalizeAllergies(item.allergies);
            const renalAlert = evaluateCaseRenalAlert(calculateCaseCrCl(item));
            const aki = evaluateAkiStatus(item.creatinine, item.baselineCr);
            const soapDays = getAllSoapDays(item).length;
            const mCount = mediaCounts[item.id] || 0;

            return (
              <button
                key={item.id}
                type="button"
                id={`ward-bed-card-${item.id}`}
                onClick={() => onSelectCase(item.id)}
                className="text-left bg-white rounded-2xl border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all p-4 flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`flex items-center gap-2 min-w-0 ${maskCls}`}>
                      <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono text-sm font-bold shrink-0">
                        Bed {item.bed || '-'}
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono text-sm font-extrabold text-slate-900 truncate">{item.code}</div>
                        <div className="text-[11px] text-slate-500 truncate">{item.ward} • {item.ageSex || '-'}</div>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${pMeta.badgeClass}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dotClass}`} /> {pMeta.label}
                    </span>
                  </div>

                  <p className={`text-xs font-semibold text-slate-800 line-clamp-2 leading-snug ${maskCls}`}>
                    {item.dx || 'ยังไม่ระบุ Diagnosis'}
                  </p>

                  <div className={`flex flex-wrap gap-1 text-[10px] font-semibold ${maskCls}`}>
                    <span className={`px-1.5 py-0.5 rounded-md border ${item.caseType === 'trauma' ? 'bg-rose-50 text-rose-800 border-rose-200' : 'bg-sky-50 text-sky-800 border-sky-200'}`}>
                      {item.caseType === 'trauma' ? 'TRAUMA' : 'NON-TRAUMA'}
                    </span>
                    {admitted ? (
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${hasTodaySoap ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
                        <FileText className="w-2.5 h-2.5" /> SOAP {soapDays}d ({hasTodaySoap ? 'ลงแล้ว' : 'รอบันทึก'})
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200">รอ Admit</span>
                    )}
                    {allergies.length > 0 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-red-50 text-red-800 border border-red-200">
                        <ShieldAlert className="w-2.5 h-2.5" /> แพ้ยา
                      </span>
                    )}
                    {(aki?.stage >= 1 || (renalAlert && renalAlert.severity !== 'normal')) && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200">
                        <AlertTriangle className="w-2.5 h-2.5" /> {aki?.stage >= 1 ? `AKI S${aki.stage}` : renalAlert.badge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2.5 text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> งานค้าง {pendingCount}</span>
                    {mCount > 0 && <span className="inline-flex items-center gap-1"><Camera className="w-3 h-3" /> {mCount}</span>}
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-bold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                    ดูเคส &amp; SOAP <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
