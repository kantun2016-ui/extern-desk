# Extern Desk — Point-of-Care & Ward Assistant

Local-first PWA web application designed for medical externs / interns (`localStorage` only, zero backend, de-identified case tracking with default-ON Privacy Mask).

## Features
- **Ward Round & Case Tracker**: De-identified cases (`code`, `ward`, `bed`, `age/sex`, `priority`), drug allergies, weight, Cr + lab date (auto-estimated CKD-EPI eGFR), collapsible S/O/A/P with Yesterday comparison, timed pending tasks + all-ward task timeline, Start New Day reset, and Discharge/Transfer (diagnosis-only) to Logbook.
- **Handover & Sign-out Builder**: Auto-synced from Ward Board with Hospital PDPA warning and Strict De-ID mode for LINE/chat.
- **Drug-Dose Handbook & CPG**: Real-time weight dosing, eGFR renal alerts, active-case allergy cross-checking, >180-day CPG staleness check, High-Alert verification workflow ("บันทึกการตรวจทาน"), and JSON Import/Export.
- **Standing Orders (ER & Ward)**: 8 common Thai ER protocols (including Hypertensive Emergency, Dog Bite Wound with WHO Cat I–III / RIG / Vaccine / Tetanus / ATB, ACS, Acute Stroke, Sepsis, Anaphylaxis, Acute Abdomen, Snakebite) + 6 Ward protocols, with inline allergy conflict blocking.
- **Clinical Diagnostic Scores**: Wells' PE, Wells' DVT, CURB-65, CHA2DS2-VASc, Cockcroft-Gault CrCl, and Anion Gap / Corrected Na.
- **Shift Roster**: Monthly duty schedule, fatigue/post-call alerts, monthly hour stats, Copy & `.ics` calendar export.
- **OSCE & Rotation Logbook**: 5 core procedures with equipment checklists, red flags, OSCE flashcards, and rotation logbook + reflection draft.
- **Offline PWA**: Installable on mobile home screen with offline Service Worker caching + full JSON Backup/Restore.

## Development
```bash
npm install
npm run dev
```

## Production Build & Run
```bash
npm run build
npm start
```

> **Clinical Disclaimer**: For educational and clinical workflow assistance only. Never store real patient names or HN. Always verify drug doses, renal adjustments, and standing orders with hospital formularies and supervising physicians.
