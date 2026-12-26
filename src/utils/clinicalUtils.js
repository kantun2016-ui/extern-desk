// Clinical helpers: Auto Cockcroft-Gault CrCl & Renal Alerts, Allergy Cross-Check, Task Time Parsing

export function parseAgeSex(ageSexStr) {
  if (!ageSexStr) return { age: null, sex: null };
  const match = String(ageSexStr).trim().match(/^(\d{1,3})\s*([mfMF])?/);
  if (!match) return { age: null, sex: null };
  return {
    age: Number(match[1]),
    sex: match[2] ? match[2].toUpperCase() : null,
  };
}

// Automatic Cockcroft-Gault CrCl (mL/min) for every case
export function calculateCaseCrCl(caseItem) {
  if (!caseItem) return null;
  const scr = Number(caseItem.creatinine);
  const wt = Number(caseItem.weightKg);
  const { age, sex } = parseAgeSex(caseItem.ageSex);
  if (!Number.isFinite(scr) || scr <= 0 || !Number.isFinite(wt) || wt <= 0 || !age || age < 15) {
    return null;
  }
  const base = ((140 - age) * wt) / (72 * scr);
  const factor = sex === 'F' ? 0.85 : 1.0;
  return Number((base * factor).toFixed(1));
}

export function evaluateCaseRenalAlert(crcl) {
  if (crcl === null || crcl === undefined || !Number.isFinite(crcl)) return null;
  if (crcl < 15) {
    return {
      severity: 'critical',
      badge: `CrCl ${crcl} mL/min (รุนแรง <15)`,
      shortAlert: 'หลีกเลี่ยง Enoxaparin, NSAIDs, Metformin, KCl (หากปัสสาวะน้อย); ปรับขนาดยาปฏิชีวนะและปรึกษาเภสัชกรทุกตัว',
    };
  }
  if (crcl < 30) {
    return {
      severity: 'high',
      badge: `CrCl ${crcl} mL/min (ปรับยา <30)`,
      shortAlert: 'ปรับยาไต: Enoxaparin ลดเป็น OD, ปรับ Pip-Tazo/Amox-Clav/Meropenem, หลีกเลี่ยง NSAIDs/Metformin, ระวัง KCl & Insulin Hypoglycemia',
    };
  }
  if (crcl < 60) {
    return {
      severity: 'caution',
      badge: `CrCl ${crcl} mL/min (เฝ้าระวัง <60)`,
      shortAlert: 'เช็กเกณฑ์ปรับยาไต (Pip-Tazo หาก <40, ลด Insulin หาก <=45, หลีกเลี่ยงยา Nephrotoxic เช่น NSAIDs/Aminoglycosides)',
    };
  }
  return {
    severity: 'normal',
    badge: `CrCl ${crcl} mL/min`,
    shortAlert: null,
  };
}

const ALLERGY_GROUPS = [
  {
    triggers: ['penicillin', 'pcn', 'amox', 'ampicillin', 'piperacillin', 'pip-tazo', 'beta-lactam', 'augmentin'],
    directMatches: ['amox', 'amoxicillin', 'clavulanate', 'piperacillin', 'pip-tazo', 'tazobactam', 'penicillin', 'ampicillin'],
    cautionMatches: ['ceftriaxone', 'cephalosporin', 'cefazolin', 'cefuroxime', 'beta-lactam'],
    note: 'ประวัติแพ้กลุ่ม Penicillin / Beta-lactam',
  },
  {
    triggers: ['cephalosporin', 'ceftriaxone', 'cefazolin', 'ceftazidime'],
    directMatches: ['ceftriaxone', 'cephalosporin', 'cefazolin', 'ceftazidime'],
    cautionMatches: ['beta-lactam', 'amox', 'piperacillin'],
    note: 'ประวัติแพ้กลุ่ม Cephalosporin',
  },
  {
    triggers: ['macrolide', 'azithromycin', 'erythromycin', 'clarithromycin'],
    directMatches: ['azithromycin', 'macrolide', 'erythromycin', 'clarithromycin'],
    cautionMatches: [],
    note: 'ประวัติแพ้กลุ่ม Macrolide',
  },
  {
    triggers: ['nsaid', 'ibuprofen', 'naproxen', 'diclofenac', 'aspirin', 'asa'],
    directMatches: ['nsaid', 'ibuprofen', 'naproxen', 'diclofenac', 'aspirin'],
    cautionMatches: [],
    note: 'ประวัติแพ้กลุ่ม NSAIDs / ASA',
  },
  {
    triggers: ['paracetamol', 'acetaminophen'],
    directMatches: ['paracetamol', 'acetaminophen'],
    cautionMatches: [],
    note: 'ประวัติแพ้ Paracetamol',
  },
  {
    triggers: ['furosemide', 'sulfa', 'sulfonamide', 'lasix'],
    directMatches: ['furosemide', 'lasix', 'sulfamethoxazole', 'bactrim'],
    cautionMatches: ['loop diuretic'],
    note: 'ประวัติแพ้ Furosemide / Sulfa',
  },
  {
    triggers: ['heparin', 'enoxaparin', 'lmwh', 'hit'],
    directMatches: ['enoxaparin', 'heparin', 'lmwh', 'clexane'],
    cautionMatches: [],
    note: 'ประวัติแพ้ Heparin / LMWH หรือ HIT',
  },
  {
    triggers: ['ppi', 'omeprazole', 'pantoprazole', 'esomeprazole'],
    directMatches: ['omeprazole', 'pantoprazole', 'esomeprazole', 'ppi'],
    cautionMatches: [],
    note: 'ประวัติแพ้กลุ่ม PPI',
  },
];

export function normalizeAllergies(allergiesInput) {
  if (Array.isArray(allergiesInput)) {
    return allergiesInput.map((a) => String(a).trim()).filter(Boolean);
  }
  if (typeof allergiesInput === 'string') {
    return allergiesInput
      .split(/[,;\n]+/)
      .map((a) => a.trim())
      .filter((a) => a && a.toLowerCase() !== 'nkda' && a !== 'ไม่มี');
  }
  return [];
}

export function checkAllergyConflict(allergiesInput, targetText) {
  const allergies = normalizeAllergies(allergiesInput);
  if (allergies.length === 0 || !targetText) return null;

  const haystack = String(targetText).toLowerCase();

  for (const allergy of allergies) {
    const aLower = allergy.toLowerCase();
    if (aLower.length >= 3 && haystack.includes(aLower)) {
      return { severity: 'high', allergy, reason: `ตรงกับประวัติแพ้ "${allergy}" โดยตรง` };
    }
    for (const group of ALLERGY_GROUPS) {
      const matchesTrigger = group.triggers.some((t) => aLower.includes(t) || t.includes(aLower));
      if (!matchesTrigger) continue;
      if (group.directMatches.some((m) => haystack.includes(m))) {
        return { severity: 'high', allergy, reason: `${group.note} (${allergy}) — ห้ามใช้หากแพ้รุนแรง` };
      }
      if (group.cautionMatches.some((m) => haystack.includes(m))) {
        return { severity: 'caution', allergy, reason: `ระวัง Cross-reactivity จากประวัติแพ้ "${allergy}" — ตรวจสอบก่อนให้` };
      }
    }
  }
  return null;
}

export function parseTaskWithTime(rawText, explicitDueTime = '') {
  const trimmed = String(rawText || '').trim();
  if (explicitDueTime) return { text: trimmed, dueTime: explicitDueTime };
  const timeMatch = trimmed.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (timeMatch) {
    return { text: trimmed, dueTime: `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}` };
  }
  return { text: trimmed, dueTime: '' };
}

export function sortAllWardTasks(cases) {
  const flat = [];
  cases.forEach((c) => {
    (c.tasks || []).forEach((t) => {
      if (!t.done) {
        flat.push({ ...t, caseId: c.id, caseCode: c.code, ward: c.ward, bed: c.bed, priority: c.priority });
      }
    });
  });

  const pRank = { urgent: 0, watch: 1, stable: 2 };
  return flat.sort((a, b) => {
    if (a.dueTime && b.dueTime) {
      const cmp = a.dueTime.localeCompare(b.dueTime);
      if (cmp !== 0) return cmp;
    } else if (a.dueTime) {
      return -1;
    } else if (b.dueTime) {
      return 1;
    }
    return (pRank[a.priority] ?? 9) - (pRank[b.priority] ?? 9);
  });
}

export function getAllSoapDays(caseItem) {
  const todayDate = (caseItem.updatedAt || new Date().toISOString()).slice(0, 10);
  const current = caseItem.soap || { s: '', o: '', a: '', p: '' };
  const history = Array.isArray(caseItem.soapHistory)
    ? caseItem.soapHistory
    : caseItem.previousSoap
      ? [{ date: caseItem.previousSoapDate || 'วันก่อนหน้า', ...caseItem.previousSoap }]
      : [];

  return [
    { date: todayDate, label: `วันนี้ (${todayDate})`, isToday: true, ...current },
    ...history.map((h, idx) => ({
      date: h.date || `Day -${idx + 1}`,
      label: h.date || `วันก่อนหน้า #${idx + 1}`,
      isToday: false,
      s: h.s || '',
      o: h.o || '',
      a: h.a || '',
      p: h.p || '',
    })),
  ];
}
