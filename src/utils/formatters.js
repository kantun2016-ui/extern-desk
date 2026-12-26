const PRIORITY_ORDER = { urgent: 0, watch: 1, stable: 2 };

export const PRIORITY_META = {
  urgent: {
    label: 'Urgent',
    thLabel: 'เร่งด่วน',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  watch: {
    label: 'Watch',
    thLabel: 'เฝ้าระวัง',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  stable: {
    label: 'Stable',
    thLabel: 'คงที่',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    dotClass: 'bg-teal-500',
  },
};

export function sortCasesByPriority(cases) {
  return [...cases].sort((a, b) => {
    const pDiff = (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9);
    if (pDiff !== 0) return pDiff;
    return `${a.ward || ''}-${a.bed || ''}`.localeCompare(`${b.ward || ''}-${b.bed || ''}`);
  });
}

export function formatWardCasesMarkdown(cases) {
  const dateStr = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const lines = [
    `# Ward Round Summary (${dateStr})`,
    '> De-identified summary only (No Name/HN — ตรวจสอบนโยบาย PDPA ของโรงพยาบาลก่อนส่งต่อ)',
    '',
  ];

  sortCasesByPriority(cases).forEach((c) => {
    const pLabel = PRIORITY_META[c.priority]?.label?.toUpperCase() || 'STABLE';
    lines.push(`## [${pLabel}] ${c.code} — ${c.ward} Bed ${c.bed} (${c.ageSex})`);
    lines.push(`- **Dx / Active Problems:** ${c.dx || '-'}`);
    if (c.allergies?.length) {
      lines.push(`- **Drug Allergies:** ${Array.isArray(c.allergies) ? c.allergies.join(', ') : c.allergies}`);
    }
    if (c.weightKg || c.creatinine) {
      lines.push(
        `- **Parameters:** Wt ${c.weightKg || '-'} kg | Cr ${c.creatinine || '-'}${c.crDate ? ` (${c.crDate})` : ''}`
      );
    }
    if (c.soap?.s || c.soap?.o || c.soap?.a || c.soap?.p) {
      if (c.soap.s) lines.push(`- **S:** ${c.soap.s}`);
      if (c.soap.o) lines.push(`- **O:** ${c.soap.o}`);
      if (c.soap.a) lines.push(`- **A:** ${c.soap.a}`);
      if (c.soap.p) lines.push(`- **P:** ${c.soap.p}`);
    }
    const tasks = c.tasks || [];
    if (tasks.length > 0) {
      lines.push('- **Tasks:**');
      tasks.forEach((t) => {
        const due = t.dueTime ? `[${t.dueTime}] ` : '';
        lines.push(`  - [${t.done ? 'x' : ' '}] ${due}${t.text}`);
      });
    }
    if (c.contingency) {
      lines.push(`- **Contingency (If-Then):** ${c.contingency}`);
    }
    lines.push('');
  });

  return lines.join('\n').trim();
}

export function formatHandoverSummary(cases, { strictLineMode = true } = {}) {
  const now = new Date().toLocaleString('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const sorted = sortCasesByPriority(cases);
  const lines = [
    `=== HANDOVER / SIGN-OUT (${now}) ===`,
    strictLineMode
      ? `จำนวนเคส: ${sorted.length} ราย (Strict De-ID สำหรับแชท/LINE — ซ่อนเตียงและอายุ/เพศ)`
      : `จำนวนเคส: ${sorted.length} ราย (ใช้เฉพาะช่องทางปิดที่โรงพยาบาลอนุญาตเท่านั้น)`,
    '',
  ];

  sorted.forEach((c, idx) => {
    const pLabel = PRIORITY_META[c.priority]?.label?.toUpperCase() || 'STABLE';
    const pendingTasks = (c.tasks || []).filter((t) => !t.done);
    const header = strictLineMode
      ? `${idx + 1}. [${pLabel}] ${c.code} | ${c.ward}`
      : `${idx + 1}. [${pLabel}] ${c.code} | ${c.ward} Bed ${c.bed} (${c.ageSex})`;

    lines.push(header);
    lines.push(`   Dx: ${c.dx || '-'}`);
    if (c.allergies?.length) {
      lines.push(`   Allergy: ${Array.isArray(c.allergies) ? c.allergies.join(', ') : c.allergies}`);
    }
    if (c.soap?.a) {
      lines.push(`   Assessment: ${c.soap.a}`);
    }
    if (pendingTasks.length > 0) {
      lines.push('   Pending Tasks:');
      pendingTasks.forEach((t) => {
        const due = t.dueTime ? `[${t.dueTime}] ` : '';
        lines.push(`   - [ ] ${due}${t.text}`);
      });
    } else {
      lines.push('   Pending Tasks: ไม่มีงานค้าง');
    }
    lines.push(`   If-Then: ${c.contingency || 'แจ้งแพทย์เวรหาก V/S ผิดปกติ'}`);
    lines.push('');
  });

  return lines.join('\n').trim();
}

export function formatStandingOrderDraft(protocol, selectedItemsByCategory) {
  const refLine = [protocol.evidence_basis, protocol.source_note].filter(Boolean).join(' | ');
  const lines = [
    `# DRAFT STANDING ORDERS — ${protocol.title}`,
    `> Verification: ${protocol.verification_status} (${protocol.source_org})${refLine ? ` | Ref: ${refLine}` : ''}`,
    '> หมายเหตุ: ฉบับร่างเพื่อเสนอแพทย์ผู้ควบคุม/Resident ตรวจสอบก่อนสั่งการรักษาจริง',
    '',
  ];

  const categoryLabels = {
    monitoring: 'Monitoring',
    investigations: 'Investigations',
    fluids_diet: 'Fluids & Diet',
    medications: 'Medications',
    red_flags: 'Red Flags / Notify Physician',
  };

  Object.entries(categoryLabels).forEach(([key, label]) => {
    const items = selectedItemsByCategory[key] || [];
    if (items.length > 0) {
      lines.push(`## ${label}`);
      items.forEach((item) => lines.push(`- [ ] ${item}`));
      lines.push('');
    }
  });

  return lines.join('\n').trim();
}

export function formatLogbookMarkdown(logs, reflection) {
  const lines = [
    '# Extern Rotation Logbook & Reflection',
    `Exported: ${new Date().toLocaleDateString('th-TH')}`,
    '',
    '## Summary',
    `- Total entries: ${logs.length}`,
    `- Perform: ${logs.filter((l) => l.role === 'Perform').length}`,
    `- Assist: ${logs.filter((l) => l.role === 'Assist').length}`,
    `- Observe: ${logs.filter((l) => l.role === 'Observe').length}`,
    '',
    '## Case / Procedure Log',
  ];

  logs.forEach((log) => {
    lines.push(`- **${log.date}** | ${log.department} | [${log.role}] ${log.title}${log.note ? ` — ${log.note}` : ''}`);
  });

  if (reflection && reflection.trim()) {
    lines.push('', '## Reflection Draft', reflection.trim());
  }

  return lines.join('\n').trim();
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export function downloadFile(content, filename, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
