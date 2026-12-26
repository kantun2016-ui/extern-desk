import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  ShieldCheck,
  Calculator,
  ClipboardCheck,
} from 'lucide-react';
import {
  calculateDrugDose,
  evaluateRenalAdjustment,
  checkCpgFreshness,
} from '../utils/doseCalculator';
import { checkAllergyConflict, HIGH_ALERT_DRUG_IDS } from '../utils/clinicalUtils';

export default function DrugCard({ drug, weightKg, egfr, activeCase, onOpenVerify }) {
  const [expanded, setExpanded] = useState(false);

  const doseInfo = calculateDrugDose(drug, weightKg);
  const renalAlert = evaluateRenalAdjustment(drug, egfr);
  const freshness = checkCpgFreshness(drug.cpg_metadata);
  const isHighAlert = HIGH_ALERT_DRUG_IDS.has(drug.id);
  const isVerified = drug.cpg_metadata?.verification_status === 'verified_hospital';

  const allergyConflict = activeCase
    ? checkAllergyConflict(activeCase.allergies, `${drug.name} ${drug.drug_class}`)
    : null;

  const renalStyle =
    renalAlert?.severity === 'avoid'
      ? 'bg-red-50 border-red-300 text-red-900'
      : renalAlert?.severity === 'adjust'
        ? 'bg-amber-50 border-amber-300 text-amber-900'
        : 'bg-blue-50 border-blue-200 text-blue-900';

  const cardBorder = allergyConflict
    ? 'border-red-400 ring-1 ring-red-200'
    : renalAlert?.severity === 'avoid'
      ? 'border-red-300'
      : renalAlert?.severity === 'adjust'
        ? 'border-amber-300'
        : 'border-slate-200';

  return (
    <article className={`bg-white rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardBorder}`}>
      <div className="p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-base font-bold text-slate-900">{drug.name}</h2>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                {drug.route}
              </span>
              {isHighAlert && (
                <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 border border-red-200 text-[10px] font-bold uppercase">
                  High-Alert
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{drug.drug_class}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {freshness.isStale && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold">
                <Clock className="w-3 h-3" />
                เกิน 180 วัน ({freshness.daysOld ?? '?'}d)
              </span>
            )}
            {isVerified ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-mono">
                {drug.cpg_metadata?.verification_status || 'needs_hospital_check'}
              </span>
            )}
          </div>
        </div>

        {/* Allergy Conflict Alert for Active Case */}
        {allergyConflict && (
          <div className="rounded-xl bg-red-600 text-white p-3 flex items-start gap-2.5 shadow-xs">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-bold">ALLERGY WARNING ({activeCase.code}): </span>
              {allergyConflict.reason}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-700">ข้อบ่งชี้หลัก: </span>
          {drug.indication_summary}
        </p>

        {/* Calculated / Standard Dose Box */}
        <div className="rounded-xl bg-teal-50/70 border border-teal-200/80 p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-teal-800">
              <Calculator className="w-3.5 h-3.5" />
              {doseInfo.isCalculated ? `คำนวณตามน้ำหนัก (${weightKg} kg)` : 'Standard Adult Dose (Reference)'}
            </span>
            {doseInfo.capNote && (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                {doseInfo.capNote}
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-slate-900 font-mono">{doseInfo.calculatedText}</div>
          {drug.dosing_model?.max_daily_dose && (
            <div className="text-[11px] text-slate-600">Max/day: {drug.dosing_model.max_daily_dose}</div>
          )}
          {drug.dosing_model?.notes && <div className="text-[11px] text-slate-600">{drug.dosing_model.notes}</div>}
        </div>

        {renalAlert && (
          <div className={`rounded-xl border p-3 flex items-start gap-2.5 ${renalStyle}`}>
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-bold uppercase tracking-wide">
                {renalAlert.severity === 'avoid' ? `ALERT eGFR ${egfr} — หลีกเลี่ยง/ระวังสูงสุด: ` : `ปรับขนาดยาตามไต (eGFR ${egfr}): `}
              </span>
              {renalAlert.recommendation}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button type="button" onClick={() => setExpanded((v) => !v)} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900">
            <span>Safety Notes & เกณฑ์ไต</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenVerify(drug)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 text-[11px] font-semibold text-slate-700 hover:text-teal-800"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            บันทึกการตรวจทาน
          </button>
        </div>

        {expanded && (
          <div className="pt-2 border-t border-slate-100 space-y-2.5 text-xs">
            <div>
              <div className="font-semibold text-red-700 flex items-center gap-1 mb-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Safety Notes
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {(drug.safety_notes || []).map((note, idx) => <li key={idx}>{note}</li>)}
              </ul>
            </div>

            {Array.isArray(drug.renal_adjustment) && drug.renal_adjustment.length > 0 && (
              <div>
                <div className="font-semibold text-slate-700 mb-1">Renal Adjustment Rules</div>
                <ul className="space-y-1 text-slate-600">
                  {drug.renal_adjustment.map((r, i) => (
                    <li key={i} className="bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <span className="font-mono font-semibold text-slate-800">eGFR {r.egfr_min ?? 0}–{r.egfr_max}:</span> {r.recommendation}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-2 rounded-lg space-y-0.5">
              <div>Source: {drug.cpg_metadata?.source_org || 'PENDING_VERIFY'} • Reviewed: {drug.cpg_metadata?.last_reviewed_date || '-'}</div>
              {drug.cpg_metadata?.verified_by && (
                <div className="text-emerald-700 font-medium">
                  ตรวจทานโดย: {drug.cpg_metadata.verified_by}
                  {drug.cpg_metadata.verification_note ? ` — ${drug.cpg_metadata.verification_note}` : ''}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
