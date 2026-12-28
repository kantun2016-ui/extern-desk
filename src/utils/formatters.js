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
    const typeTag = c.caseType === 'trauma' ? 'TRAUMA' : 'NON-TRAUMA';
    const statusTag = c.admitted === false ? 'Pre-Admit' : 'Admitted';
    lines.push(`## [${pLabel}] [${typeTag} • ${statusTag}] ${c.code} — ${c.ward} Bed ${c.bed} (${c.ageSex})`);
    lines.push(`- **Dx / Active Problems:** ${c.dx || '-'}`);
    if (c.underlyingDisease) lines.push(`- **Underlying Disease:** ${c.underlyingDisease}`);
    if (c.homeMeds) lines.push(`- **Medications / ยาเดิม:** ${c.homeMeds}`);
    if (c.allergies?.length) lines.push(`- **Drug Allergies:** ${Array.isArray(c.allergies) ? c.allergies.join(', ') : c.allergies}`);
    if (c.weightKg || c.creatinine || c.baselineCr) {
      const crPart = c.creatinine
        ? `Cr ${c.creatinine}${c.baselineCr ? ` (Base ${c.baselineCr})` : ''}${c.crDate ? ` [${c.crDate}]` : ''}`
        : c.baselineCr ? `Base Cr ${c.baselineCr}` : 'Cr -';
      lines.push(`- **Parameters:** Wt ${c.weightKg || '-'} kg | ${crPart}`);
    }
    const ia = c.initialAssessment;
    if (ia && c.caseType === 'trauma') {
      const pr = ia.trauma?.primary || {};
      const sc = ia.trauma?.secondary || {};
      if (Object.values(pr).some((v) => String(v || '').trim())) {
        lines.push('- **Primary Survey (X-ABCDE):**');
        [['x', 'Exsanguinous bleeding'], ['a', 'Airway'], ['b', 'Breathing'], ['c', 'Circulation'], ['d', 'Disability'], ['e', 'Environments']].forEach(([k, lbl]) => {
          if (pr[k]) lines.push(`  - ${lbl}: ${pr[k]}`);
        });
      }
      if (Object.values(sc).some((v) => String(v || '').trim())) {
        lines.push('- **Secondary Survey (AMPLE):**');
        [['allergy', 'Allergy'], ['medications', 'Medications'], ['pastHistory', 'Past history'], ['lastMeal', 'Last meal'], ['event', 'Event']].forEach(([k, lbl]) => {
          if (sc[k]) lines.push(`  - ${lbl}: ${sc[k]}`);
        });
      }
    } else if (ia?.nonTrauma) {
      const nt = ia.nonTrauma;
      if (nt.cc) lines.push(`- **CC:** ${nt.cc}`);
      if (nt.pi) lines.push(`- **PI:** ${nt.pi}`);
      if (nt.ph) lines.push(`- **PH:** ${nt.ph}`);
      const peEntries = [['vs', 'V/S'], ['ga', 'GA'], ['heent', 'HEENT'], ['heart', 'Heart'], ['lung', 'Lung'], ['abdomen', 'Abdomen'], ['extremities', 'Extremities'], ['neuro', 'Neuro']].filter(([k]) => nt.pe?.[k]);
      if (peEntries.length > 0) {
        lines.push('- **Physical Exam:**');
        peEntries.forEach(([k, lbl]) => lines.push(`  - ${lbl}: ${nt.pe[k]}`));
      }
    }
    if (c.admitted !== false && (c.soap?.s || c.soap?.o || c.soap?.a || c.soap?.p)) {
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
    if (c.underlyingDisease) lines.push(`   U/D: ${c.underlyingDisease}`);
    if (c.homeMeds) lines.push(`   Meds: ${c.homeMeds}`);
    if (c.creatinine) {
      lines.push(`   Cr: ${c.creatinine}${c.baselineCr ? ` (Base ${c.baselineCr})` : ''}`);
    }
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

function cleanOrderText(raw) {
  const rawStr = typeof raw === 'object' ? raw?.text : raw;
  return String(rawStr || '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/#/g, '')
    .replace(/\[\s*[xX]?\s*\]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatReadableOrderItem(raw) {
  const cleaned = cleanOrderText(raw);
  if (!cleaned) return '';
  const parts = cleaned
    .split(/\s*\|\s*|\s*;\s+(?![^()]*\))/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 1) return `- ${cleaned}`;
  return [`- ${parts[0]}`, ...parts.slice(1).map((p) => `  - ${p}`)].join('\n');
}

export function formatStandingOrderDraft(protocol, selectedItemsByCategory, classifySchedule) {
  const categoryLabels = {
    monitoring: 'Monitoring',
    investigations: 'Investigations',
    fluids_diet: 'Fluids & Diet / Wound Care',
    medications: 'Medications / Vaccines / RIG',
    red_flags: 'Red Flags / Notify Physician',
  };

  const onsetHeader = protocol?.activeOnsetLabel ? `Onset / Time Window: ${protocol.activeOnsetLabel}\n\n` : '';

  if (typeof classifySchedule === 'function') {
    const sections = [
      { key: 'one_day', title: 'ORDER FOR ONE DAY' },
      { key: 'continue', title: 'ORDER FOR CONTINUATION' },
    ];
    const blocks = [];
    sections.forEach((sec) => {
      const catBlocks = [];
      Object.entries(categoryLabels).forEach(([catKey, label]) => {
        const matched = (selectedItemsByCategory[catKey] || []).filter((item) => classifySchedule(catKey, item) === sec.key);
        if (matched.length > 0) {
          const itemLines = matched.map(formatReadableOrderItem).filter(Boolean);
          catBlocks.push([label, ...itemLines].join('\n'));
        }
      });
      if (catBlocks.length > 0) {
        blocks.push([sec.title, '', catBlocks.join('\n\n')].join('\n'));
      }
    });
    return `${onsetHeader}${blocks.join('\n\n\n')}`.trim();
  }

  const catBlocks = [];
  Object.entries(categoryLabels).forEach(([key, label]) => {
    const items = selectedItemsByCategory[key] || [];
    if (items.length > 0) {
      const itemLines = items.map(formatReadableOrderItem).filter(Boolean);
      catBlocks.push([label, ...itemLines].join('\n'));
    }
  });

  return `${onsetHeader}${catBlocks.join('\n\n')}`.trim();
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
