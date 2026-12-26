const CPG_STALE_DAYS = 180;

export function calculateDrugDose(drug, weightKg) {
  const model = drug?.dosing_model;
  if (!model) {
    return {
      calculatedText: 'โปรดตรวจสอบขนาดยาตามสูตรโรงพยาบาล',
      isCalculated: false,
      capped: false,
    };
  }

  const numericWeight = Number(weightKg);
  const hasValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;

  if (model.type === 'weight_based') {
    if (!hasValidWeight) {
      return {
        calculatedText: `${model.standard_dose} (กรอกน้ำหนักเพื่อคำนวณ)`,
        isCalculated: false,
        capped: false,
      };
    }

    const unit = model.unit || 'mg';
    if (model.mg_per_kg_min && model.mg_per_kg_max) {
      const rawMin = numericWeight * model.mg_per_kg_min;
      const rawMax = numericWeight * model.mg_per_kg_max;
      const cap = model.max_single_dose || Infinity;
      const effMin = Math.min(rawMin, cap);
      const effMax = Math.min(rawMax, cap);
      const capped = rawMax > cap;
      const roundedMin = formatNumber(effMin, unit);
      const roundedMax = formatNumber(effMax, unit);
      return {
        calculatedText: `${roundedMin}–${roundedMax} ${unit} ${model.frequency || ''}`.trim(),
        isCalculated: true,
        capped,
        capNote: capped ? `จำกัดสูงสุด ${model.max_single_dose} ${unit}/ครั้ง` : null,
      };
    }

    if (model.mg_per_kg) {
      const rawDose = numericWeight * model.mg_per_kg;
      const cap = model.max_single_dose || Infinity;
      const effDose = Math.min(rawDose, cap);
      const capped = rawDose > cap;
      const freq = model.frequency || '';
      const freqPart = freq ? (freq.startsWith('/') ? freq : ` ${freq}`) : '';
      return {
        calculatedText: `${formatNumber(effDose, unit)} ${unit}${freqPart}`.trim(),
        isCalculated: true,
        capped,
        capNote: capped ? `จำกัดสูงสุด ${model.max_single_dose} ${unit}/ครั้ง` : null,
      };
    }
  }

  return {
    calculatedText: `${model.standard_dose}${model.frequency ? ` ${model.frequency}` : ''}`,
    isCalculated: false,
    capped: false,
  };
}

function formatNumber(val, unit) {
  if (unit === 'units' || unit === 'mEq') {
    return Number(val.toFixed(1)).toString();
  }
  return Math.round(val).toString();
}

export function evaluateRenalAdjustment(drug, egfr) {
  const rules = drug?.renal_adjustment;
  const numericEgfr = Number(egfr);

  if (!Array.isArray(rules) || rules.length === 0 || egfr === '' || egfr === null || egfr === undefined) {
    return null;
  }
  if (!Number.isFinite(numericEgfr) || numericEgfr < 0) {
    return null;
  }

  const matched = rules.find((rule) => {
    const min = rule.egfr_min ?? 0;
    const max = rule.egfr_max ?? Infinity;
    return numericEgfr >= min && numericEgfr <= max;
  });

  return matched || null;
}

export function checkCpgFreshness(cpgMetadata, referenceDate = new Date()) {
  const reviewedStr = cpgMetadata?.last_reviewed_date;
  if (!reviewedStr) {
    return {
      isStale: true,
      daysOld: null,
      label: 'ไม่ระบุวันที่ทบทวน CPG',
    };
  }

  const reviewedDate = new Date(reviewedStr);
  if (Number.isNaN(reviewedDate.getTime())) {
    return {
      isStale: true,
      daysOld: null,
      label: 'รูปแบบวันที่ CPG ไม่ถูกต้อง',
    };
  }

  const diffMs = referenceDate.getTime() - reviewedDate.getTime();
  const daysOld = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  const isStale = daysOld > CPG_STALE_DAYS;

  return {
    isStale,
    daysOld,
    label: isStale
      ? `ข้อมูล CPG เกิน ${CPG_STALE_DAYS} วัน (${daysOld} วัน) — ควรตรวจสอบอัปเดต`
      : `ทบทวนล่าสุด ${daysOld} วันที่แล้ว`,
  };
}
