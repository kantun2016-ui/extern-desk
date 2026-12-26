# Extern Desk — Project Rules (GEMINI.md)

## Architecture & Code Discipline
- แยกไฟล์แต่ละ React component ไม่เกิน 200 บรรทัดอย่างเคร่งครัด
- แยก business logic, calculation และ formatting ไปไว้ใน `src/utils/` และ state persistence ใน `src/hooks/`
- ใช้เฉพาะ React + Tailwind CSS + `lucide-react` ห้ามติดตั้ง UI library หนักๆ เพิ่ม

## Privacy & Local-First + Cloud Sync Policy
- ระบบทำงานแบบ Local-first (`localStorage` + `IndexedDB`) และรองรับ Real-time Multi-Device Sync ผ่าน Firebase Auth + Firestore เฉพาะข้อมูลที่ไม่มี PII (ภาพ/วิดีโอแนบเก็บไว้เฉพาะในเครื่องเท่านั้น)
- ห้ามเก็บข้อมูลระบุตัวตนผู้ป่วย (PII) เช่น ชื่อ-นามสกุลจริง, HN, เลขบัตรประชาชน หรือเบอร์โทร ให้ใช้รหัสแทนตัวเท่านั้น
- ตั้งค่า Privacy Mask เป็น `ON` โดยเริ่มต้นเสมอ และต้องเบลอข้อมูลเคสทั้งหมดได้ใน 1 คลิก

## Clinical Safety & CPG Integrity
- ห้ามแต่งตัวเลขขนาดยา โปรโตคอล หรือปี CPG ที่ไม่แน่ใจหรือไม่ได้ตรวจสอบ
- รายการยาและ Standing Orders ที่ยังไม่ได้ยืนยันกับโรงพยาบาล ต้องระบุ:
  - `verification_status: "needs_hospital_check"`
  - `source_org: "PENDING_VERIFY"`
- แสดง Disclaimer และแจ้งเตือนเมื่อข้อมูล CPG มีอายุเกิน 180 วันเสมอ
- ข้อมูลทั้งหมดใช้เพื่อช่วยฝึกหัด/ทบทวนเท่านั้น ต้องตรวจสอบกับสูตรยาโรงพยาบาลและแพทย์ผู้ควบคุมก่อนสั่งการรักษาจริง
