import { useState, useEffect } from 'react';
import { ImageIcon, ZoomIn, X, ChevronLeft, ChevronRight, LayoutGrid, Layers } from 'lucide-react';

export default function ProcedureFiguresPanel({ figures }) {
  const [viewMode, setViewMode] = useState('step');
  const [stepIdx, setStepIdx] = useState(0);
  const [zoomIdx, setZoomIdx] = useState(null);

  const count = Array.isArray(figures) ? figures.length : 0;
  const safeStepIdx = count > 0 ? Math.min(stepIdx, count - 1) : 0;
  const activeZoom = zoomIdx !== null && count > 0 ? figures[zoomIdx] : null;

  useEffect(() => {
    setStepIdx(0);
    setZoomIdx(null);
  }, [figures]);

  useEffect(() => {
    if (zoomIdx === null || count === 0) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomIdx(null);
      else if (e.key === 'ArrowRight') setZoomIdx((i) => (i + 1) % count);
      else if (e.key === 'ArrowLeft') setZoomIdx((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIdx, count]);

  if (count === 0) return null;

  const isStepMode = count > 1 && viewMode === 'step';
  const currentFig = figures[safeStepIdx];
  const prevStep = () => setStepIdx((i) => (i - 1 + count) % count);
  const nextStep = () => setStepIdx((i) => (i + 1) % count);

  const gridCls = count === 1
    ? 'grid-cols-1 max-w-xl'
    : count === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-indigo-800 flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-indigo-600" />
          ภาพประกอบขั้นตอนหัตถการ ({count} ขั้นตอน)
        </h3>
        <div className="flex items-center gap-2">
          {count > 1 && (
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('step')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${isStepMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <Layers className="w-3 h-3" /> ทีละขั้นตอน
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${!isStepMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <LayoutGrid className="w-3 h-3" /> ดูทั้งหมด
              </button>
            </div>
          )}
          <span className="text-[11px] text-slate-400 hidden sm:inline">กดภาพเพื่อขยายเต็มจอ</span>
        </div>
      </div>

      {isStepMode ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-indigo-200/80 bg-slate-50/70 overflow-hidden">
            <div className="relative bg-white min-h-[240px] max-h-[420px] flex items-center justify-center p-3">
              <button
                type="button"
                onClick={() => setZoomIdx(safeStepIdx)}
                className="w-full flex items-center justify-center cursor-zoom-in group"
              >
                <img
                  src={currentFig.src}
                  alt={currentFig.caption}
                  className="max-h-[380px] max-w-full object-contain group-hover:scale-[1.01] transition-transform"
                />
              </button>
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow">
                ขั้นตอน {safeStepIdx + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => setZoomIdx(safeStepIdx)}
                className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-slate-900/75 text-white hover:bg-indigo-600 transition-colors"
                aria-label="ขยายเต็มจอ"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={prevStep}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/70 text-white hover:bg-indigo-600 transition-colors shadow"
                aria-label="ขั้นตอนก่อนหน้า"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/70 text-white hover:bg-indigo-600 transition-colors shadow"
                aria-label="ขั้นตอนถัดไป"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="px-4 py-3 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                <span className="font-bold text-indigo-700 mr-1.5">ขั้นตอนที่ {safeStepIdx + 1}:</span>
                {currentFig.caption}
              </p>
              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> ก่อนหน้า
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 flex items-center gap-1"
                >
                  ถัดไป <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {figures.map((fig, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`relative shrink-0 w-24 rounded-lg border overflow-hidden text-left transition-all ${idx === safeStepIdx ? 'border-indigo-600 ring-2 ring-indigo-200 bg-indigo-50/40' : 'border-slate-200 bg-white opacity-75 hover:opacity-100'}`}
              >
                <div className="h-16 bg-white flex items-center justify-center p-1">
                  <img src={fig.src} alt={fig.caption} loading="lazy" className="max-h-full max-w-full object-contain" />
                </div>
                <div className={`px-1.5 py-0.5 text-[10px] font-bold truncate ${idx === safeStepIdx ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  ขั้นที่ {idx + 1}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`grid ${gridCls} gap-3`}>
          {figures.map((fig, idx) => (
            <figure key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col hover:border-indigo-300 transition-colors">
              <button
                type="button"
                onClick={() => setZoomIdx(idx)}
                className="relative bg-white aspect-[4/3] w-full flex items-center justify-center p-2 overflow-hidden cursor-zoom-in group"
              >
                <img src={fig.src} alt={fig.caption} loading="lazy" className="max-h-full max-w-full object-contain group-hover:scale-[1.02] transition-transform duration-200" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-indigo-600/90 text-white text-[10px] font-bold">
                  ขั้นตอน {idx + 1}
                </span>
                <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-90 group-hover:bg-indigo-600 transition-colors">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </button>
              <figcaption className="px-3 py-2.5 border-t border-slate-200/80 text-xs text-slate-700 leading-relaxed bg-white flex-1">
                <span className="font-bold text-indigo-700 mr-1">ขั้นตอนที่ {idx + 1}:</span>
                {fig.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {activeZoom && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onClick={() => setZoomIdx(null)} role="dialog" aria-modal="true" aria-label={activeZoom.caption}>
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-800">ขั้นตอนที่ {zoomIdx + 1} / {count}</span>
              <div className="flex items-center gap-1.5">
                {count > 1 && (
                  <>
                    <button type="button" onClick={() => setZoomIdx((i) => (i - 1 + count) % count)} className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-0.5"><ChevronLeft className="w-3.5 h-3.5" /> ก่อนหน้า</button>
                    <button type="button" onClick={() => setZoomIdx((i) => (i + 1) % count)} className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 flex items-center gap-0.5">ถัดไป <ChevronRight className="w-3.5 h-3.5" /></button>
                  </>
                )}
                <button type="button" onClick={() => setZoomIdx(null)} className="p-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-700" aria-label="ปิดภาพขยาย"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-white p-4 flex items-center justify-center">
              <img src={activeZoom.src} alt={activeZoom.caption} className="max-h-[65vh] w-auto object-contain" />
            </div>
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <span className="font-bold text-indigo-700 mr-1.5">ขั้นตอนที่ {zoomIdx + 1}:</span>{activeZoom.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

