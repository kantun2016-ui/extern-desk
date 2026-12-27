import {
  NON_TRAUMA_PE_FIELDS,
  NON_TRAUMA_PE_NORMAL,
  TRAUMA_PRIMARY_FIELDS,
  TRAUMA_SECONDARY_FIELDS,
  buildNormalPePatch,
} from '../utils/caseAssessmentSchema';

export default function CaseAssessmentFields({ caseType, assessment, onChangeNonTrauma, onChangePe, onChangeTraumaPrimary, onChangeTraumaSecondary }) {
  if (caseType === 'trauma') {
    return (
      <div className="space-y-3">
        <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
          <div className="text-xs font-bold text-rose-900">Primary Survey (X-ABCDE)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TRAUMA_PRIMARY_FIELDS.map(([key, label, ph]) => (
              <label key={key} className="block text-[11px] font-semibold text-rose-950">
                {label}
                <textarea
                  rows={2}
                  value={assessment.trauma.primary[key]}
                  onChange={(e) => onChangeTraumaPrimary(key, e.target.value)}
                  placeholder={ph}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-rose-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
          <div className="text-xs font-bold text-amber-950">Secondary Survey (AMPLE)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TRAUMA_SECONDARY_FIELDS.map(([key, label, ph]) => (
              <label key={key} className={`block text-[11px] font-semibold text-amber-950 ${key === 'event' ? 'sm:col-span-2' : ''}`}>
                {label}
                <textarea
                  rows={key === 'event' ? 2 : 1}
                  value={assessment.trauma.secondary[key]}
                  onChange={(e) => onChangeTraumaSecondary(key, e.target.value)}
                  placeholder={ph}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const pe = assessment.nonTrauma.pe;
  const hasAnyFilledNonVs = Object.keys(NON_TRAUMA_PE_NORMAL).some((k) => String(pe[k] || '').trim());
  const hasAnyEmptyNonVs = Object.keys(NON_TRAUMA_PE_NORMAL).some((k) => !String(pe[k] || '').trim());

  return (
    <div className="space-y-3">
      <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-200/80 space-y-2">
        <div className="text-xs font-bold text-teal-950">ซักประวัติ (Non-Trauma History)</div>
        <label className="block text-[11px] font-semibold text-slate-700">
          Chief Complaint (CC)
          <input
            value={assessment.nonTrauma.cc}
            onChange={(e) => onChangeNonTrauma('cc', e.target.value)}
            placeholder="เช่น ไข้สูง หนาวสั่น ปวดสีข้างขวา 2 วันก่อนมา รพ."
            className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-teal-500"
          />
        </label>
        <label className="block text-[11px] font-semibold text-slate-700">
          Present Illness (PI)
          <textarea
            rows={2}
            value={assessment.nonTrauma.pi}
            onChange={(e) => onChangeNonTrauma('pi', e.target.value)}
            placeholder="ลำดับอาการปัจจุบัน อาการร่วม ปัจจัยกระตุ้น และการรักษาก่อนมา รพ."
            className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-teal-500"
          />
        </label>
        <label className="block text-[11px] font-semibold text-slate-700">
          Past History (PH)
          <textarea
            rows={2}
            value={assessment.nonTrauma.ph}
            onChange={(e) => onChangeNonTrauma('ph', e.target.value)}
            placeholder="ประวัติการเจ็บป่วยเดิม การผ่าตัด การนอน รพ. สูบบุหรี่/แอลกอฮอล์ ประวัติครอบครัว"
            className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-teal-500"
          />
        </label>
      </div>

      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">ตรวจร่างกาย (Physical Examination)</span>
          <button
            type="button"
            onClick={() => onChangePe(buildNormalPePatch(pe))}
            className="px-2 py-0.5 rounded-lg border border-teal-300 bg-teal-50 text-teal-800 text-[11px] font-bold hover:bg-teal-100 transition-colors"
            title="กรอกผลตรวจปกติลงช่องที่ยังไม่กรอก (ยกเว้น V/S)"
          >
            {hasAnyFilledNonVs && hasAnyEmptyNonVs ? 'N/A ช่องที่ว่าง (ยกเว้น V/S)' : 'N/A ทั้งหมด (ยกเว้น V/S)'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {NON_TRAUMA_PE_FIELDS.map(([key, label, ph]) => {
            const normalText = NON_TRAUMA_PE_NORMAL[key];
            const isNormal = Boolean(normalText && pe[key] === normalText);
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <label htmlFor={`modal-pe-${key}`} className="text-[11px] font-semibold text-slate-700">{label}</label>
                  {normalText && (
                    <button
                      type="button"
                      onClick={() => onChangePe(key, isNormal ? '' : normalText)}
                      title={isNormal ? 'กดเพื่อล้างค่าปกติ' : `กรอกปกติ: ${normalText}`}
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors ${
                        isNormal
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                      }`}
                    >
                      N/A
                    </button>
                  )}
                </div>
                <input
                  id={`modal-pe-${key}`}
                  value={pe[key]}
                  onChange={(e) => onChangePe(key, e.target.value)}
                  placeholder={ph}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
