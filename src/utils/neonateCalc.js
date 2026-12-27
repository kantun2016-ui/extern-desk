export const TFI_PRESETS = {
  term: [
    { dol: 'DOL 1', tfi: 60, range: '60–80' },
    { dol: 'DOL 2', tfi: 80, range: '80–100' },
    { dol: 'DOL 3', tfi: 100, range: '100–120' },
    { dol: 'DOL 4', tfi: 120, range: '120–140' },
    { dol: 'DOL 5+', tfi: 150, range: '140–160' },
  ],
  preterm: [
    { dol: 'DOL 1', tfi: 80, range: '80–100' },
    { dol: 'DOL 2', tfi: 100, range: '100–120' },
    { dol: 'DOL 3', tfi: 120, range: '120–140' },
    { dol: 'DOL 4+', tfi: 150, range: '140–160' },
  ],
};

export const MILK_CALORIES = [
  { id: '20', label: '20 kcal/oz (นมแม่ / Formula มาตรฐาน)', kcalPerMl: 20 / 30 },
  { id: '22', label: '22 kcal/oz (BM + HMF / Preterm 22)', kcalPerMl: 22 / 30 },
  { id: '24', label: '24 kcal/oz (Preterm / HMF 24)', kcalPerMl: 24 / 30 },
  { id: '27', label: '27 kcal/oz (High-caloric 27)', kcalPerMl: 27 / 30 },
  { id: '30', label: '30 kcal/oz (High-caloric 30)', kcalPerMl: 30 / 30 },
];

export const FEED_SCHEDULES = [
  { feeds: 8, label: 'q3h (8 มื้อ/วัน)' },
  { feeds: 12, label: 'q2h (12 มื้อ/วัน)' },
  { feeds: 6, label: 'q4h (6 มื้อ/วัน)' },
];

export const NEONATE_PROTOCOL_IDS = [
  'ped-neonatal-hypoglycemia',
  'ped-nrp-2025',
  'ped-neonatal-jaundice',
  'ped-neonatal-sepsis',
  'ped-neonatal-rd',
  'ped-cchd-emergency',
];

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

export function calcNeonateMilkAndFluid({ weightKg, tfiMlKgDay, feedsPerDay, milkCalId, actualMilkPerFeed }) {
  const bw = Number(weightKg);
  const tfi = Number(tfiMlKgDay);
  const feeds = Number(feedsPerDay) || 8;
  const calObj = MILK_CALORIES.find((c) => c.id === String(milkCalId)) || MILK_CALORIES[0];
  if (!bw || bw <= 0 || !tfi || tfi <= 0) return null;

  const totalFluidDay = bw * tfi;
  const fullMilkPerFeed = totalFluidDay / feeds;
  const hasPartial = actualMilkPerFeed !== '' && actualMilkPerFeed !== null && actualMilkPerFeed !== undefined && !Number.isNaN(Number(actualMilkPerFeed));
  const usedMilkPerFeed = hasPartial ? Math.max(0, Number(actualMilkPerFeed)) : fullMilkPerFeed;
  const actualMilkDay = usedMilkPerFeed * feeds;
  const actualMilkKgDay = actualMilkDay / bw;
  const remainingIvDay = Math.max(0, totalFluidDay - actualMilkDay);
  const remainingIvKgDay = remainingIvDay / bw;
  const remainingIvRateHr = remainingIvDay / 24;
  const enteralKcalKgDay = (actualMilkDay * calObj.kcalPerMl) / bw;

  return {
    bw,
    tfi,
    feeds,
    calLabel: calObj.label,
    kcalPerMl: calObj.kcalPerMl,
    totalFluidDay: round1(totalFluidDay),
    fullMilkPerFeed: round1(fullMilkPerFeed),
    usedMilkPerFeed: round1(usedMilkPerFeed),
    actualMilkDay: round1(actualMilkDay),
    actualMilkKgDay: round1(actualMilkKgDay),
    remainingIvDay: round1(remainingIvDay),
    remainingIvKgDay: round1(remainingIvKgDay),
    remainingIvRateHr: round2(remainingIvRateHr),
    enteralKcalKgDay: round1(enteralKcalKgDay),
    d10MinibolusMl: round1(bw * 2),
  };
}

export function calcNeonateGir({ weightKg, dextrosePct, ivRateMlHr, targetGir, bagVolMl = 100 }) {
  const bw = Number(weightKg);
  const dPct = Number(dextrosePct);
  const rate = Number(ivRateMlHr);
  const tGir = Number(targetGir);
  if (!bw || bw <= 0) return null;

  const hasCurrent = dPct > 0 && rate > 0;
  const gir = hasCurrent ? (dPct * rate) / (6 * bw) : 0;
  const ivMlKgDay = hasCurrent ? (rate * 24) / bw : 0;
  const ivKcalKgDay = hasCurrent ? (ivMlKgDay * (dPct / 100) * 3.4) : 0;

  let girBadge = { label: 'กรอก %D และ Rate', cls: 'bg-slate-100 text-slate-600' };
  if (hasCurrent) {
    if (gir < 4) girBadge = { label: 'GIR ต่ำ (<4 mg/kg/min)', cls: 'bg-amber-100 text-amber-900' };
    else if (gir <= 8) girBadge = { label: 'GIR มาตรฐาน (4–8 mg/kg/min)', cls: 'bg-emerald-100 text-emerald-900' };
    else if (gir <= 12) girBadge = { label: 'GIR สูง (8–12) — ตรวจ %D & เส้น IV', cls: 'bg-amber-100 text-amber-900' };
    else girBadge = { label: 'GIR สูงมาก (>12) — ประเมิน Central line / Endocrine', cls: 'bg-red-100 text-red-900' };
  }

  const reqDextrosePct = tGir > 0 && rate > 0 ? round1((tGir * 6 * bw) / rate) : null;
  const reqRateMlHr = tGir > 0 && dPct > 0 ? round2((tGir * 6 * bw) / dPct) : null;
  const mixTargetPct = reqDextrosePct && reqDextrosePct > 5 ? reqDextrosePct : dPct;

  let mixRecipe = null;
  if (mixTargetPct > 10 && mixTargetPct <= 25) {
    const v50 = round1((bagVolMl * (mixTargetPct - 10)) / 40);
    const v10 = round1(bagVolMl - v50);
    mixRecipe = `ผสม ${mixTargetPct}% DW รวม ${bagVolMl} mL = 50% DW ${v50} mL + 10% DW ${v10} mL`;
  } else if (mixTargetPct > 5 && mixTargetPct < 10) {
    const v10 = round1((bagVolMl * (mixTargetPct - 5)) / 5);
    const v5 = round1(bagVolMl - v10);
    mixRecipe = `ผสม ${mixTargetPct}% DW รวม ${bagVolMl} mL = 10% DW ${v10} mL + 5% DW ${v5} mL`;
  }

  return {
    gir: round2(gir),
    ivMlKgDay: round1(ivMlKgDay),
    ivKcalKgDay: round1(ivKcalKgDay),
    girBadge,
    peripheralWarning: dPct > 12.5 || (reqDextrosePct !== null && reqDextrosePct > 12.5),
    reqDextrosePct,
    reqRateMlHr,
    mixRecipe,
  };
}

export function buildNeonateOrderLines({ milk, gir, dextrosePct, ivRateMlHr }) {
  const lines = [];
  if (milk) {
    const interval = milk.feeds === 12 ? 'q2h' : milk.feeds === 6 ? 'q4h' : 'q3h';
    if (milk.usedMilkPerFeed > 0) {
      lines.push(`[NEONATE•CONTINUE•FLUIDS_DIET] Feed ${milk.calLabel.split(' ')[0]} kcal/oz: ${milk.usedMilkPerFeed} mL x ${milk.feeds} feeds (${interval}) = ${milk.actualMilkDay} mL/day (${milk.actualMilkKgDay} mL/kg/day, ~${milk.enteralKcalKgDay} kcal/kg/day) [BW ${milk.bw} kg, Target TFI ${milk.tfi} mL/kg/day]`);
    } else {
      lines.push(`[NEONATE•CONTINUE•FLUIDS_DIET] NPO (BW ${milk.bw} kg, Target TFI ${milk.tfi} mL/kg/day = ${milk.totalFluidDay} mL/day)`);
    }
  }
  if (gir && Number(ivRateMlHr) > 0 && Number(dextrosePct) > 0) {
    lines.push(`[NEONATE•CONTINUE•FLUIDS_DIET] ${dextrosePct}% DW IV rate ${ivRateMlHr} mL/hr (${gir.ivMlKgDay} mL/kg/day, GIR ${gir.gir} mg/kg/min, ~${gir.ivKcalKgDay} kcal/kg/day)${Number(dextrosePct) > 12.5 ? ' — *ต้องให้ทาง Central line/UVC (>12.5% DW)*' : ''}`);
  }
  return lines;
}
