// Bedside Rabies PEP & Tetanus Prophylaxis Decision Helper
// Based on MDCU Y5 ER (-Rabies ant tetanus 2026.pdf), WHO Rabies PEP & Thai QSMI/DDC CPG

function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(baseDate, months) {
  const d = new Date(baseDate);
  d.setMonth(d.getMonth() + months);
  return d;
}

function fmtThaiShort(date) {
  return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
}

export function evaluateRabiesPlan({ whoCat, rabiesImmunity, weightKg, route = 'trc_id', today = new Date() }) {
  if (whoCat === 'cat1') {
    return {
      needVaccine: false,
      needRig: false,
      summary: 'WHO Cat I (เลียผิวปกติไม่มีแผล): ล้างน้ำสบู่ >=15 นาที — ไม่ต้องฉีดวัคซีนและไม่ต้องฉีด RIG',
      appointments: [],
      rigText: 'ไม่ต้องฉีด RIG',
      orderLines: ['Wound care: ล้างด้วยน้ำสะอาดและสบู่นาน >=15 นาที (WHO Cat I — ไม่ต้องฉีด Rabies vaccine/RIG)'],
    };
  }

  const wt = Number(weightKg);
  const validWt = Number.isFinite(wt) && wt > 0;
  const erigDose = validWt ? Math.round(wt * 40) : null;
  const hrigDose = validWt ? Math.round(wt * 20) : null;
  const isImmunocomp = rabiesImmunity === 'immunocompromised';
  const isUnvaccinated = rabiesImmunity === 'none_or_incomplete' || isImmunocomp;

  const needRig = (whoCat === 'cat3' && isUnvaccinated) || (whoCat === 'cat2' && isImmunocomp);
  const rigText = needRig
    ? validWt
      ? `ต้องฉีด RIG ทันทีวันแรก (<= Day 7): ERIG 40 IU/kg = ${erigDose} IU หรือ HRIG 20 IU/kg = ${hrigDose} IU (ฉีดแทรกรอบแผลให้มากที่สุด; ถ้าไม่พอเจือจาง NSS 2–3 เท่า)`
      : 'ต้องฉีด RIG ทันทีวันแรก (<= Day 7): ERIG 40 IU/kg หรือ HRIG 20 IU/kg (กรอกน้ำหนักเพื่อคำนวณ IU สูงสุด)'
    : 'ไม่ต้องฉีด RIG';

  if (rabiesImmunity === 'complete_lte6m') {
    const d0 = fmtThaiShort(today);
    return {
      needVaccine: true,
      needRig: false,
      summary: 'เคยฉีดครบ >=3 เข็ม และเข็มสุดท้าย <= 6 เดือน -> Booster 1 Visit (Day 0), ไม่ต้องฉีด RIG',
      appointments: [{ label: 'Day 0 (วันนี้)', date: d0, note: 'Booster 1 เข็ม IM หรือ 1 จุด ID' }],
      rigText,
      orderLines: [`Rabies Booster (เข็มสุดท้าย <=6 เดือน): 1 Visit — Day 0 (${d0}) ฉีด IM 1 เข็ม หรือ ID 1 จุด (ไม่ต้องฉีด RIG)`],
    };
  }

  if (rabiesImmunity === 'complete_gt6m') {
    const d0 = fmtThaiShort(today);
    const d3 = fmtThaiShort(addDays(today, 3));
    return {
      needVaccine: true,
      needRig: false,
      summary: 'เคยฉีดครบ >=3 เข็ม และเข็มสุดท้าย > 6 เดือน -> Booster 2 Visits (Day 0, 3) หรือ ID 4 จุดวันเดียว, ไม่ต้องฉีด RIG',
      appointments: [
        { label: 'Day 0 (วันนี้)', date: d0, note: 'Booster เข็มที่ 1 (IM 1 เข็ม / ID 1 จุด)' },
        { label: 'Day 3', date: d3, note: 'Booster เข็มที่ 2 (IM 1 เข็ม / ID 1 จุด)' },
      ],
      rigText,
      orderLines: [`Rabies Booster (เข็มสุดท้าย >6 เดือน): นัด 2 Visits — Day 0 (${d0}) และ Day 3 (${d3}) [IM 1 เข็ม หรือ ID 1 จุด] (ไม่ต้องฉีด RIG)`],
    };
  }

  // Full PEP Course (never / <3 doses / unknown / immunocompromised)
  const dayList = route === 'essen_im' ? [0, 3, 7, 14, 28] : [0, 3, 7, 28];
  const routeLabel = route === 'essen_im' ? 'ESSEN IM (1-1-1-1-1, 5 Visits)' : 'TRC-ID (2-2-2-0-2, 4 Visits ฉีด 2 จุด/ครั้ง)';
  const appointments = dayList.map((d, idx) => ({
    label: `เข็มที่ ${idx + 1} (Day ${d})`,
    date: fmtThaiShort(addDays(today, d)),
    note: route === 'essen_im' ? '1 เข็ม IM (ต้นแขน/หน้าขาเด็กเล็ก)' : '2 จุด ID (ต้นแขน 2 ข้าง)',
  }));
  const dateSummary = appointments.map((a) => `D${dayList[appointments.indexOf(a)]}: ${a.date}`).join(', ');
  const orderLines = [`Rabies Vaccine ครบคอร์ส (${routeLabel}): นัดฉีด ${dateSummary}`];
  if (needRig) orderLines.push(rigText);

  return {
    needVaccine: true,
    needRig,
    summary: isImmunocomp
      ? `ภูมิคุ้มกันบกพร่อง (${whoCat.toUpperCase()}): ให้วัคซีนครบคอร์ส (${routeLabel}) + RIG เสมอ!`
      : `ไม่เคยฉีด / <3 เข็ม (${whoCat.toUpperCase()}): ฉีดวัคซีนครบคอร์ส (${routeLabel})${needRig ? ' + RIG วันแรก!' : ''}`,
    appointments,
    rigText,
    orderLines,
  };
}

export function evaluateTetanusPlan({ woundType, tetanusImmunity, isImmunocomp = false, ageYears, weightKg, today = new Date() }) {
  const age = Number(ageYears);
  const wt = Number(weightKg);
  const isChildUnder7 = Number.isFinite(age) && age > 0 && age < 7;
  const vaccineName = isChildUnder7 ? 'DTP / DTaP / DT (เด็ก <7 ปี)' : 'dT (หรือ Tdap) 0.5 mL IM';
  const isDirty = woundType === 'dirty';

  const tigDoseText = isChildUnder7
    ? Number.isFinite(wt) && wt > 0
      ? `TIG 4 IU/kg IM = ${Math.round(wt * 4)} IU (เด็ก <7 ปี, ฉีดคนละข้างกับวัคซีน ไม่ต้อง skin test)`
      : 'TIG 4 IU/kg IM (เด็ก <7 ปี, ฉีดคนละข้างกับวัคซีน ไม่ต้อง skin test)'
    : 'TIG 250 IU IM (อายุ >=7 ปี, ฉีดคนละข้างกับวัคซีน ไม่ต้อง skin test)';

  if (tetanusImmunity === 'lt3_or_unknown') {
    const needTig = isDirty || isImmunocomp;
    const d0 = fmtThaiShort(today);
    const m1 = fmtThaiShort(addMonths(today, 1));
    const m6 = fmtThaiShort(addMonths(today, 6));
    const appointments = [
      { label: 'เข็มที่ 1 (Day 0)', date: d0, note: `${vaccineName} ทันทีวันนี้` },
      { label: 'เข็มที่ 2 (1–2 เดือน)', date: m1, note: 'ห่างจากเข็มแรก >=1 เดือน' },
      { label: 'เข็มที่ 3 (6–12 เดือน)', date: m6, note: 'ห่างจากเข็มที่ 2 อย่างน้อย 6 เดือน' },
    ];
    const orderLines = [`${vaccineName} ครบคอร์ส 3 เข็ม (ประวัติ <3 เข็ม/ไม่ทราบ): นัด Day 0 (${d0}), 1 เดือน (${m1}), 6 เดือน (${m6})`];
    if (needTig) orderLines.push(`ให้ ${tigDoseText}`);

    return {
      needVaccine: true,
      needTig,
      summary: needTig
        ? `เคยฉีด <3 เข็ม/ไม่ทราบ + แผลสกปรก/สัตว์กัด -> ฉีด ${vaccineName} ครบ 3 เข็ม (0, 1–2, 6–12 เดือน) + TIG ทันที!`
        : `เคยฉีด <3 เข็ม/ไม่ทราบ + แผลสะอาด -> ฉีด ${vaccineName} ครบ 3 เข็ม (0, 1–2, 6–12 เดือน), ไม่ต้องฉีด TIG`,
      appointments,
      tigText: needTig ? `ต้องฉีด ${tigDoseText}` : 'ไม่ต้องฉีด TIG',
      orderLines,
    };
  }

  // >= 3 doses previously
  const needBooster = (isDirty && (tetanusImmunity === 'complete_5_10y' || tetanusImmunity === 'complete_gt10y'))
    || (!isDirty && tetanusImmunity === 'complete_gt10y');
  const needTig = isDirty && isImmunocomp;
  const d0 = fmtThaiShort(today);

  const appointments = needBooster
    ? [{ label: 'Booster (Day 0)', date: d0, note: `${vaccineName} 1 เข็ม (ไม่ต้องนัดเข็มถัดไป)` }]
    : [];
  const orderLines = [];
  if (needBooster) orderLines.push(`Tetanus Booster: ${vaccineName} 1 เข็ม วันนี้ (${d0})`);
  if (needTig) orderLines.push(`ผู้ป่วยภูมิคุ้มกันบกพร่อง + แผลเสี่ยงบาดทะยัก: พิจารณาให้ ${tigDoseText}`);
  if (orderLines.length === 0) orderLines.push('Tetanus: ภูมิคุ้มกันยังเพียงพอ (ไม่ต้องฉีด dT และไม่ต้องฉีด TIG)');

  return {
    needVaccine: needBooster,
    needTig,
    summary: needBooster
      ? `เคยฉีดครบ >=3 เข็ม (${isDirty ? 'แผลสกปรก >5 ปี' : 'แผลสะอาด >10 ปี'}) -> ฉีด Booster ${vaccineName} 1 เข็ม${needTig ? ' + พิจารณา TIG (ภูมิบกพร่อง)' : ''}`
      : `เคยฉีดครบ >=3 เข็ม และภูมิคุ้มกันยังอยู่ในเกณฑ์ (${isDirty ? '<=5 ปี' : '<=10 ปี'}) -> ไม่ต้องฉีด dT เพิ่ม${needTig ? ' (แต่ภูมิบกพร่อง พิจารณา TIG!)' : ''}`,
    appointments,
    tigText: needTig ? `พิจารณาฉีด ${tigDoseText} (ภูมิบกพร่อง)` : 'ไม่ต้องฉีด TIG',
    orderLines,
  };
}
