import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const styles = {
    success: 'bg-teal-900 text-white border-teal-700',
    error: 'bg-red-900 text-white border-red-700',
    info: 'bg-slate-900 text-white border-slate-700',
  };

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 md:bottom-6 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg max-w-sm text-sm font-medium transition-all ${
        styles[toast.type] || styles.success
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="ปิดการแจ้งเตือน"
        className="ml-1 p-0.5 rounded hover:bg-white/15"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
