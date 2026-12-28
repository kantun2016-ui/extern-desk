const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

export const TPN_PRESETS = [
  { id: 'dol1', label: 'Preterm DOL 1', protein: '2.0', lipid: '1.0', gir: '5', na: '0', k: '0', ca: '1.5' },
  { id: 'std', label: 'Standard TPN', protein: '3.0', lipid: '2.0', gir: '6', na: '3', k: '2', ca: '1.5' },
  { id: 'full', label: 'Full Preterm TPN', protein: '3.5', lipid: '3.0', gir: '8', na: '3', k: '2', ca: '2.0' },
];

export function calcNeonateTpn({
  weightKg,
  tfiMlKgDay,
  enteralMilkKgDay = 0,
  enteralKcalKgDay = 0,
  proteinGKgDay = 3,
  lipidGKgDay = 2,
  targetGir = 6,
  naMeqKgDay = 3,
  kMeqKgDay = 2,
  caMeqKgDay = 1.5,
}) {
  const bw = Number(weightKg);
  const tfi = Number(tfiMlKgDay);
  const milkKg = Math.max(0, Number(enteralMilkKgDay) || 0);
  const milkKcal = Math.max(0, Number(enteralKcalKgDay) || 0);
  const prot = Math.max(0, Number(proteinGKgDay) || 0);
  const lipid = Math.max(0, Number(lipidGKgDay) || 0);
  const gir = Math.max(0, Number(targetGir) || 0);
  const na = Math.max(0, Number(naMeqKgDay) || 0);
  const k = Math.max(0, Number(kMeqKgDay) || 0);
  const ca = Math.max(0, Number(caMeqKgDay) || 0);

  if (!bw || bw <= 0 || !tfi || tfi <= 0) return null;

  const ivTotalKgDay = Math.max(0, tfi - milkKg);
  const ivTotalDay = ivTotalKgDay * bw;

  // 20% Lipid emulsion (SMOF / Intralipid): 0.2 g/mL, 2 kcal/mL (10 kcal/g)
  const lipidGramsDay = lipid * bw;
  const lipidVolDay = lipidGramsDay / 0.2;
  const lipidRateHr = lipidVolDay / 24;
  const lipidKcalKgDay = lipid * 10;

  // Aqueous TPN bag (AA + Dextrose + Electrolytes)
  const aqueousVolDay = Math.max(0, ivTotalDay - lipidVolDay);
  const aqueousRateHr = aqueousVolDay / 24;

  // 10% Amino acid (e.g. Aminoven Infant): 0.1 g/mL, 4 kcal/g
  const aaGramsDay = prot * bw;
  const aaVolDay = aaGramsDay / 0.1;
  const aaKcalKgDay = prot * 4;

  // Dextrose needed for Target GIR (mg/kg/min * 1.44 = g/kg/day), 3.4 kcal/g
  const dextroseGramsKgDay = gir * 1.44;
  const dextroseGramsDay = dextroseGramsKgDay * bw;
  const dextrosePctInBag = aqueousVolDay > 0 ? (dextroseGramsDay / aqueousVolDay) * 100 : null;
  const dextroseKcalKgDay = dextroseGramsKgDay * 3.4;

  // Electrolytes (10% Ca Gluconate = 0.465 mEq Ca/mL)
  const naMeqDay = na * bw;
  const kMeqDay = k * bw;
  const caMeqDay = ca * bw;
  const caGluconate10MlDay = caMeqDay / 0.465;

  // Calories & Non-protein calorie : Nitrogen ratio (optimal 150-250:1)
  const parenteralKcalKgDay = aaKcalKgDay + dextroseKcalKgDay + lipidKcalKgDay;
  const grandTotalKcalKgDay = parenteralKcalKgDay + milkKcal;
  const npcToNRatio = prot > 0 ? (dextroseKcalKgDay + lipidKcalKgDay) / (prot / 6.25) : null;

  // Estimated aqueous osmolarity (mOsm/L)
  const aaPctInBag = aqueousVolDay > 0 ? (aaGramsDay / aqueousVolDay) * 100 : 0;
  const elecMeqPerL = aqueousVolDay > 0 ? ((naMeqDay + kMeqDay + caMeqDay) / (aqueousVolDay / 1000)) : 0;
  const estimatedOsmolarity = aqueousVolDay > 0
    ? Math.round((dextrosePctInBag * 50) + (aaPctInBag * 100) + (elecMeqPerL * 2))
    : 0;

  const volumeDeficit = ivTotalDay > 0 && (lipidVolDay + aaVolDay > ivTotalDay);
  const requiresCentralLine = (dextrosePctInBag !== null && dextrosePctInBag > 12.5) || estimatedOsmolarity > 900;

  return {
    bw,
    tfi,
    milkKg: round1(milkKg),
    ivTotalKgDay: round1(ivTotalKgDay),
    ivTotalDay: round1(ivTotalDay),
    lipidGramsDay: round2(lipidGramsDay),
    lipidVolDay: round1(lipidVolDay),
    lipidRateHr: round2(lipidRateHr),
    lipidKcalKgDay: round1(lipidKcalKgDay),
    aqueousVolDay: round1(aqueousVolDay),
    aqueousRateHr: round2(aqueousRateHr),
    aaGramsDay: round2(aaGramsDay),
    aaVolDay: round1(aaVolDay),
    aaKcalKgDay: round1(aaKcalKgDay),
    dextroseGramsDay: round1(dextroseGramsDay),
    dextrosePctInBag: dextrosePctInBag !== null ? round1(dextrosePctInBag) : null,
    dextroseKcalKgDay: round1(dextroseKcalKgDay),
    naMeqDay: round1(naMeqDay),
    kMeqDay: round1(kMeqDay),
    caMeqDay: round1(caMeqDay),
    caGluconate10MlDay: round1(caGluconate10MlDay),
    parenteralKcalKgDay: round1(parenteralKcalKgDay),
    grandTotalKcalKgDay: round1(grandTotalKcalKgDay),
    npcToNRatio: npcToNRatio !== null ? Math.round(npcToNRatio) : null,
    estimatedOsmolarity,
    volumeDeficit,
    requiresCentralLine,
  };
}

export function buildNeonateTpnOrderLines(tpn, { proteinGKgDay, lipidGKgDay, targetGir, naMeqKgDay, kMeqKgDay, caMeqKgDay }) {
  if (!tpn || tpn.ivTotalDay <= 0) return [];
  const routeNote = tpn.requiresCentralLine ? ' — *ต้องให้ทาง Central Line / UVC / PICC (>12.5% DW หรือ >900 mOsm/L)*' : ' (Peripheral/Central)';
  const lines = [
    `[NEONATE•CONTINUE•FLUIDS_DIET] TPN Aqueous Bag (BW ${tpn.bw} kg, IV allowance ${tpn.ivTotalKgDay} mL/kg/d): Rate ${tpn.aqueousRateHr} mL/hr (${tpn.aqueousVolDay} mL/day) | ~${tpn.dextrosePctInBag ?? '-'}% Dextrose (GIR ${targetGir} mg/kg/min) + 10% Amino Acid ${proteinGKgDay} g/kg/d (${tpn.aaGramsDay} g = ${tpn.aaVolDay} mL/d) + Na ${naMeqKgDay} / K ${kMeqKgDay} / Ca ${caMeqKgDay} mEq/kg/d (10% Ca Gluconate ~${tpn.caGluconate10MlDay} mL/d) [Est. ~${tpn.estimatedOsmolarity} mOsm/L]${routeNote}`,
  ];
  if (Number(lipidGKgDay) > 0) {
    lines.push(`[NEONATE•CONTINUE•FLUIDS_DIET] 20% Lipid Emulsion (SMOF/Intralipid): ${lipidGKgDay} g/kg/d = ${tpn.lipidGramsDay} g (${tpn.lipidVolDay} mL/day) IV rate ${tpn.lipidRateHr} mL/hr (แยกสาย/Y-site)`);
  }
  lines.push(`[NEONATE•CONTINUE•MONITORING] TPN Summary: Parenteral ${tpn.parenteralKcalKgDay} kcal/kg/d (รวมทั้งหมด ${tpn.grandTotalKcalKgDay} kcal/kg/d, NPC:N ${tpn.npcToNRatio ?? '-'}:1) — ตรวจ DTX, Elyte, Ca/PO4/Mg, Triglyceride, LFT ตามแผนก NICU`);
  return lines;
}
