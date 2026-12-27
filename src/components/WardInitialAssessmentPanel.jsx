import {
  NON_TRAUMA_PE_FIELDS,
  NON_TRAUMA_PE_NORMAL,
  TRAUMA_PRIMARY_FIELDS,
  TRAUMA_SECONDARY_FIELDS,
  buildNormalPePatch,
  normalizeInitialAssessment,
} from '../utils/caseAssessmentSchema';

export default function WardInitialAssessmentPanel({ caseItem, privacyMask, onUpdateAssessment }) {
  const isTrauma = caseItem.caseType === 'trauma';
  const ia = normalizeInitialAssessment(caseItem.initialAssessment, caseItem);
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  const setNonTrauma = (field, val) => {
    onUpdateAssessment(caseItem.id, {
      ...ia,
      nonTrauma: { ...ia.nonTrauma, [field]: val },
    });
  };

  const setPe = (fieldOrPatch, val) => {
    const patch = typeof fieldOrPatch === 'object' ? fieldOrPatch : { [fieldOrPatch]: val };
    onUpdateAssessment(caseItem.id, {
      ...ia,
      nonTrauma: { ...ia.nonTrauma, pe: { ...ia.nonTrauma.pe, ...patch } },
    });
  };

  const setPrimary = (field, val) => {
    onUpdateAssessment(caseItem.id, {
      ...ia,
      trauma: { ...ia.trauma, primary: { ...ia.trauma.primary, [field]: val } },
    });
  };

  const setSecondary = (field, val) => {
    onUpdateAssessment(caseItem.id, {
      ...ia,
      trauma: { ...ia.trauma, secondary: { ...ia.trauma.secondary, [field]: val } },
    }, field, val);
  };

  if (isTrauma) {
    return (
      <div className={`px-4 pb-3 space-y-2.5 text-xs ${maskCls}`}>
        <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-2.5 space-y-1.5">
          <div className="font-bold text-rose-900 text-[11px]">Primary Survey (X-ABCDE)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TRAUMA_PRIMARY_FIELDS.map(([key, label, ph]) => (
              <label key={key} className="block">
                <span className="text-[10px] font-bold text-rose-800">{label}</span>
                <textarea
                  rows={1}
                  value={ia.trauma.primary[key]}
                  onChange={(e) => setPrimary(key, e.target.value)}
                  placeholder={ph}
                  className="mt-0.5 w-full px-2 py-1 rounded-lg border border-rose-200 bg-white text-[11px] text-slate-800 focus:outline-none focus:border-rose-500 resize-y"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-2.5 space-y-1.5">
          <div className="font-bold text-amber-950 text-[11px]">Secondary Survey (AMPLE)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TRAUMA_SECONDARY_FIELDS.map(([key, label, ph]) => (
              <label key={key} className={`block ${key === 'event' ? 'sm:col-span-2' : ''}`}>
                <span className="text-[10px] font-bold text-amber-900">{label}</span>
                <textarea
                  rows={1}
                  value={ia.trauma.secondary[key]}
                  onChange={(e) => setSecondary(key, e.target.value)}
                  placeholder={ph}
                  className="mt-0.5 w-full px-2 py-1 rounded-lg border border-amber-200 bg-white text-[11px] text-slate-800 focus:outline-none focus:border-amber-500 resize-y"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const pe = ia.nonTrauma.pe;
  const hasAnyFilledNonVs = Object.keys(NON_TRAUMA_PE_NORMAL).some((k) => String(pe[k] || '').trim());
  const hasAnyEmptyNonVs = Object.keys(NON_TRAUMA_PE_NORMAL).some((k) => !String(pe[k] || '').trim());

  return (
    <div className={`px-4 pb-3 space-y-2.5 text-xs ${maskCls}`}>
      <div className="rounded-xl bg-teal-50/50 border border-teal-200/80 p-2.5 space-y-1.5">
        <div className="font-bold text-teal-950 text-[11px]">ประวัติแรกรับ (CC / PI / PH)</div>
        {[['cc', 'Chief Complaint (CC)', 'อาการสำคัญที่มา รพ.'], ['pi', 'Present Illness (PI)', 'ประวัติเจ็บป่วยปัจจุบัน'], ['ph', 'Past History (PH)', 'ประวัติการเจ็บป่วยในอดีต']].map(([key, label, ph]) => (
          <label key={key} className="block">
            <span className="text-[10px] font-bold text-teal-800">{label}</span>
            <textarea
              rows={key === 'cc' ? 1 : 2}
              value={ia.nonTrauma[key]}
              onChange={(e) => setNonTrauma(key, e.target.value)}
              placeholder={ph}
              className="mt-0.5 w-full px-2 py-1 rounded-lg border border-teal-200 bg-white text-[11px] text-slate-800 focus:outline-none focus:border-teal-500 resize-y"
            />
          </label>
        ))}
      </div>

      <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-bold text-slate-800 text-[11px]">ตรวจร่างกาย (Physical Examination)</span>
          <button
            type="button"
            onClick={() => setPe(buildNormalPePatch(pe))}
            className="px-2 py-0.5 rounded-md border border-teal-300 bg-teal-50 text-teal-800 text-[10px] font-bold hover:bg-teal-100"
          >
            {hasAnyFilledNonVs && hasAnyEmptyNonVs ? 'N/A ช่องที่ว่าง (ยกเว้น V/S)' : 'N/A ทั้งหมด (ยกเว้น V/S)'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {NON_TRAUMA_PE_FIELDS.map(([key, label, ph]) => {
            const normalText = NON_TRAUMA_PE_NORMAL[key];
            const isNormal = Boolean(normalText && pe[key] === normalText);
            return (
              <div key={key} className="space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-slate-700">{label}</span>
                  {normalText && (
                    <button
                      type="button"
                      onClick={() => setPe(key, isNormal ? '' : normalText)}
                      title={isNormal ? 'กดเพื่อล้างค่าปกติ' : `กรอกปกติ: ${normalText}`}
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold border transition-colors ${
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
                  value={pe[key]}
                  onChange={(e) => setPe(key, e.target.value)}
                  placeholder={ph}
                  className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
