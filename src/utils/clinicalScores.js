// Evidence-based Clinical Diagnostic & Risk Scores (Educational / Decision Support Only)

export const CHECKLIST_SCORES = [
  {
    id: 'wells-pe',
    name: "Wells' Criteria for PE",
    shortName: "Wells' PE",
    category: 'Pulmonary / VTE',
    description: 'ประเมินโอกาสเกิด Pulmonary Embolism เพื่อวางแผนส่ง D-dimer หรือ CTPA',
    criteria: [
      { id: 'dvt_signs', label: 'Clinical signs & symptoms of DVT (ขาบวมข้างเดียว กดเจ็บบริเวณ deep vein)', points: 3 },
      { id: 'pe_likely', label: 'PE เป็นการวินิจฉัยที่เป็นไปได้มากที่สุด หรือเท่ากับโรคอื่น (PE #1 diagnosis or equally likely)', points: 3 },
      { id: 'hr_100', label: 'Heart rate > 100 /min', points: 1.5 },
      { id: 'immob_surg', label: 'Immobilization >= 3 วัน หรือผ่าตัดภายใน 4 สัปดาห์ที่ผ่านมา', points: 1.5 },
      { id: 'prev_vte', label: 'เคยมีประวัติ DVT หรือ PE มาก่อน', points: 1.5 },
      { id: 'hemoptysis', label: 'ไอเป็นเลือด (Hemoptysis)', points: 1 },
      { id: 'malignancy', label: 'Malignancy (กำลังรักษา หรือรักษาภายใน 6 เดือน หรือ palliative)', points: 1 },
    ],
    interpret: (score) => {
      const twoTier = score > 4 ? 'PE Likely (>4)' : 'PE Unlikely (<=4)';
      if (score > 6) {
        return {
          level: 'high',
          badge: 'High Probability (>6)',
          summary: `${twoTier} • ความเสี่ยงสูง (~40%+)`,
          action: 'พิจารณาทำ CTPA ทันที (ไม่ต้องรอ D-dimer) และประเมินการเริ่ม Anticoagulation หากไม่มีข้อห้าม — ปรึกษาแพทย์ผู้ควบคุม',
        };
      }
      if (score >= 2) {
        return {
          level: 'moderate',
          badge: 'Moderate Probability (2–6)',
          summary: `${twoTier} • ความเสี่ยงปานกลาง (~16–20%)`,
          action:
            score > 4
              ? 'คะแนน >4 (PE Likely): พิจารณาส่ง CTPA โดยตรงตามแนวทาง 2-tier'
              : 'คะแนน <=4 (PE Unlikely): พิจารณาส่ง High-sensitivity D-dimer หากปกติช่วย rule out PE ได้',
        };
      }
      return {
        level: 'low',
        badge: 'Low Probability (<2)',
        summary: `${twoTier} • ความเสี่ยงต่ำ (~1–4%)`,
        action: 'พิจารณาประเมิน PERC rule หรือส่ง D-dimer เพื่อช่วย rule out PE',
      };
    },
  },
  {
    id: 'wells-dvt',
    name: "Wells' Criteria for DVT",
    shortName: "Wells' DVT",
    category: 'Vascular / VTE',
    description: 'ประเมินโอกาสเกิด Deep Vein Thrombosis บริเวณขา',
    criteria: [
      { id: 'cancer', label: 'Active cancer (รักษาภายใน 6 เดือน หรือ palliative)', points: 1 },
      { id: 'paralysis', label: 'Paralysis, paresis หรือเพิ่งเข้าเฝือกขา', points: 1 },
      { id: 'bedridden', label: 'นอนติดเตียง > 3 วัน หรือผ่าตัดใหญ่ภายใน 12 สัปดาห์', points: 1 },
      { id: 'tenderness', label: 'กดเจ็บบริเวณแนว Deep venous system', points: 1 },
      { id: 'entire_leg', label: 'ขาบวมทั้งข้าง (Entire leg swollen)', points: 1 },
      { id: 'calf_diff', label: 'รอบน่องบวมมากกว่าอีกข้าง > 3 cm (วัดต่ำกว่า tibial tuberosity 10 cm)', points: 1 },
      { id: 'pitting', label: 'Pitting edema เด่นเฉพาะขาข้างที่มีอาการ', points: 1 },
      { id: 'collateral', label: 'พบ Collateral superficial veins (ไม่ใช่เส้นเลือดขอดเดิม)', points: 1 },
      { id: 'prev_dvt', label: 'เคยมีประวัติ DVT มาก่อน', points: 1 },
      { id: 'alt_dx', label: 'มีการวินิจฉัยอื่นที่เป็นไปได้เท่ากับหรือมากกว่า DVT', points: -2 },
    ],
    interpret: (score) => {
      if (score >= 2) {
        return {
          level: 'high',
          badge: 'DVT Likely (>=2)',
          summary: 'ความเสี่ยงสูง / DVT Likely',
          action: 'พิจารณาส่ง Venous Compression Ultrasound (CUS) ของขาข้างที่มีอาการ',
        };
      }
      return {
        level: 'low',
        badge: 'DVT Unlikely (<2)',
        summary: 'ความเสี่ยงต่ำ / DVT Unlikely',
        action: 'พิจารณาส่ง D-dimer หากผลลบช่วย rule out DVT ได้; หากบวกให้ส่ง Ultrasound',
      };
    },
  },
  {
    id: 'curb-65',
    name: 'CURB-65 Score for CAP',
    shortName: 'CURB-65',
    category: 'Infectious / Pulmonary',
    description: 'ประเมินความรุนแรงของ Community-Acquired Pneumonia เพื่อตัดสินใจ OPD / Ward / ICU',
    criteria: [
      { id: 'confusion', label: 'Confusion (สับสนเฉียบพลัน หรือ AMT <= 8)', points: 1 },
      { id: 'urea', label: 'BUN > 19 mg/dL (Urea > 7 mmol/L)', points: 1 },
      { id: 'rr', label: 'Respiratory Rate >= 30 /min', points: 1 },
      { id: 'bp', label: 'Blood Pressure: SBP < 90 หรือ DBP <= 60 mmHg', points: 1 },
      { id: 'age65', label: 'Age >= 65 ปี', points: 1 },
    ],
    interpret: (score) => {
      if (score >= 3) {
        return {
          level: 'high',
          badge: `Severe CAP (${score}/5)`,
          summary: 'อัตราตายสูง (~15–40%)',
          action: 'Admit หอผู้ป่วยและประเมินข้อบ่งชี้ ICU (ร่วมกับ IDSA/ATS criteria) + Empiric IV ATB',
        };
      }
      if (score === 2) {
        return {
          level: 'moderate',
          badge: 'Moderate CAP (2/5)',
          summary: 'ความเสี่ยงปานกลาง (~9%)',
          action: 'พิจารณา Admit หอผู้ป่วยทั่วไป หรือสังเกตอาการใกล้ชิด',
        };
      }
      return {
        level: 'low',
        badge: `Low Risk (${score}/5)`,
        summary: 'ความเสี่ยงต่ำ (<3%)',
        action: 'พิจารณารักษาแบบผู้ป่วยนอก (OPD) หากไม่มีภาวะ Hypoxia, ปัญหาการกินยา หรือโรคร่วมรุนแรง',
      };
    },
  },
  {
    id: 'cha2ds2-vasc',
    name: 'CHA2DS2-VASc Score (AF)',
    shortName: 'CHA2DS2-VASc',
    category: 'Cardiology',
    description: 'ประเมินความเสี่ยง Stroke ใน Non-valvular Atrial Fibrillation เพื่อพิจารณา Anticoagulation',
    criteria: [
      { id: 'chf', label: 'Congestive Heart Failure / LV dysfunction', points: 1 },
      { id: 'htn', label: 'Hypertension', points: 1 },
      { id: 'age75', label: 'Age >= 75 ปี', points: 2 },
      { id: 'dm', label: 'Diabetes Mellitus', points: 1 },
      { id: 'stroke', label: 'ประวัติ Stroke / TIA / Thromboembolism', points: 2 },
      { id: 'vasc', label: 'Vascular disease (MI เดิม, PAD, Aortic plaque)', points: 1 },
      { id: 'age65', label: 'Age 65–74 ปี (ไม่นับซ้ำกับ >=75)', points: 1 },
      { id: 'sex_f', label: 'Sex category: Female (ความเสี่ยงเสริม)', points: 1 },
    ],
    interpret: (score) => {
      if (score >= 2) {
        return {
          level: 'high',
          badge: `High Risk (${score} pts)`,
          summary: 'ความเสี่ยง Stroke สูง (ชาย >=2, หญิง >=3)',
          action: 'พิจารณาเริ่ม Oral Anticoagulant (NOAC/Warfarin) ร่วมกับประเมิน Bleeding risk (HAS-BLED) กับแพทย์ผู้ควบคุม',
        };
      }
      if (score === 1) {
        return {
          level: 'moderate',
          badge: 'Borderline (1 pt)',
          summary: 'ความเสี่ยงต่ำ-ปานกลาง (หาก 1 คะแนนจากเพศหญิงอย่างเดียวถือว่าความเสี่ยงต่ำ)',
          action: 'พิจารณาเป็นรายกรณีตามแนวทาง Cardiology ของโรงพยาบาล',
        };
      }
      return {
        level: 'low',
        badge: 'Low Risk (0 pts)',
        summary: 'ความเสี่ยง Stroke ต่ำมาก',
        action: 'โดยทั่วไปยังไม่จำเป็นต้องเริ่ม Anticoagulant — ยืนยันกับแพทย์ผู้ควบคุม',
      };
    },
  },
];

export function calculateAnionGapAndCorrectedNa({ na, cl, hco3, glucose, albumin }) {
  const n = Number(na);
  const c = Number(cl);
  const h = Number(hco3);
  const g = Number(glucose);
  const alb = albumin === '' || albumin === undefined ? 4.0 : Number(albumin);

  const hasElectrolytes = Number.isFinite(n) && Number.isFinite(c) && Number.isFinite(h) && n > 0 && c > 0 && h > 0;
  const anionGap = hasElectrolytes ? Number((n - (c + h)).toFixed(1)) : null;
  const correctedAg =
    anionGap !== null && Number.isFinite(alb)
      ? Number((anionGap + 2.5 * (4.0 - alb)).toFixed(1))
      : null;

  const hasGlucose = Number.isFinite(n) && n > 0 && Number.isFinite(g) && g > 0;
  const correctedNa16 = hasGlucose ? Number((n + 0.016 * Math.max(0, g - 100)).toFixed(1)) : null;
  const correctedNa24 = hasGlucose && g > 400 ? Number((n + 0.024 * (g - 100)).toFixed(1)) : null;

  return { anionGap, correctedAg, correctedNa16, correctedNa24 };
}

export function calculateCockcroftGault({ age, weightKg, heightCm, creatinine, sex }) {
  const a = Number(age);
  const wt = Number(weightKg);
  const ht = Number(heightCm);
  const scr = Number(creatinine);
  const isFemale = sex === 'F';

  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(wt) || wt <= 0 || !Number.isFinite(scr) || scr <= 0) {
    return { crclActual: null, crclIbw: null, crclAdj: null, ibw: null, adjBw: null };
  }

  const calc = (w) => {
    const base = ((140 - a) * w) / (72 * scr);
    return Number((isFemale ? base * 0.85 : base).toFixed(1));
  };

  const crclActual = calc(wt);
  let ibw = null;
  let adjBw = null;
  let crclIbw = null;
  let crclAdj = null;

  if (Number.isFinite(ht) && ht >= 120) {
    const inchesOver5ft = Math.max(0, ht / 2.54 - 60);
    ibw = Number(((isFemale ? 45.5 : 50) + 2.3 * inchesOver5ft).toFixed(1));
    crclIbw = calc(ibw);
    if (wt > ibw * 1.2) {
      adjBw = Number((ibw + 0.4 * (wt - ibw)).toFixed(1));
      crclAdj = calc(adjBw);
    }
  }

  return { crclActual, crclIbw, crclAdj, ibw, adjBw };
}

