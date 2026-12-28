import { useState, useCallback, useRef, useEffect } from 'react';
import {
  useLocalStorage,
  STORAGE_KEYS,
  exportAllStorageData,
  importAllStorageData,
} from './hooks/useLocalStorage';
import { useCloudSync } from './hooks/useCloudSync';
import { INITIAL_CASES, INITIAL_SHIFTS } from './utils/seedDefaults';
import { downloadFile } from './utils/formatters';
import { rolloverCasesToToday } from './utils/clinicalUtils';
import AppNavigation from './components/AppNavigation';
import Toast from './components/Toast';
import WardBoardTab from './components/WardBoardTab';
import HandoverTab from './components/HandoverTab';
import StandingOrdersTab from './components/StandingOrdersTab';
import AlgorithmsTab from './components/AlgorithmsTab';
import ShiftRosterTab from './components/ShiftRosterTab';
import ProceduresLogTab from './components/ProceduresLogTab';
import RadiographicLibraryTab from './components/RadiographicLibraryTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('ward');
  const [algoTarget, setAlgoTarget] = useState(null);
  const [orderTarget, setOrderTarget] = useState(null);
  const [privacyMask, setPrivacyMask] = useLocalStorage(STORAGE_KEYS.PRIVACY_MASK, true);
  const [cases, setCases] = useLocalStorage(STORAGE_KEYS.CASES, INITIAL_CASES);
  const [shifts, setShifts] = useLocalStorage(STORAGE_KEYS.SHIFTS, INITIAL_SHIFTS);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const handleOpenAlgorithm = useCallback((disease, section) => {
    setAlgoTarget({ disease, section, ts: Date.now() });
    setActiveTab('algorithms');
  }, []);

  const handleOpenStandingOrder = useCallback((setting, protocolId) => {
    setOrderTarget({ setting, protocolId, ts: Date.now() });
    setActiveTab('orders');
  }, []);

  useEffect(() => {
    const checkRollover = () => {
      setCases((prev) => {
        const { cases: next, changed } = rolloverCasesToToday(prev);
        return changed ? next : prev;
      });
    };
    checkRollover();
    const onVisible = () => { if (document.visibilityState === 'visible') checkRollover(); };
    document.addEventListener('visibilitychange', onVisible);
    const interval = setInterval(checkRollover, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(interval);
    };
  }, [setCases]);

  const sync = useCloudSync({
    cases,
    setCases,
    shifts,
    setShifts,
    privacyMask,
    setPrivacyMask,
    showToast,
  });

  const handleToggleCaseTask = useCallback(
    (caseId, taskId) => {
      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                tasks: (c.tasks || []).map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
                updatedAt: new Date().toISOString(),
              }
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

  const handleDischargeCase = useCallback(
    ({ caseId, actionType }) => {
      setCases((prev) => prev.filter((c) => c.id !== caseId));
      showToast(`${actionType} และนำเคสออกจากกระดานเรียบร้อย`, 'info');
    },
    [setCases, showToast]
  );

  const handleBackupAll = useCallback(() => {
    const payload = exportAllStorageData();
    downloadFile(JSON.stringify(payload, null, 2), `extern-desk-backup-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Backup ข้อมูลทั้งหมด (เคสและตารางเวร) เป็น JSON แล้ว');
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
        sync={sync}
      />

      <main className="md:pl-64 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
          {activeTab === 'ward' && (
            <WardBoardTab
              cases={cases}
              setCases={setCases}
              privacyMask={privacyMask}
              showToast={showToast}
              onDischargeCase={handleDischargeCase}
            />
          )}
          {activeTab === 'handover' && (
            <HandoverTab cases={cases} onToggleTask={handleToggleCaseTask} privacyMask={privacyMask} showToast={showToast} />
          )}
          {activeTab === 'orders' && (
            <StandingOrdersTab
              cases={cases}
              onSendToCase={handleSendOrdersToCase}
              privacyMask={privacyMask}
              showToast={showToast}
              initialTarget={orderTarget}
              onOpenAlgorithm={handleOpenAlgorithm}
            />
          )}
          {activeTab === 'algorithms' && (
            <AlgorithmsTab initialTarget={algoTarget} onOpenStandingOrder={handleOpenStandingOrder} />
          )}
          {activeTab === 'radiology' && <RadiographicLibraryTab />}
          {activeTab === 'shifts' && (
            <ShiftRosterTab shifts={shifts} setShifts={setShifts} showToast={showToast} />
          )}
          {activeTab === 'procedures' && <ProceduresLogTab />}
        </div>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
