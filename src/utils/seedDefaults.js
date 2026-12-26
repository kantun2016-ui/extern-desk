export const INITIAL_CASES = [
  {
    id: 'case-demo-1',
    code: 'M4-01',
    ward: 'Med 4',
    bed: '12',
    ageSex: '68M',
    dx: 'Community-Acquired Pneumonia (CURB-65 = 2) with mild AKI',
    priority: 'urgent',
    allergies: ['Penicillin'],
    weightKg: '65',
    creatinine: '2.2',
    crDate: '2026-12-23',
    soap: {
      s: 'ไข้ลดลงเล็กน้อยแต่ยังมีไข้ต่ำๆ ไอมีเสมหะเหลือง หอบเหนื่อยน้อยลง',
      o: 'BT 38.1°C, BP 108/68, HR 98, RR 22, SpO2 95% on O2 cannula 2 LPM; Lung: Rt lower crepitation ลดลงเล็กน้อย; Cr 2.2',
      a: 'Moderate CAP Day 3 with AKI (CrCl <30); persistent low-grade fever — review culture & renal dose',
      p: 'Follow up H/C & sputum C/S, verify renal dosing of IV ATB, monitor I/O & repeat BUN/Cr today',
    },
    soapHistory: [
      {
        date: '2026-12-25',
        s: 'ไข้ 2 วัน ไอมีเสมหะเหลือง หอบเหนื่อยมากขึ้นเล็กน้อย',
        o: 'BT 38.4°C, BP 102/64, HR 108, RR 24, SpO2 93% RA -> 96% on O2 3 LPM; Cr 1.8',
        a: 'Moderate CAP with prerenal AKI; improving oxygenation on low-flow O2',
        p: 'Continue empiric IV ATB (verify Penicillin allergy), gentle hydration, follow up H/C',
      },
      {
        date: '2026-12-24',
        s: 'แรกรับมีไข้สูง หนาวสั่น เหนื่อยหอบ 2 วันก่อนมา รพ.',
        o: 'BT 39.0°C, BP 96/60, HR 116, RR 26, SpO2 90% RA; CXR: RLL infiltration; Cr 1.6',
        a: 'CAP (CURB-65 = 2) with dehydration',
        p: 'Start O2, IV fluid, Hemoculture x 2 sites, empiric IV ATB',
      },
    ],
    tasks: [
      { id: 't-101', text: 'ตามผล Hemoculture x 2 sites และ Sputum C/S', dueTime: '14:00', done: false },
      { id: 't-102', text: 'ประเมิน Urine output เวรบ่าย (target >= 0.5 mL/kg/hr)', dueTime: '16:00', done: false },
    ],
    contingency: 'If SpO2 < 92% on O2 3 LPM or RR >= 30 -> titrate O2, stat ABG/VBG & notify Resident ทันที',
    updatedAt: '2026-12-26T08:00:00.000Z',
  },
  {
    id: 'case-demo-2',
    code: 'M4-02',
    ward: 'Med 4',
    bed: '05',
    ageSex: '74F',
    dx: 'ADHF (HFrEF) precipitated by dietary salt indiscretion',
    priority: 'watch',
    allergies: [],
    weightKg: '58',
    creatinine: '1.9',
    crDate: '2026-12-25',
    soap: {
      s: 'นอนราบได้ดีขึ้น ขาบวมลดลง ปัสสาวะออกดี',
      o: 'BP 126/74, HR 82 (AF), SpO2 97% RA; JVP 3 cm above SA; Net I/O -950 mL',
      a: 'ADHF responding well to IV Furosemide; CrCl <30 monitor K+ & Cr',
      p: 'Strict I/O, daily BW, check morning Electrolytes & BUN/Cr, plan oral diuretic switch',
    },
    soapHistory: [
      {
        date: '2026-12-25',
        s: 'นอนราบไม่ได้ เหนื่อยหอบ ขาบวม 2 ข้าง',
        o: 'BP 142/86, HR 96 (AF), SpO2 92% RA; Bilateral basal crepitations; JVP 5 cm',
        a: 'ADHF with volume overload',
        p: 'IV Furosemide, fluid restriction 1,000 mL/day, low-salt diet, 12-lead EKG',
      },
    ],
    tasks: [
      { id: 't-201', text: 'ตามผล Serum K+ และ Cr หลังให้ IV Furosemide', dueTime: '18:00', done: false },
      { id: 't-202', text: 'บันทึก Daily body weight เช้าพรุ่งนี้', dueTime: '06:00', done: false },
    ],
    contingency: 'If Urine output < 100 mL/2hr after IV Furosemide or SBP < 95 -> notify Resident พิจารณาปรับขนาดยาขับปัสสาวะ',
    updatedAt: '2026-12-26T08:15:00.000Z',
  },
  {
    id: 'case-demo-3',
    code: 'S2-04',
    ward: 'Surg 2',
    bed: '09',
    ageSex: '42M',
    dx: 'Post-op Day 2 Laparoscopic Appendectomy (Uncomplicated)',
    priority: 'stable',
    allergies: ['NSAIDs'],
    weightKg: '72',
    creatinine: '0.9',
    crDate: '2026-12-25',
    soap: {
      s: 'ปวดแผลลดลง ผายลมแล้ว เริ่มจิบน้ำได้ดี ไม่มีคลื่นไส้',
      o: 'Afebrile, V/S stable; Abdomen soft, minimal tenderness at port sites, dressing dry & intact',
      a: 'Post-op recovery progressing well',
      p: 'Step up to soft diet, oral Paracetamol (avoid NSAIDs), plan discharge tomorrow',
    },
    soapHistory: [
      {
        date: '2026-12-25',
        s: 'ปวดแผลผ่าตัดเล็กน้อย ยังไม่ผายลม',
        o: 'BT 37.3°C, V/S stable, bowel sound hypoactive, wound dry',
        a: 'Post-op Day 1 uncomplicated',
        p: 'NPO -> sip water, IV analgesia, early ambulation',
      },
    ],
    tasks: [
      { id: 't-301', text: 'เตรียม Discharge summary และใบนัดตัดไหม OPD ศัลยกรรม', dueTime: '11:00', done: false },
    ],
    contingency: 'If fever > 38°C or worsening abdominal pain -> examine abdomen & notify Surgery Resident',
    updatedAt: '2026-12-26T08:20:00.000Z',
  },
];

export const INITIAL_LOGS = [
  {
    id: 'log-demo-1',
    date: '2026-12-24',
    department: 'Med',
    title: 'Hemoculture x 2 sites (CAP with sepsis)',
    role: 'Perform',
    note: 'ใช้ 2% Chlorhexidine รอแห้งครบ 30 วินาทีก่อนเจาะ 2 ตำแหน่งแยกกัน',
  },
  {
    id: 'log-demo-2',
    date: '2026-12-25',
    department: 'ER',
    title: 'Simple Interrupted Suturing (Forearm laceration 3 cm)',
    role: 'Assist',
    note: 'ตรวจ distal neurovascular ก่อนฉีดยาชาและฝึกผูก Surgeon knot',
  },
];

export const INITIAL_SHIFTS = {
  '2026-12-25': { type: 'day', ward: 'Med 4', note: 'Ward round เช้า' },
  '2026-12-26': { type: 'call24', ward: 'Med 4 / ER', note: 'เวร 24 ชม. เสาร์' },
  '2026-12-27': { type: 'postcall', ward: 'Med 4', note: 'Round เสร็จพัก Post-call' },
  '2026-12-29': { type: 'evening', ward: 'Med 4', note: 'เวรบ่าย 16:00–24:00' },
};

export const DEFAULT_REFLECTION = `### 1. เหตุการณ์ / เคสที่ได้เรียนรู้ (What happened)
- 

### 2. สิ่งที่ทำได้ดี (What went well)
- 

### 3. จุดที่ต้องปรับปรุง & ความรู้ที่ต้องทบทวน (Areas to improve)
- 

### 4. แผนพัฒนาครั้งต่อไป (Action plan)
- `;
