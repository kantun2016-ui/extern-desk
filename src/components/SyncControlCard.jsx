import { Cloud, CloudOff, RefreshCw, LogIn, LogOut, ExternalLink } from 'lucide-react';
import { getStandaloneUrl } from '../utils/firebase';

const STATUS_META = {
  synced: { label: 'Live Sync', dot: 'bg-emerald-500 animate-pulse', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  syncing: { label: 'กำลังซิงก์...', dot: 'bg-sky-500 animate-ping', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  connecting: { label: 'กำลังเชื่อมต่อ...', dot: 'bg-amber-500', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  error: { label: 'Sync มีปัญหา', dot: 'bg-red-500', cls: 'bg-red-50 text-red-700 border-red-200' },
  local: { label: 'Local Only', dot: 'bg-slate-400', cls: 'bg-white text-slate-700 border-slate-200' },
};

export default function SyncControlCard({ sync, compact = false }) {
  const { user, syncStatus, lastSyncedAt, needsStandaloneBrowser, handleSignIn, handleSignOut } = sync;
  const meta = STATUS_META[syncStatus] || STATUS_META.local;
  const timeStr = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '';

  if (compact) {
    if (!user) {
      return (
        <button
          type="button"
          id="btn-sync-mobile"
          onClick={handleSignIn}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
          title="เข้าสู่ระบบ Google เพื่อซิงก์คอม ⇄ มือถือ"
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>Sync</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        id="btn-sync-mobile-active"
        onClick={handleSignOut}
        className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border ${meta.cls}`}
        title={`กำลังซิงก์บัญชี ${user.email} (แตะเพื่อออกจากระบบ)`}
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
        <span>{syncStatus === 'syncing' ? 'Sync...' : 'Live'}</span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
          {user ? <Cloud className="w-3.5 h-3.5 text-emerald-600" /> : <CloudOff className="w-3.5 h-3.5 text-slate-400" />}
          Sync คอม ⇄ มือถือ
        </span>
        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border ${meta.cls}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      {user ? (
        <div className="space-y-1.5">
          <div className="text-[11px] text-slate-600 truncate" title={user.email || ''}>
            {user.email || user.displayName}
          </div>
          {timeStr && (
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <RefreshCw className="w-2.5 h-2.5" /> อัปเดตล่าสุด {timeStr}
            </div>
          )}
          <button
            type="button"
            id="btn-signout-sync"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="w-3 h-3" /> ออกจากระบบ Sync
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <button
            type="button"
            id="btn-signin-sync"
            onClick={handleSignIn}
            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 shadow-2xs"
          >
            <LogIn className="w-3.5 h-3.5" /> Sign in with Google
          </button>
          <p className="text-[10px] text-slate-500 leading-snug">
            เข้าบัญชีเดียวกันทั้งคอมและมือถือเพื่อซิงก์เคส/ตารางเวรแบบ Real-time
          </p>
        </div>
      )}

      {needsStandaloneBrowser && (
        <a
          href={getStandaloneUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100"
        >
          <ExternalLink className="w-3 h-3" /> Open in Browser to Sign In
        </a>
      )}
    </div>
  );
}
