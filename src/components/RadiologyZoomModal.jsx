import { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Contrast, FileImage, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { getRadiologyViews, getRadiologyFindings } from './RadiologyCard';

export default function RadiologyZoomModal({ item, initialViewIndex = 0, wardMeta, onClose }) {
  const views = getRadiologyViews(item);
  const findings = getRadiologyFindings(item);
  const [viewIdx, setViewIdx] = useState(initialViewIndex);
  const [zoom, setZoom] = useState(1);
  const [inverted, setInverted] = useState(false);

  useEffect(() => {
    setViewIdx(initialViewIndex < views.length ? initialViewIndex : 0);
    setZoom(1);
    setInverted(false);
  }, [item, initialViewIndex, views.length]);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (views.length > 1 && e.key === 'ArrowLeft') {
        setViewIdx((idx) => (idx - 1 + views.length) % views.length);
        setZoom(1);
      }
      if (views.length > 1 && e.key === 'ArrowRight') {
        setViewIdx((idx) => (idx + 1) % views.length);
        setZoom(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, views.length, onClose]);

  if (!item) return null;

  const safeIdx = viewIdx < views.length ? viewIdx : 0;
  const current = views[safeIdx] || { view: item.modality, src: item.image };
  const hasAlbum = views.length > 1;

  const switchView = (nextIdx) => {
    setViewIdx(nextIdx);
    setZoom(1);
  };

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
              {hasAlbum && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-600 text-white">
                  <Images className="w-3 h-3" /> {safeIdx + 1}/{views.length} • {current.view}
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{item.diagnosis}</h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button type="button" onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))} className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100" title="ซูมออก">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-slate-600 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))))} className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100" title="ซูมเข้า">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setInverted((v) => !v)} className={`p-2 rounded-lg border text-xs font-semibold ${inverted ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}`} title="กลับสีฟิล์ม (Invert)">
              <Contrast className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => { setZoom(1); setInverted(false); }} className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100" title="รีเซ็ตมุมมอง">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-lg bg-slate-900 text-white hover:bg-slate-700 ml-1" aria-label="ปิดหน้าต่าง">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {hasAlbum && (
          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-1.5">
            {views.map((v, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => switchView(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  idx === safeIdx ? 'bg-teal-500 text-white shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {idx + 1}. {v.view}
              </button>
            ))}
          </div>
        )}

        <div className="relative flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-3 min-h-[280px]">
          {hasAlbum && (
            <button
              type="button"
              aria-label="ภาพก่อนหน้า"
              onClick={() => switchView((safeIdx - 1 + views.length) % views.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/80 text-white border border-white/15 hover:bg-teal-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <img
            src={current.src}
            alt={`${item.diagnosis} — ${current.view}`}
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            className={`max-h-[52vh] w-auto object-contain transition-transform duration-150 select-none ${inverted ? 'invert' : ''}`}
          />
          {hasAlbum && (
            <button
              type="button"
              aria-label="ภาพถัดไป"
              onClick={() => switchView((safeIdx + 1) % views.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/80 text-white border border-white/15 hover:bg-teal-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 space-y-2 overflow-y-auto max-h-[28vh]">
          <div className="text-xs font-bold uppercase tracking-wider text-teal-700">Key Findings &amp; Cut-offs</div>
          <ul className="space-y-1.5 text-sm text-slate-800">
            {findings.map((f, idx) => (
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
