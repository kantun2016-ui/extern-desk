import { sortCasesByPriority } from './formatters';
import { getTodayLocalDate } from './clinicalUtils';

export function filterWardCases(cases, selectedWard, priorityFilter, query) {
  const q = query.trim().toLowerCase();
  const list = cases.filter((c) => {
    const cWard = (c.ward || 'ไม่ระบุ Ward').trim();
    if (selectedWard && selectedWard !== 'ALL' && cWard !== selectedWard) return false;
    if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
    if (!q) return true;
    const hay = [
      c.code, c.caseType, c.ward, c.bed, c.dx,
      c.underlyingDisease, c.homeMeds, c.contingency,
      ...(c.allergies || []),
      ...(c.tasks || []).map((t) => t.text),
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
  return sortCasesByPriority(list);
}

export function applyTodaySoap(prev, caseId, field, value) {
  const today = getTodayLocalDate();
  return prev.map((c) => (
    c.id === caseId
      ? { ...c, soapDate: today, soap: { s: '', o: '', a: '', p: '', ...(c.soap || {}), [field]: value }, updatedAt: new Date().toISOString() }
      : c
  ));
}

export function applyHistorySoap(prev, caseId, histIdx, nextSoap) {
  return prev.map((c) => {
    if (c.id !== caseId) return c;
    const hist = Array.isArray(c.soapHistory) ? [...c.soapHistory] : [];
    if (!hist[histIdx]) return c;
    hist[histIdx] = { ...hist[histIdx], ...nextSoap };
    return { ...c, soapHistory: hist, updatedAt: new Date().toISOString() };
  });
}

export function applyInitialAssessmentUpdate(prev, caseId, nextAssessment, syncedSecondaryKey, syncedVal) {
  return prev.map((c) => {
    if (c.id !== caseId) return c;
    const extra = {};
    if (syncedSecondaryKey === 'allergy') {
      extra.allergies = String(syncedVal || '').split(/[,;\n]+/).map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== 'nkda');
    }
    if (syncedSecondaryKey === 'medications') extra.homeMeds = syncedVal;
    if (syncedSecondaryKey === 'pastHistory') extra.underlyingDisease = syncedVal;
    return { ...c, ...extra, initialAssessment: nextAssessment, updatedAt: new Date().toISOString() };
  });
}
