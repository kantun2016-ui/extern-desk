// Clinical helpers: CKD-EPI 2021 eGFR, Allergy Cross-Check, Task Time Parsing

export function parseAgeSex(ageSexStr) {
  if (!ageSexStr) return { age: null, sex: null };
  const match = String(ageSexStr).trim().match(/^(\d{1,3})\s*([mfMF])?/);
  if (!match) return { age: null, sex: null };
  return {
    age: Number(match[1]),
    sex: match[2] ? match[2].toUpperCase() : null,
  };
}

// CKD-EPI 2021 race-free creatinine equation (reference estimation only)
export function estimateEgfrFromCr(creatinine, ageSexStr) {
  const scr = Number(creatinine);
  const { age, sex } = parseAgeSex(ageSexStr);
  if (!Number.isFinite(scr) || scr <= 0 || !age || age < 18 || !sex) {
    return null;
  }
  const isFemale = sex === 'F';
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const ratio = scr / kappa;
  const minPart = Math.pow(Math.min(ratio, 1), alpha);
  const maxPart = Math.pow(Math.max(ratio, 1), -1.2);
  const sexFactor = isFemale ? 1.012 : 1.0;
  const egfr = 142 * minPart * maxPart * Math.pow(0.9938, age) * sexFactor;
  return Math.round(egfr);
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
    note: 'ประวัติแพ้ Furosemide / Sulfa (ตรวจสอบ cross-reactivity)',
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
      return {
        severity: 'high',
        allergy,
        reason: `ตรงกับประวัติแพ้ "${allergy}" โดยตรง`,
      };
    }

    for (const group of ALLERGY_GROUPS) {
      const matchesTrigger = group.triggers.some((t) => aLower.includes(t) || t.includes(aLower));
      if (!matchesTrigger) continue;

      if (group.directMatches.some((m) => haystack.includes(m))) {
        return {
          severity: 'high',
          allergy,
          reason: `${group.note} (${allergy}) — ห้ามใช้หากแพ้รุนแรง`,
        };
      }
      if (group.cautionMatches.some((m) => haystack.includes(m))) {
        return {
          severity: 'caution',
          allergy,
          reason: `ระวัง Cross-reactivity จากประวัติแพ้ "${allergy}" — ตรวจสอบลักษณะผื่น/ความรุนแรงก่อนให้`,
        };
      }
    }
  }

  return null;
}

export function parseTaskWithTime(rawText, explicitDueTime = '') {
  const trimmed = String(rawText || '').trim();
  if (explicitDueTime) {
    return { text: trimmed, dueTime: explicitDueTime };
  }
  const timeMatch = trimmed.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (timeMatch) {
    const hh = timeMatch[1].padStart(2, '0');
    const mm = timeMatch[2];
    return { text: trimmed, dueTime: `${hh}:${mm}` };
  }
  return { text: trimmed, dueTime: '' };
}

export function sortAllWardTasks(cases) {
  const flat = [];
  cases.forEach((c) => {
    (c.tasks || []).forEach((t) => {
      if (!t.done) {
        flat.push({
          ...t,
          caseId: c.id,
          caseCode: c.code,
          ward: c.ward,
          bed: c.bed,
          priority: c.priority,
        });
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

export const HIGH_ALERT_DRUG_IDS = new Set(['enoxaparin', 'kcl', 'regular-insulin']);
