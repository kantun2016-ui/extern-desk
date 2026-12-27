// Schema and helpers for Trauma (Primary X-ABCDE / Secondary AMPLE) vs Non-Trauma (CC/PI/PH/PE) initial assessment

export const NON_TRAUMA_PE_FIELDS = [
  ['vs', 'V/S', 'BT, BP, PR, RR, SpO2'],
  ['ga', 'GA', 'Good consciousness, not pale, no jaundice'],
  ['heent', 'HEENT', 'Not pale conjunctiva, anicteric sclera, pharynx not injected'],
  ['heart', 'Heart', 'Normal S1 S2, no murmur'],
  ['lung', 'Lung', 'Clear, equal breath sounds, no adventitious sound'],
  ['abdomen', 'Abdomen', 'Soft, not tender, normoactive bowel sounds'],
  ['extremities', 'Extremities', 'No pitting edema, CRT < 2 sec, pulses 2+'],
  ['neuro', 'Neuro', 'E4V5M6, pupils 3mm RTLBE, motor Gr V all'],
];

export const NON_TRAUMA_PE_NORMAL = Object.fromEntries(
  NON_TRAUMA_PE_FIELDS.filter(([key]) => key !== 'vs').map(([key, , normalText]) => [key, normalText])
);

export function buildNormalPePatch(currentPe = {}) {
  const keys = Object.keys(NON_TRAUMA_PE_NORMAL);
  const emptyKeys = keys.filter((k) => !String(currentPe[k] || '').trim());
  const targetKeys = emptyKeys.length > 0 ? emptyKeys : keys;
  const patch = {};
  targetKeys.forEach((k) => { patch[k] = NON_TRAUMA_PE_NORMAL[k]; });
  return patch;
}

export const TRAUMA_PRIMARY_FIELDS = [
  ['x', 'a. Exsanguinous bleeding', 'Active arterial/massive hemorrhage control (Direct pressure / Tourniquet)'],
  ['a', 'b. Airway', 'Patent / C-spine immobilization / ETT / Obstruction'],
  ['b', 'c. Breathing', 'RR, SpO2, Breath sounds, Chest wall, Tension PTX / Hemothorax'],
  ['c', 'd. Circulation', 'BP, HR, CRT, IV access, FAST, Pelvic stability, Resuscitation'],
  ['d', 'e. Disability', 'GCS (E_V_M_), Pupils size & reactivity, Lateralizing signs, DTX'],
  ['e', 'f. Environments', 'Exposure (log-roll back/perineum), Prevent hypothermia (warm blanket/fluid)'],
];

export const TRAUMA_SECONDARY_FIELDS = [
  ['allergy', 'a. Allergy', 'NKDA หรือระบุชื่อยา/สารที่แพ้ (คั่นด้วยจุลภาค)'],
  ['medications', 'b. Medications', 'ยาเดิม โดยเฉพาะ Anticoagulant / Antiplatelet / Beta-blocker'],
  ['pastHistory', 'c. Past history', 'โรคประจำตัว / การผ่าตัดเดิม / การตั้งครรภ์ / ประวัติวัคซีนบาดทะยัก'],
  ['lastMeal', 'd. Last meal', 'เวลาอาหารและน้ำมื้อสุดท้าย (สำหรับประเมิน NPO / ดมยา)'],
  ['event', 'e. Event', 'กลไกการบาดเจ็บ (MCA/ตกจากที่สูง/ถูกแทง), เวลาเกิดเหตุ, สภาพจุดเกิดเหตุ'],
];

export function makeEmptyInitialAssessment() {
  return {
    nonTrauma: {
      cc: '',
      pi: '',
      ph: '',
      pe: { vs: '', ga: '', heent: '', heart: '', lung: '', abdomen: '', extremities: '', neuro: '' },
    },
    trauma: {
      primary: { x: '', a: '', b: '', c: '', d: '', e: '' },
      secondary: { allergy: '', medications: '', pastHistory: '', lastMeal: '', event: '' },
    },
  };
}

export function normalizeInitialAssessment(raw, caseFallback = {}) {
  const empty = makeEmptyInitialAssessment();
  const nt = raw?.nonTrauma || {};
  const pe = nt?.pe || {};
  const tr = raw?.trauma || {};
  const pr = tr?.primary || {};
  const sc = tr?.secondary || {};

  const fallbackAllergy = Array.isArray(caseFallback.allergies)
    ? caseFallback.allergies.join(', ')
    : String(caseFallback.allergies || '');

  return {
    nonTrauma: {
      cc: String(nt.cc || ''),
      pi: String(nt.pi || ''),
      ph: String(nt.ph || ''),
      pe: {
        vs: String(pe.vs || ''),
        ga: String(pe.ga || ''),
        heent: String(pe.heent || ''),
        heart: String(pe.heart || ''),
        lung: String(pe.lung || ''),
        abdomen: String(pe.abdomen || ''),
        extremities: String(pe.extremities || ''),
        neuro: String(pe.neuro || ''),
      },
    },
    trauma: {
      primary: {
        x: String(pr.x || ''),
        a: String(pr.a || ''),
        b: String(pr.b || ''),
        c: String(pr.c || ''),
        d: String(pr.d || ''),
        e: String(pr.e || ''),
      },
      secondary: {
        allergy: String(sc.allergy || fallbackAllergy),
        medications: String(sc.medications || caseFallback.homeMeds || ''),
        pastHistory: String(sc.pastHistory || caseFallback.underlyingDisease || ''),
        lastMeal: String(sc.lastMeal || ''),
        event: String(sc.event || ''),
      },
    },
  };
}

export function isCaseAdmitted(caseItem) {
  if (!caseItem) return false;
  // Backward compatibility: legacy cases without `admitted` field are already admitted ward cases
  return caseItem.admitted !== false;
}

export function hasInitialAssessmentContent(caseItem) {
  if (!caseItem?.initialAssessment) return false;
  const ia = normalizeInitialAssessment(caseItem.initialAssessment, caseItem);
  if (caseItem.caseType === 'trauma') {
    return Object.values(ia.trauma.primary).some((v) => v.trim()) || Object.values(ia.trauma.secondary).some((v) => v.trim());
  }
  return Boolean(ia.nonTrauma.cc.trim() || ia.nonTrauma.pi.trim() || ia.nonTrauma.ph.trim() || Object.values(ia.nonTrauma.pe).some((v) => v.trim()));
}

export const SOAP_FIELDS = [
  ['s', 'S (Subjective)', 'อาการสำคัญ / อาการเปลี่ยนแปลง'],
  ['o', 'O (Objective)', 'V/S, PE, Lab เด่น'],
  ['a', 'A (Assessment)', 'การประเมินภาวะปัจจุบัน'],
  ['p', 'P (Plan)', 'แผนการรักษาและติดตาม'],
];

export function makeEmptyCaseForm(todayDate) {
  return {
    caseType: 'non-trauma',
    admitted: false,
    code: '',
    ward: 'ER',
    bed: '',
    ageSex: '',
    priority: 'watch',
    dx: '',
    underlyingDisease: '',
    homeMeds: '',
    allergiesText: '',
    weightKg: '',
    creatinine: '',
    baselineCr: '',
    crDate: todayDate,
    assessment: makeEmptyInitialAssessment(),
    s: '',
    o: '',
    a: '',
    p: '',
    contingency: '',
  };
}

export function caseToForm(editingCase, todayDate, normalizeAllergies) {
  if (!editingCase) return makeEmptyCaseForm(todayDate);
  return {
    caseType: editingCase.caseType === 'trauma' ? 'trauma' : 'non-trauma',
    admitted: isCaseAdmitted(editingCase),
    code: editingCase.code || '',
    ward: editingCase.ward || '',
    bed: editingCase.bed || '',
    ageSex: editingCase.ageSex || '',
    priority: editingCase.priority || 'watch',
    dx: editingCase.dx || '',
    underlyingDisease: editingCase.underlyingDisease || '',
    homeMeds: editingCase.homeMeds || '',
    allergiesText: normalizeAllergies(editingCase.allergies).join(', '),
    weightKg: editingCase.weightKg || '',
    creatinine: editingCase.creatinine || '',
    baselineCr: editingCase.baselineCr || '',
    crDate: editingCase.crDate || todayDate,
    assessment: normalizeInitialAssessment(editingCase.initialAssessment, editingCase),
    s: editingCase.soap?.s || '',
    o: editingCase.soap?.o || '',
    a: editingCase.soap?.a || '',
    p: editingCase.soap?.p || '',
    contingency: editingCase.contingency || '',
  };
}

export function formToCase(form, editingCase, todayDate, normalizeAllergies) {
  const isTrauma = form.caseType === 'trauma';
  const syncedAllergies = isTrauma ? form.assessment.trauma.secondary.allergy : form.allergiesText;
  const syncedMeds = isTrauma ? form.assessment.trauma.secondary.medications : form.homeMeds;
  const syncedUd = isTrauma ? form.assessment.trauma.secondary.pastHistory : form.underlyingDisease;
  return {
    ...editingCase,
    id: editingCase?.id || `case-${Date.now()}`,
    caseType: form.caseType,
    admitted: Boolean(form.admitted),
    code: form.code.trim(),
    ward: form.ward.trim() || 'ER',
    bed: form.bed.trim() || '-',
    ageSex: form.ageSex.trim() || '-',
    priority: form.priority,
    dx: form.dx.trim(),
    underlyingDisease: (syncedUd || '').trim(),
    homeMeds: (syncedMeds || '').trim(),
    allergies: normalizeAllergies(syncedAllergies),
    weightKg: form.weightKg.trim(),
    creatinine: form.creatinine.trim(),
    baselineCr: form.baselineCr.trim(),
    crDate: form.creatinine.trim() ? form.crDate : '',
    initialAssessment: form.assessment,
    soapDate: editingCase?.soapDate || todayDate,
    soap: form.admitted ? { s: form.s.trim(), o: form.o.trim(), a: form.a.trim(), p: form.p.trim() } : { s: '', o: '', a: '', p: '' },
    soapHistory: editingCase?.soapHistory || [],
    tasks: editingCase?.tasks || [],
    contingency: form.contingency.trim(),
    updatedAt: new Date().toISOString(),
  };
}
