import { useState, useCallback, useRef } from 'react';
import {
  useLocalStorage,
  STORAGE_KEYS,
  exportAllStorageData,
  importAllStorageData,
} from './hooks/useLocalStorage';
import {
  INITIAL_CASES,
  INITIAL_LOGS,
  INITIAL_SHIFTS,
  DEFAULT_REFLECTION,
} from './utils/seedDefaults';
import { downloadFile } from './utils/formatters';
import defaultDrugs from './data/drugs.json';
import AppNavigation from './components/AppNavigation';
import Toast from './components/Toast';
import WardBoardTab from './components/WardBoardTab';
import HandoverTab from './components/HandoverTab';
import DrugCpgTab from './components/DrugCpgTab';
import StandingOrdersTab from './components/StandingOrdersTab';
import DiagnosticScoresTab from './components/DiagnosticScoresTab';
import ShiftRosterTab from './components/ShiftRosterTab';
import ProceduresLogTab from './components/ProceduresLogTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('ward');
  const [drugCaseId, setDrugCaseId] = useState('');
  const [privacyMask, setPrivacyMask] = useLocalStorage(STORAGE_KEYS.PRIVACY_MASK, true);
  const [cases, setCases] = useLocalStorage(STORAGE_KEYS.CASES, INITIAL_CASES);
  const [drugs, setDrugs] = useLocalStorage(STORAGE_KEYS.DRUGS, defaultDrugs);
  const [logs, setLogs] = useLocalStorage(STORAGE_KEYS.LOGS, INITIAL_LOGS);
  const [shifts, setShifts] = useLocalStorage(STORAGE_KEYS.SHIFTS, INITIAL_SHIFTS);
  const [reflection, setReflection] = useLocalStorage(STORAGE_KEYS.REFLECTION, DEFAULT_REFLECTION);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const handleToggleCaseTask = useCallback(
    (caseId, taskId) => {
      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? { ...c, tasks: (c.tasks || []).map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
            : c
        )
      );
    },
    [setCases]
  );

  const handleSendOrdersToCase = useCallback(
    (caseId, orderTexts) => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return;
      const baseTime = Date.now();
      const newTasks = orderTexts.map((text, idx) => ({ id: `so-${baseTime}-${idx}`, text, dueTime: '', done: false }));
      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? { ...c, tasks: [...(c.tasks || []), ...newTasks], updatedAt: new Date().toISOString() }
            : c
        )
      );
      showToast(`ส่ง ${newTasks.length} รายการเข้าเคส ${target.code} บน Ward Board แล้ว`);
    },
    [cases, setCases, showToast]
  );

  const handleOpenDrugsForCase = useCallback(
    (caseItem) => {
      setDrugCaseId(caseItem.id);
      setActiveTab('drugs');
      showToast(`เปิดหน้ายาพร้อมข้อมูลน้ำหนัก/ค่าไต/ประวัติแพ้ของเคส ${caseItem.code}`, 'info');
    },
    [showToast]
  );

  const handleDischargeToLogbook = useCallback(
    ({ caseId, actionType, sendToLogbook, logEntry }) => {
      setCases((prev) => prev.filter((c) => c.id !== caseId));
      if (drugCaseId === caseId) setDrugCaseId('');
      if (sendToLogbook && logEntry) {
        setLogs((prev) => [logEntry, ...prev]);
        showToast(`${actionType} เรียบร้อย และส่งเฉพาะชื่อโรคเข้า Rotation Logbook แล้ว`);
      } else {
        showToast(`${actionType} และนำเคสออกจากกระดานแล้ว`, 'info');
      }
    },
    [drugCaseId, setCases, setLogs, showToast]
  );

  const handleBackupAll = useCallback(() => {
    const payload = exportAllStorageData();
    downloadFile(JSON.stringify(payload, null, 2), `extern-desk-backup-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Backup ข้อมูลทั้งหมด (รวมตารางเวร) เป็น JSON แล้ว');
  }, [showToast]);

  const handleRestoreAll = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const count = importAllStorageData(String(reader.result));
          showToast(`Restore ข้อมูลสำเร็จ (${count} ชุดข้อมูล)`);
        } catch (err) {
          showToast(`Restore ไม่สำเร็จ: ${err.message}`, 'error');
        }
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const urgentCount = cases.filter((c) => c.priority === 'urgent').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AppNavigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        privacyMask={privacyMask}
        onTogglePrivacy={() => setPrivacyMask((v) => !v)}
        onBackupAll={handleBackupAll}
        onRestoreAll={handleRestoreAll}
        urgentCount={urgentCount}
      />

      <main className="md:pl-64 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
          {activeTab === 'ward' && (
            <WardBoardTab
              cases={cases}
              setCases={setCases}
              privacyMask={privacyMask}
              showToast={showToast}
              onOpenDrugsForCase={handleOpenDrugsForCase}
              onDischargeToLogbook={handleDischargeToLogbook}
            />
          )}
          {activeTab === 'handover' && (
            <HandoverTab cases={cases} onToggleTask={handleToggleCaseTask} privacyMask={privacyMask} showToast={showToast} />
          )}
          {activeTab === 'drugs' && (
            <DrugCpgTab
              drugs={drugs}
              setDrugs={setDrugs}
              cases={cases}
              activeCaseId={drugCaseId}
              onSelectActiveCase={setDrugCaseId}
              privacyMask={privacyMask}
              showToast={showToast}
            />
          )}
          {activeTab === 'scores' && (
            <DiagnosticScoresTab cases={cases} onSendToCase={handleSendOrdersToCase} privacyMask={privacyMask} showToast={showToast} />
          )}
          {activeTab === 'orders' && (
            <StandingOrdersTab cases={cases} onSendToCase={handleSendOrdersToCase} privacyMask={privacyMask} showToast={showToast} />
          )}
          {activeTab === 'shifts' && (
            <ShiftRosterTab shifts={shifts} setShifts={setShifts} showToast={showToast} />
          )}
          {activeTab === 'procedures' && (
            <ProceduresLogTab
              logs={logs}
              setLogs={setLogs}
              reflection={reflection}
              setReflection={setReflection}
              privacyMask={privacyMask}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
