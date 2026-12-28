import { useRef } from 'react';
import {
  ClipboardList,
  ArrowRightLeft,
  FileCheck2,
  GitBranch,
  CalendarDays,
  Stethoscope,
  ScanLine,
  Eye,
  EyeOff,
  Download,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import SyncControlCard from './SyncControlCard';

export const NAV_TABS = [
  { id: 'ward', label: 'Ward Board', shortLabel: 'Ward', icon: ClipboardList },
  { id: 'handover', label: 'Handover', shortLabel: 'Handover', icon: ArrowRightLeft },
  { id: 'orders', label: 'Standing Orders', shortLabel: 'Orders', icon: FileCheck2 },
  { id: 'algorithms', label: 'Clinical Algorithms', shortLabel: 'Algo', icon: GitBranch },
  { id: 'radiology', label: 'Radiographic Library', shortLabel: 'X-Ray', icon: ScanLine },
  { id: 'shifts', label: 'Shift Roster', shortLabel: 'Roster', icon: CalendarDays },
  { id: 'procedures', label: 'Procedures', shortLabel: 'หัตถการ', icon: Stethoscope },
];

export default function AppNavigation({
  activeTab,
  onSelectTab,
  privacyMask,
  onTogglePrivacy,
  onBackupAll,
  onRestoreAll,
  urgentCount,
  sync,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onRestoreAll(file);
    e.target.value = '';
  };

  return (
    <>
      <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleFileChange} className="hidden" aria-label="Restore backup JSON" />

      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900">Extern Desk</div>
            <div className="text-[11px] text-slate-500 font-medium">Ward & ER Assistant (Sync)</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
          {NAV_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                id={`nav-desktop-${id}`}
                onClick={() => onSelectTab(id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors border ${
                  isActive ? 'bg-teal-50 text-teal-800 border-teal-200/80' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                  {label}
                </span>
                {id === 'handover' && urgentCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-red-100 text-red-700">{urgentCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 bg-slate-50/70 space-y-2">
          <SyncControlCard sync={sync} />

          <button
            type="button"
            id="btn-privacy-desktop"
            onClick={onTogglePrivacy}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              privacyMask ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center gap-2">
              {privacyMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              Privacy Mask
            </span>
            <span className="uppercase">{privacyMask ? 'ON' : 'OFF'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" id="btn-backup-desktop" onClick={onBackupAll} className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100">
              <Download className="w-3.5 h-3.5" /> Backup
            </button>
            <button type="button" id="btn-restore-desktop" onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100">
              <Upload className="w-3.5 h-3.5" /> Restore
            </button>
          </div>

          <div className="flex items-center gap-1.5 px-1 pt-0.5 text-[10px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span>ห้ามเก็บชื่อจริง/HN • ภาพเก็บในเครื่องเท่านั้น</span>
          </div>
        </div>
      </aside>

      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Stethoscope className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-slate-900 truncate">Extern Desk</span>
        </div>
        <div className="flex items-center gap-1.5">
          <SyncControlCard sync={sync} compact />
          <button type="button" id="btn-privacy-mobile" onClick={onTogglePrivacy} className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border ${privacyMask ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
            {privacyMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{privacyMask ? 'Mask' : 'OFF'}</span>
          </button>
          <button type="button" aria-label="Backup JSON" onClick={onBackupAll} className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700">
            <Download className="w-4 h-4" />
          </button>
          <button type="button" aria-label="Restore JSON" onClick={() => fileInputRef.current?.click()} className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700">
            <Upload className="w-4 h-4" />
          </button>
        </div>
      </header>

      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-7 px-1 py-1.5 shadow-[0_-2px_10px_rgba(15,23,42,0.05)]">
        {NAV_TABS.map(({ id, shortLabel, icon: Icon }) => (
          <button key={id} type="button" id={`nav-mobile-${id}`} onClick={() => onSelectTab(id)} className={`relative flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium ${activeTab === id ? 'text-teal-700 bg-teal-50/70' : 'text-slate-500'}`}>
            <Icon className="w-4 h-4 mb-0.5" />
            <span className="truncate max-w-full">{shortLabel}</span>
            {id === 'handover' && urgentCount > 0 && <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-red-500" />}
          </button>
        ))}
      </nav>
    </>
  );
}
