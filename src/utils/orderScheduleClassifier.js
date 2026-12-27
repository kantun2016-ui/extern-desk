export const ORDER_SCHEDULE_META = [
  {
    key: 'one_day',
    title: 'Order for One Day',
    subtitle: 'คำสั่งทำครั้งเดียว • Stat / Lab / Imaging / Bolus / Consult / Vaccine',
    panelClass: 'border-amber-200/90 bg-white',
    bannerClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
    badgeClass: 'bg-white/20 text-white',
    tagLabel: 'ONE DAY',
  },
  {
    key: 'continue',
    title: 'Order for Continuation',
    subtitle: 'คำสั่งต่อเนื่อง • Monitoring / Diet / Maintenance / ยาตามเวลา / Notify',
    panelClass: 'border-teal-200/90 bg-white',
    bannerClass: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white',
    badgeClass: 'bg-white/20 text-white',
    tagLabel: 'CONTINUE',
  },
];

export function getOrderItemText(rawItem) {
  if (rawItem && typeof rawItem === 'object') return String(rawItem.text || '');
  return String(rawItem || '');
}

export function classifyOrderSchedule(categoryKey, rawItem) {
  if (rawItem && typeof rawItem === 'object' && (rawItem.schedule === 'one_day' || rawItem.schedule === 'continue')) {
    return rawItem.schedule;
  }
  const text = getOrderItemText(rawItem);

  if (categoryKey === 'red_flags') return 'continue';

  if (categoryKey === 'investigations') {
    const isOngoingDaily = /(ทุกวัน|\bdaily\b|\bq24h\b|ติดตาม.*ทุก\s*\d+\s*วัน)/i.test(text);
    const isInitial = /(stat|แรกรับ|ก่อนให้|ก่อนเริ่ม|pre-op|consult|ถ่ายภาพ|x-ray|cxr|ct\b|ekg|ecg|ua\b|hemoculture|crossmatch|baseline|fast\b|ultrasound)/i.test(text);
    return isOngoingDaily && !isInitial ? 'continue' : 'one_day';
  }

  if (categoryKey === 'monitoring') {
    const hasOngoing = /(q\d+|ทุก\s*\d+|continuous|record|keep|observe|monitor|serial|ตลอด|post-resuscitation|จัดระดับ|o2 therapy|titrate|เฝ้าระวัง|ประเมินอาการ|คลำความแข็ง|ตวงปริมาณ|strict i\/o)/i.test(text);
    const isImmediateOnly = /(แรกรับ|ภายใน\s*\d+\s*นาที|apgar|12-lead ekg|bedside|initial)/i.test(text);
    return isImmediateOnly && !hasOngoing ? 'one_day' : 'continue';
  }

  if (categoryKey === 'fluids_diet') {
    const startsWithNpoOrDiet = /^(\s*\*{0,2})(npo|soft diet|regular diet|low salt|dm diet|clear liquid|encourage oral|จำกัดสารน้ำ|fluid restrict|breastfeed|ebm|bed rest|head elevation|elevat|immobiliz|ng feed|oral hydration|iv fluid|iv hydration|maintenance|diet)/i.test(text);
    const isImmediateResus = /(เปิด\s*(large-bore\s*)?iv|iv access|bolus|โหลด|resuscitat|ล้างแผล|primary closure|volume expansion|warmed|delayed cord|เตรียมอุปกรณ์|นอนราบยกขาสูง|blood transfusion|prc\s*\d|ffp|cryoprecipitate)/i.test(text);
    if (startsWithNpoOrDiet && !isImmediateResus) return 'continue';
    if (isImmediateResus && !/(mL\/hr|ml\/hr|maintenance|soft diet|regular diet|จำกัดสารน้ำ)/i.test(text)) return 'one_day';
    const hasContinueFluidDiet = /(soft diet|regular diet|low salt|dm diet|encourage oral|oral hydration|maintenance fluid|mL\/hr|ml\/hr|จำกัดสารน้ำ|fluid restriction|bed rest|head elevation|sitz bath|ประคบเย็น|npo)/i.test(text);
    return hasContinueFluidDiet ? 'continue' : 'one_day';
  }

  if (categoryKey === 'medications') {
    const isStrongOneDay = /(rabies vaccine|\brig\b|erig|hrig|tetanus vaccine|tetanus prophylaxis|tetanus immunoglobulin|\btig\b|wound care ที่ er|cardioversion|defibrillat|adenosine|atropine|adrenaline 1:1,000|epinephrine.*(uvc|io|im|iv push|q3[–-]5min)|antivenom|เซรุ่ม|naloxone|flumazenil|activated charcoal|tranexamic acid|txa 1 g|methylergonovine|misoprostol|carboprost|d50w|d10w.*bolus|10% calcium gluconate|assisted ventilation|chest compressions|nebulizer.*q20min|q20min x 3|x 1 dose|ครั้งเดียว|single dose|loading only|stat\b.*ครั้งเดียว)/i.test(text);
    const isStrongContinue = /(\bq(4|6|8|12|24|48)h\b|\bq\d+[–-]\d+h\b|\b(od|bid|tid|qid|hs|prn)\b|maintenance|continuous.*(drip|infusion)|iv infusion|drip\s*\d|ทุก\s*\d+\s*(ชม\.|ชั่วโมง|วัน)|วันละ|นาน\s*\d+|3[–-]5\s*วัน|5[–-]7\s*วัน|7[–-]14\s*วัน|10[–-]14\s*วัน|for\s+\d+\s*(day|wk)|empiric iv|ปรับยาโรคประจำตัว|หยุด\/ปรับยา|taper|prophylactic antibiotic|home med)/i.test(text);

    if (isStrongContinue && !/(tetanus prophylaxis|rabies vaccine|\brig\b|\btig\b)/i.test(text)) {
      return 'continue';
    }
    if (isStrongOneDay) return 'one_day';
    if (/(bolus|load|stat|iv push|im\b|พ่น|ฉีด|ใน\s*\d+[–-]?\d*\s*นาที|ภายใน\s*1\s*ชม\.|acute severe|1st-line|first-line|2nd-line|analgesia|sedat|intubat|rsi)/i.test(text)) {
      return 'one_day';
    }
    return 'continue';
  }

  return 'one_day';
}

export function splitProtocolBySchedule(protocol, categoryMeta) {
  const result = {
    one_day: { total: 0, groups: [] },
    continue: { total: 0, groups: [] },
  };
  categoryMeta.forEach((meta) => {
    const rawItems = protocol?.categories?.[meta.key] || [];
    const oneDayItems = [];
    const contItems = [];
    rawItems.forEach((raw, idx) => {
      const entry = { idx, text: getOrderItemText(raw) };
      if (classifyOrderSchedule(meta.key, raw) === 'one_day') oneDayItems.push(entry);
      else contItems.push(entry);
    });
    if (oneDayItems.length > 0) {
      result.one_day.groups.push({ ...meta, items: oneDayItems });
      result.one_day.total += oneDayItems.length;
    }
    if (contItems.length > 0) {
      result.continue.groups.push({ ...meta, items: contItems });
      result.continue.total += contItems.length;
    }
  });
  return result;
}
