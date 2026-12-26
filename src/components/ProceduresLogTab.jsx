import { useState } from 'react';
import { Stethoscope, BookMarked } from 'lucide-react';
import ProcedureDeck from './ProcedureDeck';
import RotationLogbook from './RotationLogbook';

export default function ProceduresLogTab({
  logs,
  setLogs,
  reflection,
  setReflection,
  privacyMask,
  showToast,
}) {
  const [subTab, setSubTab] = useState('procedures');

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Procedures Checklist & Rotation Logbook
          </h1>
          <p className="text-xs text-slate-500">
            ขั้นตอนหัตถการ MDCU (สูติฯ / ER / Trauma / Med / Ped) และบันทึกสถิติเคสตลอด Rotation
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 self-start shadow-2xs">
          <button
            type="button"
            id="subtab-procedures"
            onClick={() => setSubTab('procedures')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'procedures'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            Procedures Checklist
          </button>
          <button
            type="button"
            id="subtab-logbook"
            onClick={() => setSubTab('logbook')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'logbook'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            Rotation Logbook ({logs.length})
          </button>
        </div>
      </div>

      {subTab === 'procedures' ? (
        <ProcedureDeck />
      ) : (
        <RotationLogbook
          logs={logs}
          setLogs={setLogs}
          reflection={reflection}
          setReflection={setReflection}
          privacyMask={privacyMask}
          showToast={showToast}
        />
      )}
    </section>
  );
}
