# Extern Desk — Point-of-Care & Ward/ER Assistant (PWA)

Local-first PWA web application designed for medical externs / interns (`localStorage` + `IndexedDB` for local media + optional **Real-Time Multi-Device Sync** via Firebase Auth & Firestore Enterprise so PC and mobile stay in sync simultaneously, de-identified case tracking with default-ON Privacy Mask).

## Features (5 Focused Modules)
- **Real-Time Multi-Device Sync (PC ⇄ Mobile)**: Sign in with the same Google Account on desktop and mobile to sync Ward Cases (SOAP, tasks, CrCl parameters), Shift Roster, and Privacy Mask live via Cloud Firestore (`onSnapshot`) while keeping clinical photos/videos local-only in IndexedDB.
- **Ward Round & Case Tracker**:
  - De-identified cases (`code`, `ward`, `bed`, `age/sex`, `priority`), drug allergies, weight, Cr + lab date.
  - **Automatic Cockcroft-Gault CrCl & Renal Dose Alerts** calculated automatically for every case (`<15`, `<30`, `<60` mL/min warnings).
  - **Multi-Day SOAP Comparison**: Compare S/O/A/P side-by-side across all hospital days (Start New Day archives daily SOAP and clears completed tasks).
  - **Smart Daily Suggestions**: Analyzes case overview + multi-day SOAP trends to recommend follow-up actions with 1-click `+ Task`.
  - **Per-Case Photo & Video Uploads (IndexedDB)**: Attach de-identified wound, lab, EKG, or imaging photos/videos per case (blurred when Privacy Mask is ON, stored locally only).
  - **All-Ward Task Timeline** sorted by due time + **Discharge/Transfer** from Ward Board.
- **Handover & Sign-out Builder**: Auto-synced from Ward Board with Auto CrCl badges, Hospital PDPA banner, and default-ON Strict De-ID mode for LINE/chat.
- **Standing Orders (59 Protocols — ER, กุมาร, สูติฯ, Ward — CPG & Standard Textbook Referenced)**:
  - **ER (28 protocols)**: Hypertensive Emergency, Dog/Animal Bite (WHO Cat I–III, Rabies PEP, RIG, Tetanus, ATB), ACS, Acute Stroke, Sepsis, Anaphylaxis, Acute Abdomen, Snakebite (Thai CPG 2568), Status Epilepticus, Hyperkalemia, Hypoglycemia, Tachyarrhythmia, Bradycardia, Poisoning (Paracetamol/Organophosphate), Major Trauma (ATLS 11e), Acute Pulmonary Edema (SCAPE), Acute PE (AHA/ACC 2026), Pneumothorax, Heat Stroke, Thyroid Storm, Oncologic Emergency, Acute Burn, Traumatic Brain Injury (Thai TBI CPG), Acute Aortic Dissection, Cardiac Tamponade, Acute Agitation & Psychiatric Emergency (2026), Drowning & Submersion Injury (AHA/AAP), Acute Spine & Spinal Cord Injury (ATLS 11e) — **every ER protocol includes Pediatric Dose & Caution**, CPG/Textbook `evidence_basis`, and yellow `review_highlights`.
  - **Pediatrics (12 protocols)**: Croup, Pediatric Asthma (Thai CPG), Febrile Seizure, AGE/Dehydration, Dengue/DHF, Bronchiolitis, Pediatric CAP, Pediatric UTI (NephroThai/Thai CPG), Neonatal Jaundice, Pediatric DKA, Neonatal Resuscitation (AHA/AAP NRP 2025), Neonatal Hypoglycemia (AAP Clinical Report).
  - **OB-GYN (11 protocols)**: Preeclampsia/Eclampsia (MgSO4), PPH (4Ts), Preterm Labor, PPROM/PROM, Ruptured Ectopic, Antepartum Hemorrhage (Previa/Abruption), Hyperemesis Gravidarum, PID/TOA, GDM, Chorioamnionitis, Induction of Labor & Cervical Ripening (RTCOG / ACOG 2025).
  - **Ward (8 protocols)**: CAP, Complicated UTI, ADHF, Asthma/COPD (GOLD 2026), DKA, Acute UGIB, Alcohol Withdrawal / Delirium Tremens, Acute Delirium.
  - Inline Allergy Conflict blocking + Auto CrCl alerts when sending to a case.
- **Shift Roster**: Monthly duty schedule, fatigue/post-call warnings, hour stats, Copy & `.ics` export.
- **Procedures Checklist**: 23 high-yield clinical procedures (including Normal Labor, PV/Bishop Score, full OB-GYN CTA 1–9 procedures, Endotracheal Intubation, Mechanical Ventilator Setup/DOPE, Needle/Tube Thoracostomy ICD, Paracentesis, Ophthalmic Exam/Lid Eversion/FB Removal, Anterior/Posterior Nasal Packing for Epistaxis, Fracture Splinting & Open Fracture, Hemoculture, Foley, NG Tube, Suturing, LP) with 5 department filters, search, checklists, red flags, and yellow review highlights.

## Run Locally
```bash
npm install
npm run dev
```
