import { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Contrast, FileImage } from 'lucide-react';

export default function RadiologyZoomModal({ item, wardMeta, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [inverted, setInverted] = useState(false);

  useEffect(() => {
    setZoom(1);
    setInverted(false);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.diagnosis}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${wardMeta?.badgeCls || 'bg-slate-100 text-slate-700'}`}>
                {wardMeta?.label || item.ward}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-white">
                {item.modality}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{item.diagnosis}</h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              title="ซูมออก"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-slate-600 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))))}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              title="ซูมเข้า"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setInverted((v) => !v)}
              className={`p-2 rounded-lg border text-xs font-semibold ${inverted ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}`}
              title="กลับสีฟิล์ม (Invert)"
            >
              <Contrast className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(1); setInverted(false); }}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              title="รีเซ็ตมุมมอง"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-900 text-white hover:bg-slate-700 ml-1"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-3 min-h-[280px]">
          <img
            src={item.image}
            alt={item.diagnosis}
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            className={`max-h-[56vh] w-auto object-contain transition-transform duration-150 select-none ${inverted ? 'invert' : ''}`}
          />
        </div>

        <div className="p-4 bg-white border-t border-slate-200 space-y-2 overflow-y-auto max-h-[30vh]">
          <div className="text-xs font-bold uppercase tracking-wider text-teal-700">Key Findings</div>
          <ul className="space-y-1.5 text-sm text-slate-800">
            {(item.findings || []).map((f, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          {item.source_note && (
            <div className="pt-1.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
              <FileImage className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">แหล่งที่มาสไลด์: {item.source_note}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
