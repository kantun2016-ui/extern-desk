import { useState, useEffect } from 'react';
import { ImageIcon, ZoomIn, X } from 'lucide-react';

export default function ProcedureFiguresPanel({ figures }) {
  const [activeFig, setActiveFig] = useState(null);

  useEffect(() => {
    if (!activeFig) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setActiveFig(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeFig]);

  if (!Array.isArray(figures) || figures.length === 0) return null;

  const gridCls = figures.length === 1
    ? 'grid-cols-1 max-w-xl'
    : figures.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-indigo-800 flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-indigo-600" />
          ภาพประกอบขั้นตอนหัตถการ ({figures.length} ภาพ)
        </h3>
        <span className="text-[11px] text-slate-400">กดที่ภาพเพื่อขยายเต็มจอ</span>
      </div>

      <div className={`grid ${gridCls} gap-3`}>
        {figures.map((fig, idx) => (
          <figure
            key={idx}
            className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col hover:border-indigo-300 transition-colors"
          >
            <button
              type="button"
              onClick={() => setActiveFig(fig)}
              className="relative bg-white aspect-[4/3] w-full flex items-center justify-center p-2 overflow-hidden cursor-zoom-in group"
            >
              <img
                src={fig.src}
                alt={fig.caption}
                loading="lazy"
                className="max-h-full max-w-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
              />
              <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-90 group-hover:bg-indigo-600 transition-colors">
                <ZoomIn className="w-3.5 h-3.5" />
              </span>
            </button>
            <figcaption className="px-3 py-2.5 border-t border-slate-200/80 text-xs text-slate-700 leading-relaxed bg-white flex-1">
              <span className="font-bold text-indigo-700 mr-1">รูปที่ {idx + 1}:</span>
              {fig.caption}
            </figcaption>
          </figure>
        ))}
      </div>

      {activeFig && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActiveFig(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeFig.caption}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">ภาพประกอบหัตถการ</span>
              <button
                type="button"
                onClick={() => setActiveFig(null)}
                className="p-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-700"
                aria-label="ปิดภาพขยาย"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-white p-4 flex items-center justify-center">
              <img src={activeFig.src} alt={activeFig.caption} className="max-h-[65vh] w-auto object-contain" />
            </div>
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 leading-relaxed">
              {activeFig.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
