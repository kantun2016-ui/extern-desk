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

export function getTodayLocalDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function evaluateAkiStatus(creatinine, baselineCr) {
  const scr = Number(creatinine);
  const base = Number(baselineCr);
  if (!Number.isFinite(scr) || scr <= 0 || !Number.isFinite(base) || base <= 0) return null;
  const ratio = scr / base;
  const delta = scr - base;
  if (ratio >= 3.0 || scr >= 4.0) {
    return {
      stage: 3,
      severity: 'critical',
      badge: `AKI Stage 3 (Cr ${scr} vs Base ${base})`,
      alert: `Cr เพิ่มขึ้น ${ratio.toFixed(1)} เท่าจาก Baseline (${base}) — ประเมินภาวะวิกฤต (AEIOU), หยุดยา Nephrotoxic/Metformin/NSAIDs และปรึกษา Nephro/Resident ทันที`,
    };
  }
  if (ratio >= 2.0) {
    return {
      stage: 2,
      severity: 'high',
      badge: `AKI Stage 2 (Cr ${scr} vs Base ${base})`,
      alert: `Cr เพิ่มขึ้น ${ratio.toFixed(1)} เท่าจาก Baseline (${base}) — หยุดยา Nephrotoxic (NSAIDs/ACEi/ARB/Metformin/Aminoglycosides), เช็ก Volume status & Urine output`,
    };
  }
  if (ratio >= 1.5 || delta >= 0.3) {
    return {
      stage: 1,
      severity: 'caution',
      badge: `AKI Stage 1 (Cr ${scr} vs Base ${base})`,
      alert: `Cr เพิ่มจาก Baseline ${base} (+${delta.toFixed(2)} / ${ratio.toFixed(1)}x) — ทบทวนยาเดิมที่เสี่ยงต่อไต, เช็ก I/O และติดตาม Cr/Electrolytes ซ้ำ`,
    };
  }
  return {
    stage: 0,
    severity: 'normal',
    badge: `Base Cr ${base} (คงที่)`,
    alert: null,
  };
}

export function rolloverCaseToToday(caseItem, today = getTodayLocalDate()) {
  if (!caseItem || caseItem.admitted === false) return caseItem;
  const caseDate = caseItem.soapDate || (caseItem.updatedAt || today).slice(0, 10);
  if (caseDate >= today) {
    return caseItem.soapDate ? caseItem : { ...caseItem, soapDate: today };
  }
  const cur = caseItem.soap || { s: '', o: '', a: '', p: '' };
  const hasSoap = Boolean((cur.s || '').trim() || (cur.o || '').trim() || (cur.a || '').trim() || (cur.p || '').trim());
  const oldHist = Array.isArray(caseItem.soapHistory) ? caseItem.soapHistory : [];
  const alreadyArchived = oldHist.some((h) => h.date === caseDate);
  const nextHistory = hasSoap && !alreadyArchived
    ? [{ date: caseDate, s: cur.s || '', o: cur.o || '', a: cur.a || '', p: cur.p || '' }, ...oldHist]
    : oldHist;
  return {
    ...caseItem,
    soapDate: today,
    soap: { s: '', o: '', a: '', p: '' },
    soapHistory: nextHistory,
    tasks: (caseItem.tasks || []).filter((t) => !t.done),
  };
}

export function rolloverCasesToToday(cases, today = getTodayLocalDate()) {
  let changed = false;
  const next = cases.map((c) => {
    const rolled = rolloverCaseToToday(c, today);
    if (rolled !== c) changed = true;
    return rolled;
  });
  return { cases: next, changed };
}

export function getAllSoapDays(caseItem) {
  const todayDate = caseItem.soapDate || getTodayLocalDate();
  const current = caseItem.soap || { s: '', o: '', a: '', p: '' };
  const history = Array.isArray(caseItem.soapHistory)
    ? caseItem.soapHistory
    : caseItem.previousSoap
      ? [{ date: caseItem.previousSoapDate || 'วันก่อนหน้า', ...caseItem.previousSoap }]
      : [];

  return [
    { date: todayDate, label: `วันนี้ (${todayDate})`, isToday: true, s: current.s || '', o: current.o || '', a: current.a || '', p: current.p || '' },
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

export function getCpgAgeInfo(dateStr, maxAgeDays = 180) {
  if (!dateStr) return { days: null, isStale: false };
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return { days: null, isStale: false };
  const days = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24)));
  return { days, isStale: days > maxAgeDays };
}

export function resolveProtocolForOnset(protocol, selectedOnsetId) {
  if (!protocol?.onset_windows?.length) return { effectiveProtocol: protocol, activeWindow: null };
  const activeWindow =
    protocol.onset_windows.find((w) => w.id === selectedOnsetId) || protocol.onset_windows[0];
  const mergedCategories = { ...protocol.categories };
  Object.entries(activeWindow.categories || {}).forEach(([catKey, items]) => {
    if (Array.isArray(items) && items.length > 0) {
      mergedCategories[catKey] = items;
    }
  });
  return {
    activeWindow,
    effectiveProtocol: {
      ...protocol,
      id: `${protocol.id}__${activeWindow.id}`,
      baseId: protocol.id,
      activeOnsetLabel: `${activeWindow.label} — ${activeWindow.badge}`,
      categories: mergedCategories,
    },
  };
}
