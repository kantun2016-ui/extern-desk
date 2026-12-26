// Extern Shift Roster & Duty Schedule utilities (Local-first)

export const SHIFT_TYPES = {
  day: { id: 'day', label: 'เช้า', short: 'ช', hours: 8, badge: 'bg-sky-50 text-sky-800 border-sky-200' },
  evening: { id: 'evening', label: 'บ่าย (16-24)', short: 'บ', hours: 8, badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  night: { id: 'night', label: 'ดึก (00-08)', short: 'ด', hours: 8, badge: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  call24: { id: 'call24', label: 'เวร 24 ชม.', short: '24h', hours: 24, badge: 'bg-red-50 text-red-800 border-red-200' },
  postcall: { id: 'postcall', label: 'Post-call', short: 'PC', hours: 4, badge: 'bg-teal-50 text-teal-800 border-teal-200' },
  off: { id: 'off', label: 'วันหยุด', short: 'Off', hours: 0, badge: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export function getMonthGridDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const totalDays = lastDay.getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= totalDays; d += 1) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({
      day: d,
      dateKey: `${year}-${mm}-${dd}`,
      weekday: (startWeekday + d - 1) % 7,
    });
  }
  return cells;
}

export function analyzeMonthShifts(shiftsMap, year, monthIndex) {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const monthEntries = Object.entries(shiftsMap || {})
    .filter(([k]) => k.startsWith(prefix))
    .sort(([a], [b]) => a.localeCompare(b));

  let totalHours = 0;
  let call24Count = 0;
  let eveningNightCount = 0;
  const warnings = [];

  monthEntries.forEach(([dateKey, entry], idx) => {
    const meta = SHIFT_TYPES[entry.type];
    if (!meta) return;
    totalHours += meta.hours;
    if (entry.type === 'call24') call24Count += 1;
    if (entry.type === 'evening' || entry.type === 'night') eveningNightCount += 1;

    // Check back-to-back 24h calls or night -> call24 without rest
    const next = monthEntries[idx + 1];
    if (next) {
      const d1 = new Date(dateKey);
      const d2 = new Date(next[0]);
      const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        if (entry.type === 'call24' && (next[1].type === 'call24' || next[1].type === 'night')) {
          warnings.push(`เวรหนักติดกัน: ${dateKey} (${meta.label}) → ${next[0]} (${SHIFT_TYPES[next[1].type]?.label})`);
        }
        if (entry.type === 'call24' && next[1].type === 'day') {
          warnings.push(`หลังเวร 24 ชม. (${dateKey}) มีเวรเช้าต่อ (${next[0]}) — ตรวจสอบสิทธิ Post-call`);
        }
      }
    }
  });

  return {
    totalScheduledDays: monthEntries.length,
    totalHours,
    call24Count,
    eveningNightCount,
    warnings,
    monthEntries,
  };
}

export function formatShiftRosterText(monthLabel, monthEntries) {
  const lines = [`=== ตารางเวร Extern (${monthLabel}) ===`, ''];
  if (monthEntries.length === 0) {
    lines.push('ยังไม่มีรายการเวรในเดือนนี้');
  } else {
    monthEntries.forEach(([dateKey, entry]) => {
      const meta = SHIFT_TYPES[entry.type];
      const wardPart = entry.ward ? ` | ${entry.ward}` : '';
      const notePart = entry.note ? ` (${entry.note})` : '';
      lines.push(`- ${dateKey}: ${meta?.label || entry.type}${wardPart}${notePart}`);
    });
  }
  return lines.join('\n');
}

export function formatShiftRosterIcs(monthEntries) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Extern Desk//Shift Roster//TH',
  ];

  monthEntries.forEach(([dateKey, entry]) => {
    const meta = SHIFT_TYPES[entry.type];
    if (!meta || entry.type === 'off') return;
    const ymd = dateKey.replace(/-/g, '');
    const summary = `[Extern] ${meta.label}${entry.ward ? ` - ${entry.ward}` : ''}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ymd}-${entry.type}@extern-desk`,
      `DTSTART;VALUE=DATE:${ymd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${entry.note || 'Scheduled via Extern Desk'}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
