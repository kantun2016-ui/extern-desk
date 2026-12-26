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
    creatinine: '1.8',
    crDate: '2026-12-25',
    soap: {
      s: 'ไข้ 2 วัน ไอมีเสมหะเหลือง หอบเหนื่อยมากขึ้นเล็กน้อย ไม่เจ็บหน้าอก',
      o: 'BT 38.4°C, BP 102/64, HR 108, RR 24, SpO2 93% RA -> 96% on O2 cannula 3 LPM; Lung: Rt lower crepitation; Cr 1.8 (baseline 1.0)',
      a: 'Moderate CAP with prerenal AKI; improving oxygenation on low-flow O2',
      p: 'Continue empiric IV ATB (verify renal dose & Penicillin allergy), gentle hydration, follow up H/C & sputum C/S, repeat BUN/Cr tomorrow',
    },
    previousSoap: {
      s: 'แรกรับมีไข้สูง หนาวสั่น เหนื่อยหอบ',
      o: 'BT 39.0°C, BP 96/60, SpO2 90% RA, Cr 1.6',
      a: 'Moderate CAP with dehydration',
      p: 'Start O2, IV fluid, Hemoculture x 2, empiric ATB',
    },
    previousSoapDate: '2026-12-24',
    tasks: [
      { id: 't-101', text: 'ตามผล Hemoculture x 2 sites และ Sputum Gram stain', dueTime: '14:00', done: false },
      { id: 't-102', text: 'ประเมิน Urine output เวรบ่าย (target >= 0.5 mL/kg/hr)', dueTime: '16:00', done: false },
      { id: 't-103', text: 'เช็ก CXR portable film กับ Resident', dueTime: '09:00', done: true },
    ],
    contingency: 'If SpO2 < 92% on O2 3 LPM or RR >= 30 -> titrate O2, stat ABG/VBG & notify Resident ทันที',
    updatedAt: '2026-12-25T08:00:00.000Z',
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
    creatinine: '2.1',
    crDate: '2026-12-25',
    soap: {
      s: 'นอนราบไม่ได้ดีขึ้นหลังได้ยาขับปัสสาวะ ขาบวมลดลงเล็กน้อย',
      o: 'BP 128/76, HR 84 (AF), SpO2 97% RA; JVP 4 cm above SA; Bilateral basal fine crepitations; Net I/O -850 mL',
      a: 'ADHF responding to IV Furosemide; monitor K+ and Cr',
      p: 'Strict I/O, daily BW, check morning Electrolytes & BUN/Cr, prepare GDMT optimization before D/C',
    },
    tasks: [
      { id: 't-201', text: 'ตามผล Serum K+ และ Cr หลังให้ IV Furosemide', dueTime: '18:00', done: false },
      { id: 't-202', text: 'บันทึก Daily body weight เช้าพรุ่งนี้', dueTime: '06:00', done: false },
    ],
    contingency: 'If Urine output < 100 mL/2hr after IV Furosemide or SBP < 95 -> notify Resident พิจารณาปรับขนาดยาขับปัสสาวะ',
    updatedAt: '2026-12-25T08:15:00.000Z',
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
    crDate: '2026-12-24',
    soap: {
      s: 'ปวดแผลลดลง ผายลมแล้ว เริ่มจิบน้ำได้ดี ไม่มีคลื่นไส้',
      o: 'Afebrile, V/S stable; Abdomen soft, minimal tenderness at port sites, dressing dry & intact',
      a: 'Post-op recovery progressing well',
      p: 'Step up to soft diet, switch to oral analgesia (avoid NSAIDs), plan discharge tomorrow if tolerating diet',
    },
    tasks: [
      { id: 't-301', text: 'เตรียม Discharge summary และใบนัดตัดไหม OPD ศัลยกรรม', dueTime: '11:00', done: false },
    ],
    contingency: 'If fever > 38°C or worsening abdominal pain -> examine abdomen & notify Surgery Resident',
    updatedAt: '2026-12-25T08:20:00.000Z',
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
