# Extern Desk — Point-of-Care & Ward/ER Assistant (PWA)

Local-first PWA web application designed for medical externs / interns (`localStorage` + `IndexedDB` for local media only, zero backend, de-identified case tracking with default-ON Privacy Mask).

## Features (5 Focused Modules)
- **Ward Round & Case Tracker**:
  - De-identified cases (`code`, `ward`, `bed`, `age/sex`, `priority`), drug allergies, weight, Cr + lab date.
  - **Automatic Cockcroft-Gault CrCl & Renal Dose Alerts** calculated automatically for every case (`<15`, `<30`, `<60` mL/min warnings).
  - **Multi-Day SOAP Comparison**: Compare S/O/A/P side-by-side across all hospital days (Start New Day archives daily SOAP and clears completed tasks).
  - **Smart Daily Suggestions**: Analyzes case overview + multi-day SOAP trends to recommend follow-up actions with 1-click `+ Task`.
  - **Per-Case Photo & Video Uploads (IndexedDB)**: Attach de-identified wound, lab, EKG, or imaging photos/videos per case (blurred when Privacy Mask is ON).
  - **All-Ward Task Timeline** sorted by due time + **Discharge/Transfer** sending diagnosis-only to Logbook.
- **Handover & Sign-out Builder**: Auto-synced from Ward Board with Auto CrCl badges, Hospital PDPA banner, and default-ON Strict De-ID mode for LINE/chat.
- **Standing Orders (42 Protocols — ER, กุมาร, สูติฯ, Ward)**:
  - **ER (16 protocols)**: Hypertensive Emergency, Dog/Animal Bite (WHO Cat I–III, Rabies PEP, RIG, Tetanus, ATB), ACS, Acute Stroke, Sepsis, Anaphylaxis, Acute Abdomen, Snakebite, Status Epilepticus, Hyperkalemia, Hypoglycemia, Tachyarrhythmia, Bradycardia, Poisoning (Paracetamol/Organophosphate), Major Trauma (ATLS), Acute Pulmonary Edema (SCAPE) — **every ER protocol includes Pediatric Dose & Caution**.
  - **Pediatrics (10 protocols)**: Croup, Pediatric Asthma, Febrile Seizure, AGE/Dehydration, Dengue/DHF, Bronchiolitis, Pediatric CAP, Pediatric UTI, Neonatal Jaundice, Pediatric DKA.
  - **OB-GYN (10 protocols)**: Preeclampsia/Eclampsia (MgSO4), PPH (4Ts), Preterm Labor, PPROM/PROM, Ruptured Ectopic, Antepartum Hemorrhage (Previa/Abruption), Hyperemesis Gravidarum, PID/TOA, GDM, Chorioamnionitis.
  - **Ward (6 protocols)**: CAP, Complicated UTI, ADHF, Asthma/COPD, DKA, Acute UGIB.
  - Inline Allergy Conflict blocking + Auto CrCl alerts when sending to a case.
- **Shift Roster**: Monthly duty schedule, fatigue/post-call warnings, hour stats, Copy & `.ics` export.
- **OSCE & Rotation Logbook**: 5 core procedures with checklists, red flags, OSCE flashcards, and rotation logbook + reflection draft.

## Run Locally
```bash
npm install
npm run dev
```
