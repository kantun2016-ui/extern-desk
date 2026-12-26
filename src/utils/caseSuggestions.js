// Local-first Smart Daily Suggestion Engine analyzing case overview + multi-day SOAP trends

import { calculateCaseCrCl, evaluateCaseRenalAlert, evaluateAkiStatus, getAllSoapDays } from './clinicalUtils';

function daysSince(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

export function generateDailySuggestions(caseItem, mediaCount = 0) {
  const suggestions = [];
  const days = getAllSoapDays(caseItem);
  const dx = `${caseItem.dx || ''} ${caseItem.underlyingDisease || ''}`.toLowerCase();
  const meds = (caseItem.homeMeds || '').toLowerCase();
  const allSoapText = days.map((d) => `${d.s} ${d.o} ${d.a} ${d.p}`).join(' ').toLowerCase();
  const today = days[0];
  const existingTaskTexts = (caseItem.tasks || []).map((t) => t.text.toLowerCase()).join(' ');

  const add = (id, category, priority, text, taskText) => {
    if (existingTaskTexts.includes((taskText || text).toLowerCase().slice(0, 18))) return;
    suggestions.push({ id, category, priority, text, taskText: taskText || text });
  };

  // 1. Auto CrCl, Baseline Cr (KDIGO AKI) & Home Med Safety Checks
  const aki = evaluateAkiStatus(caseItem.creatinine, caseItem.baselineCr);
  if (aki && aki.stage >= 1) {
    const nephroHit = /metformin|nsaid|ibuprofen|naproxen|diclofenac|enalapril|losartan|valsartan|ramipril|spironolactone|gentamicin/i.test(meds);
    add(
      'aki-baseline',
      `KDIGO AKI Stage ${aki.stage}`,
      'high',
      nephroHit
        ? `${aki.badge} — พบยาเดิมที่เสี่ยงต่อไต/Metformin/ACEi-ARB ใน Home Meds พิจารณา Hold ยาและตรวจ BUN/Cr/Electrolytes`
        : aki.alert,
      `ทบทวน Hold ยาเดิมเสี่ยงต่อไต (AKI Stage ${aki.stage}) และติดตาม BUN/Cr/I/O`
    );
  }
  const crcl = calculateCaseCrCl(caseItem);
  const renalAlert = evaluateCaseRenalAlert(crcl);
  if (renalAlert && renalAlert.severity !== 'normal') {
    add(
      'renal-dose',
      'Renal / CrCl',
      'high',
      `CrCl = ${crcl} mL/min — ทบทวนขนาดยาที่ขับทางไตทุกตัวใน Medication sheet และติดตาม Urine output`,
      `ทวนขนาดยาปรับตามค่าไต (CrCl ${crcl} mL/min) และติดตาม I/O`
    );
  }
  if (Number(caseItem.creatinine) > 1.2 && !caseItem.baselineCr) {
    add(
      'missing-base-cr',
      'Baseline Cr',
      'low',
      `ค่า Cr สูง (${caseItem.creatinine}) แต่ยังไม่ได้กรอก Baseline Cr เดิม — กรอกเพิ่มเพื่อประเมิน AKI vs CKD อัตโนมัติ`,
      'สืบค้นและกรอกค่า Baseline Cr เดิมของผู้ป่วย'
    );
  }
  if (/warfarin|rivaroxaban|apixaban|dabigatran|edoxaban|clopidogrel|aspirin/i.test(meds)) {
    add(
      'anticoag-check',
      'Home Meds',
      'medium',
      'ผู้ป่วยมียาเดิมกลุ่ม Anticoagulant / Antiplatelet — ทบทวนความจำเป็นในการ Continue/Hold และเช็ก INR/Bleeding risk',
      'ทบทวนคำสั่ง Continue/Hold ยาละลายลิ่มเลือด (Home Meds) และเช็ก INR/อาการเลือดออก'
    );
  }
  const crAge = daysSince(caseItem.crDate);
  if (caseItem.creatinine && crAge !== null && crAge >= 2 && (renalAlert?.severity !== 'normal' || aki?.stage >= 1 || dx.includes('aki') || dx.includes('hf'))) {
    add(
      'repeat-cr',
      'Lab Follow-up',
      'medium',
      `ผล Cr ล่าสุดผ่านมา ${crAge} วัน (${caseItem.crDate}) — พิจารณาเจาะซ้ำ BUN/Cr/Electrolytes วันนี้`,
      'พิจารณาเจาะซ้ำ BUN, Cr, Electrolytes ติดตามแนวโน้มค่าไต'
    );
  }
  if (!caseItem.weightKg || !caseItem.creatinine) {
    add(
      'missing-crcl',
      'Safety',
      'low',
      'ยังไม่ได้กรอกน้ำหนักหรือค่า Cr — กรอกเพิ่มเพื่อให้ระบบคำนวณ CrCl และเตือนปรับยาไตอัตโนมัติ',
      'อัปเดตน้ำหนักตัว (kg) และค่า Cr ล่าสุดในข้อมูลเคส'
    );
  }

  // 2. Multi-day SOAP Trend Analysis
  const feverDays = days.filter((d) => /ไข้|fever|bt\s*3[89]|38\.|39\./i.test(`${d.s} ${d.o}`)).length;
  if (feverDays >= 2) {
    add(
      'persistent-fever',
      'SOAP Trend',
      'high',
      `พบไข้ต่อเนื่อง ${feverDays} วันจาก SOAP — ตามผลเพาะเชื้อ (H/C, Sputum/Urine C/S), ทบทวนวัน ATB และประเมินหา Source เพิ่ม`,
      'ตามผลเพาะเชื้อและทบทวนระยะเวลา/การปรับ Empiric ATB (ไข้ต่อเนื่อง)'
    );
  }

  if (days.length >= 2 && !today.o && !today.a) {
    add(
      'update-soap',
      'Ward Round',
      'medium',
      'ยังไม่ได้บันทึก Objective / Assessment ของวันนี้ — อัปเดต SOAP เพื่อเทียบแนวโน้มกับวันก่อนหน้า',
      'อัปเดต V/S, PE และ Assessment ใน SOAP วันนี้'
    );
  }

  // 3. Condition-specific clinical cues from Dx + SOAP
  if (/pneumonia|cap|asthma|copd|spo2|o2/i.test(`${dx} ${allSoapText}`)) {
    add(
      'resp-wean',
      'Clinical Plan',
      'medium',
      'ประเมินโอกาส Wean O2, ฟังเสียงปอดเทียบวันก่อน และเช็กเกณฑ์ IV-to-PO Antibiotic switch',
      'ประเมิน O2 weaning, ฟังปอดเทียบเมื่อวาน และพิจารณา IV-to-PO switch'
    );
  }

  if (/hf|adhf|furosemide|edema|overload/i.test(`${dx} ${allSoapText}`)) {
    add(
      'hf-balance',
      'Clinical Plan',
      'medium',
      'เช็ก Net I/O 24 ชม., Daily body weight เช้านี้ และตามผล K+/Mg2+/Cr หลังให้ Diuretic',
      'เช็ก Net I/O, Daily weight และตามผล Serum K+/Cr'
    );
  }

  if (/post-op|wound|แผล|appendectomy|suture|bite|cellulitis/i.test(`${dx} ${allSoapText}`)) {
    add(
      'wound-photo',
      'Wound / Media',
      'low',
      mediaCount === 0
        ? 'ตรวจแผล/ขีดขอบแดงวันนี้ และถ่ายรูปแผล (ไม่ติดชื่อ/หน้า) แนบไว้เทียบพัฒนาการแต่ละวัน'
        : 'ตรวจแผลเทียบกับภาพถ่ายเดิมในเคส ประเมิน Discharge / นัดตัดไหม',
      'ตรวจแผลและอัปเดตภาพแผลเทียบกับวันก่อนหน้า'
    );
  }

  if (caseItem.priority === 'urgent' && !caseItem.contingency) {
    add(
      'missing-contingency',
      'Sign-out Safety',
      'high',
      'เคสระดับ Urgent ยังไม่มีแผน Contingency (If-Then) — ควรระบุเกณฑ์แจ้งแพทย์เวรล่วงหน้า',
      'เขียน Contingency Plan (If-Then) สำหรับส่งเวร'
    );
  }

  return suggestions.slice(0, 5);
}
