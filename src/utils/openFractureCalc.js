// Gustilo-Anderson Open Fracture Management Calculator
// Evidence: EAST/OTA Open Fracture Guidelines, ATLS 11th Ed, Gustilo & Anderson (1984),
// Rockwood & Green's / Campbell's 14e, Y5/ORTHO BAH (-Open Fx.pdf & NLE Ortho Trauma.pdf)

export const GUSTILO_TYPES = [
  {
    id: 'type1',
    short: 'Type I',
    label: 'Type I (<1 cm, สะอาด)',
    criteria: 'แผล < 1 ซม., สะอาด, low-energy, soft tissue บาดเจ็บน้อย, กระดูกหักไม่ซับซ้อน',
    irrigation: '3 ลิตร (Sterile NSS ในห้องผ่าตัด)',
    orTiming: 'Formal I&D ใน OR ภายใน 24 ชม. (Definite fixation เช่น IM nail / ORIF ได้ถ้าแผลสะอาด)',
    consult: 'Consult Ortho เตรียม OR I&D + Splint ชั่วคราว',
  },
  {
    id: 'type2',
    short: 'Type II',
    label: 'Type II (1–10 cm, ปานกลาง)',
    criteria: 'แผล 1–10 ซม., soft tissue เสียหายปานกลาง, ไม่มี extensive periosteal stripping หรือ flap',
    irrigation: '6 ลิตร (Sterile NSS ในห้องผ่าตัด)',
    orTiming: 'Formal I&D ใน OR ภายใน 24 ชม. (พิจารณา Ex-fix ชั่วคราว หรือ Early definite ตามสภาพ soft tissue)',
    consult: 'Consult Ortho เตรียม OR I&D + Splint ชั่วคราว',
  },
  {
    id: 'type3a',
    short: 'Type IIIA',
    label: 'Type IIIA (>10 cm, คลุมกระดูกได้)',
    criteria: 'แผล > 10 ซม. หรือ High-energy/Segmental/Farmyard/GSW/ล่าช้า >6–8 ชม. แต่ยังมี soft tissue คลุมกระดูกเพียงพอหลัง debridement',
    irrigation: '9 ลิตร (Sterile NSS ในห้องผ่าตัด)',
    orTiming: 'Urgent Formal I&D ใน OR เร็วที่สุด (มักต้อง Staged External Fixation + repeat debridement)',
    consult: 'Consult Ortho STAT เตรียม Urgent OR I&D + External Fixation',
  },
  {
    id: 'type3b',
    short: 'Type IIIB',
    label: 'Type IIIB (กระดูกโผล่/ต้องทำ Flap)',
    criteria: 'Soft tissue loss รุนแรง, periosteal stripping, กระดูกโผล่ไม่สามารถปิดคลุมได้หลัง debridement (ต้องทำ Local/Free flap)',
    irrigation: '9 ลิตร (Sterile NSS ในห้องผ่าตัด)',
    orTiming: 'Urgent Formal I&D + External Fixation + NPWT/VAC วางแผน Soft tissue coverage ใน 3–7 วัน',
    consult: 'Consult Ortho + Plastic Surgery (Orthoplastic team) STAT',
  },
  {
    id: 'type3c',
    short: 'Type IIIC',
    label: 'Type IIIC (เส้นเลือดแดงขาด)',
    criteria: 'Open fracture ทุกขนาดแผลที่มี Major arterial injury ต้องซ่อมแซมเพื่อรักษาแขนขา (Limb salvage — warm ischemia < 6 ชม.!)',
    irrigation: '9 ลิตร (Sterile NSS หลังควบคุมเลือด/ซ่อมหลอดเลือด)',
    orTiming: 'EMERGENCY OR ทันที (< 6 ชม. warm ischemia): Shunt/Vascular repair + External fixation + Fasciotomy',
    consult: 'Consult Ortho + Vascular Surgery STAT + CTA (ห้ามล่าช้าถ้า hard signs ชัดเจน!)',
  },
];

export function evaluateOpenFracture({
  gustiloType = 'type1',
  soilOrBarnyard = false,
  waterExposure = false,
  betaLactamAllergy = false,
  weightKg = 60,
  ageYears = 30,
}) {
  const w = Math.max(3, Number(weightKg) || 60);
  const age = Math.max(0, Number(ageYears) || 30);
  const isPed = age < 15;
  const effectiveType = (soilOrBarnyard || waterExposure) && (gustiloType === 'type1' || gustiloType === 'type2')
    ? 'type3a'
    : gustiloType;
  const upgradedToType3 = effectiveType !== gustiloType;
  const meta = GUSTILO_TYPES.find((t) => t.id === effectiveType) || GUSTILO_TYPES[0];
  const isType3 = effectiveType.startsWith('type3');

  const abx = [];
  if (betaLactamAllergy) {
    if (isPed) {
      const clinda = Math.min(900, Math.round(w * 10));
      abx.push(`Clindamycin ${clinda} mg IV q8h (10 mg/kg/dose, max 900 mg) [แพ้ Beta-lactam] หรือ Vancomycin 15 mg/kg IV`);
    } else {
      abx.push('Clindamycin 600–900 mg IV q8h หรือ Vancomycin 15–20 mg/kg IV loading (แพ้ Penicillin/Beta-lactam รุนแรง)');
    }
  } else if (isPed) {
    const cef = Math.min(2000, Math.round(w * 30));
    abx.push(`Cefazolin ${cef} mg IV q8h (25–30 mg/kg/dose, max 2 g) — ให้เข็มแรกภายใน 1 ชม.!`);
  } else {
    const cefAdult = w >= 80 ? '2 g' : '1–2 g';
    abx.push(`Cefazolin ${cefAdult} IV q8h (เข็มแรกให้ STAT ภายใน 1 ชม. หลังบาดเจ็บ!)`);
  }

  if (isType3) {
    if (isPed) {
      const gent = Math.min(400, Math.round(w * 5));
      abx.push(`เพิ่ม Gram-negative coverage (Type III): Gentamicin ${gent} mg IV q24h (5 mg/kg/day) หรือ Ceftriaxone ${Math.min(2000, Math.round(w * 50))} mg IV q24h (ตามแนวทาง รพ.)`);
    } else {
      const gentMin = Math.round(w * 3);
      const gentMax = Math.round(w * 5);
      abx.push(`เพิ่ม Gram-negative coverage (Type III): Gentamicin ${gentMin}–${gentMax} mg IV OD (3–5 mg/kg/day; เช็ก CrCl!) หรือ Ceftriaxone 2 g IV q24h / Pip-Tazo (ตามแนวทาง รพ.)`);
    }
  }

  if (soilOrBarnyard) {
    if (betaLactamAllergy) {
      abx.push('ปนเปื้อนดิน/ฟาร์ม/อุจจาระ (คลุม Clostridium): Metronidazole 500 mg IV q8h (เด็ก 7.5 mg/kg IV q8h) หรือ Clindamycin ครอบคลุมแล้ว');
    } else {
      abx.push(isPed
        ? `ปนเปื้อนดิน/ฟาร์ม/อุจจาระ (คลุม Clostridium): Penicillin G Sodium ${Math.round(w * 50000).toLocaleString()} units IV q4–6h หรือ Metronidazole ${Math.min(500, Math.round(w * 7.5))} mg IV q8h`
        : 'ปนเปื้อนดิน/ฟาร์ม/อุจจาระ (คลุม Clostridium): เพิ่ม Penicillin G Sodium 4 MU IV q4h (หรือ Metronidazole 500 mg IV q8h)');
    }
  }

  if (waterExposure) {
    abx.push('ปนเปื้อนน้ำจืด/น้ำทะเล (คลุม Aeromonas / Vibrio): พิจารณา Ceftazidime 2 g IV q8h หรือ Ciprofloxacin 400 mg IV q12h (+ Doxycycline ในผู้ใหญ่ถ้าสัมผัสน้ำทะเล — ปรึกษา Ortho/ID)');
  }

  const duration = isType3
    ? 'ระยะเวลา ATB: 48–72 ชม. หรือไม่เกิน 24 ชม. หลังปิดแผลได้ (ตาม EAST/OTA)'
    : 'ระยะเวลา ATB: 24 ชม. หลัง Formal I&D (Type I–II)';

  const orderLines = [
    `[ORTHO-OPEN FX] Gustilo-Anderson ${meta.short}${upgradedToType3 ? ' (Auto-upgraded จากการปนเปื้อนรุนแรง)' : ''} — Door-to-Antibiotic < 1 hr`,
    ...abx.map((a) => `[ATB] ${a}`),
    `[DURATION] ${duration}`,
    `[TETANUS] Dirty wound: <3 เข็ม/ไม่ทราบ → dT 0.5 mL IM + TIG ${age < 7 ? `${Math.round(w * 4)} IU IM (4 IU/kg) + DTP` : '250 IU IM'}; >=3 เข็ม → กระตุ้น dT หาก >5 ปี`,
    `[WOUND] ถ่ายภาพแผล 1 ครั้งก่อนปิด, ล้างสิ่งสกปรกชิ้นใหญ่ด้วย Sterile NSS, ปิดด้วย Sterile saline-soaked gauze (ห้ามดันกระดูกกลับเข้าแผลที่ ER), Splint + เช็ก 5 Ps/Pulse ก่อน-หลัง`,
    `[OR PLAN] ${meta.orTiming} | ปริมาณน้ำล้างใน OR: ${meta.irrigation}`,
    `[CONSULT] ${meta.consult}`,
  ];

  return { meta, effectiveType, upgradedToType3, isType3, abx, duration, orderLines };
}
