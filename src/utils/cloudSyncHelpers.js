import { Timestamp } from 'firebase/firestore';

const VALID_PRIORITIES = new Set(['urgent', 'watch', 'stable']);

function clampStr(val, maxLen) {
  return String(val ?? '').slice(0, maxLen);
}

export function sanitizeCaseId(rawId) {
  const cleaned = String(rawId || `case-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return cleaned || `case_${Date.now()}`;
}

export function buildCaseDocId(uid, caseId) {
  return `${uid}_${sanitizeCaseId(caseId)}`;
}

export function detectDeviceLabel() {
  if (typeof window === 'undefined') return 'unknown';
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

export function normalizeCaseForSync(item) {
  const soap = item?.soap || {};
  const priority = VALID_PRIORITIES.has(item?.priority) ? item.priority : 'stable';
  const allergies = Array.isArray(item?.allergies)
    ? item.allergies.slice(0, 30).map((a) => clampStr(a, 80))
    : [];
  const soapHistory = Array.isArray(item?.soapHistory)
    ? item.soapHistory.slice(0, 60).map((h) => ({
        date: clampStr(h?.date, 20),
        s: clampStr(h?.s, 1500),
        o: clampStr(h?.o, 1500),
        a: clampStr(h?.a, 1500),
        p: clampStr(h?.p, 1500),
      }))
    : [];
  const tasks = Array.isArray(item?.tasks)
    ? item.tasks.slice(0, 100).map((t, idx) => ({
        id: clampStr(t?.id || `t-${idx}`, 60),
        text: clampStr(t?.text, 300),
        dueTime: clampStr(t?.dueTime, 20),
        done: Boolean(t?.done),
      }))
    : [];

  return {
    caseId: sanitizeCaseId(item?.id || item?.caseId),
    code: clampStr(item?.code || 'CASE', 40) || 'CASE',
    ward: clampStr(item?.ward, 60),
    bed: clampStr(item?.bed, 20),
    ageSex: clampStr(item?.ageSex, 20),
    dx: clampStr(item?.dx, 500),
    underlyingDisease: clampStr(item?.underlyingDisease, 500),
    homeMeds: clampStr(item?.homeMeds, 1000),
    priority,
    allergies,
    weightKg: clampStr(item?.weightKg, 16),
    creatinine: clampStr(item?.creatinine, 16),
    baselineCr: clampStr(item?.baselineCr, 16),
    crDate: clampStr(item?.crDate, 20),
    soapDate: clampStr(item?.soapDate || new Date().toISOString().slice(0, 10), 20),
    soap: {
      s: clampStr(soap.s, 2000),
      o: clampStr(soap.o, 2000),
      a: clampStr(soap.a, 2000),
      p: clampStr(soap.p, 2000),
    },
    soapHistory,
    tasks,
    contingency: clampStr(item?.contingency, 1000),
  };
}

export function caseFingerprint(item) {
  return JSON.stringify(normalizeCaseForSync(item));
}

export function toFirestoreCaseDoc(uid, item, existingCreatedAt) {
  const norm = normalizeCaseForSync(item);
  const now = Timestamp.now();
  return {
    ownerId: uid,
    ...norm,
    createdAt: existingCreatedAt instanceof Timestamp ? existingCreatedAt : now,
    updatedAt: now,
  };
}

export function fromFirestoreCaseDoc(data) {
  const updatedAtIso =
    data?.updatedAt && typeof data.updatedAt.toDate === 'function'
      ? data.updatedAt.toDate().toISOString()
      : new Date().toISOString();

  return {
    id: data.caseId,
    code: data.code || 'CASE',
    ward: data.ward || '',
    bed: data.bed || '',
    ageSex: data.ageSex || '',
    dx: data.dx || '',
    underlyingDisease: data.underlyingDisease || '',
    homeMeds: data.homeMeds || '',
    priority: VALID_PRIORITIES.has(data.priority) ? data.priority : 'stable',
    allergies: Array.isArray(data.allergies) ? data.allergies : [],
    weightKg: data.weightKg || '',
    creatinine: data.creatinine || '',
    baselineCr: data.baselineCr || '',
    crDate: data.crDate || '',
    soapDate: data.soapDate || updatedAtIso.slice(0, 10),
    soap: data.soap || { s: '', o: '', a: '', p: '' },
    soapHistory: Array.isArray(data.soapHistory) ? data.soapHistory : [],
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    contingency: data.contingency || '',
    updatedAt: updatedAtIso,
  };
}

export function sanitizeShiftsMap(shifts) {
  if (!shifts || typeof shifts !== 'object' || Array.isArray(shifts)) return {};
  const out = {};
  Object.entries(shifts)
    .slice(0, 400)
    .forEach(([dateKey, val]) => {
      if (!val || typeof val !== 'object') return;
      out[clampStr(dateKey, 20)] = {
        type: clampStr(val.type, 30),
        ward: clampStr(val.ward, 60),
        note: clampStr(val.note, 200),
      };
    });
  return out;
}

export function workspaceFingerprint(shifts, privacyMask) {
  return JSON.stringify({
    shifts: sanitizeShiftsMap(shifts),
    privacyMask: Boolean(privacyMask),
  });
}

export function toFirestoreWorkspaceDoc(uid, shifts, privacyMask, existingCreatedAt) {
  const now = Timestamp.now();
  return {
    ownerId: uid,
    shifts: sanitizeShiftsMap(shifts),
    privacyMask: Boolean(privacyMask),
    lastDevice: detectDeviceLabel(),
    createdAt: existingCreatedAt instanceof Timestamp ? existingCreatedAt : now,
    updatedAt: now,
  };
}
