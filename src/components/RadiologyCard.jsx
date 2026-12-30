import { useState } from 'react';
import { ZoomIn, ChevronLeft, ChevronRight, Images } from 'lucide-react';

export function getRadiologyViews(item) {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) return item.images;
  return item.image ? [{ view: item.modality || 'View 1', src: item.image }] : [];
}

export function getRadiologyFindings(item) {
  const raw = item?.findings;
  if (Array.isArray(raw)) return raw.filter((f) => typeof f === 'string' && f.trim());
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(/\n+/).map((s) => s.replace(/^\s*[•●]\s*/, '').trim()).filter(Boolean);
  }
  return [];
}

export default function RadiologyCard({ item, wardMeta, quizMode, isRevealed, onToggleReveal, onZoom }) {
  const views = getRadiologyViews(item);
  const findings = getRadiologyFindings(item);
  const [viewIdx, setViewIdx] = useState(0);
  const safeIdx = viewIdx < views.length ? viewIdx : 0;
  const current = views[safeIdx] || { view: item.modality, src: item.image };
  const hasAlbum = views.length > 1;
  const isHidden = quizMode && !isRevealed;

  const stepView = (e, delta) => {
    e.stopPropagation();
    setViewIdx((idx) => (idx + delta + views.length) % views.length);
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-teal-300 transition-colors">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onZoom(item, safeIdx)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onZoom(item, safeIdx); }}
        className="relative bg-slate-950 aspect-[4/3] flex items-center justify-center overflow-hidden cursor-zoom-in group"
      >
        <img
          src={current.src}
          alt={isHidden ? `Radiograph (${current.view || item.modality})` : `${item.diagnosis} — ${current.view}`}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
        />
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-900/85 text-white backdrop-blur-sm border border-white/15 max-w-[70%] truncate">
          {hasAlbum ? current.view : item.modality}
        </span>
        {hasAlbum && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-600/90 text-white backdrop-blur-sm">
            <Images className="w-3 h-3" /> {safeIdx + 1}/{views.length}
          </span>
        )}
        {hasAlbum && (
          <>
            <button
              type="button"
              aria-label="ภาพก่อนหน้า"
              onClick={(e) => stepView(e, -1)}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-900/75 text-white hover:bg-teal-600 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="ภาพถัดไป"
              onClick={(e) => stepView(e, 1)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-900/75 text-white hover:bg-teal-600 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-90 group-hover:bg-teal-600 transition-colors">
          <ZoomIn className="w-3.5 h-3.5" />
        </span>
      </div>

      {hasAlbum && (
        <div className="px-2.5 py-2 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-1">
          {views.map((v, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setViewIdx(idx)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                idx === safeIdx
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {v.view}
            </button>
          ))}
        </div>
      )}

      <div className="p-3.5 flex-1 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${wardMeta?.badgeCls || 'bg-slate-100 text-slate-700'}`}>
              {wardMeta?.label || item.ward}
            </span>
            {hasAlbum && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                อัลบั้ม {views.length} Views
              </span>
            )}
          </div>
          {quizMode && (
            <button
              type="button"
              onClick={() => onToggleReveal(item.id)}
              className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 underline shrink-0"
            >
              {isHidden ? 'เฉลยวินิจฉัย' : 'ซ่อนเฉลย'}
            </button>
          )}
        </div>

        {isHidden ? (
          <button
            type="button"
            onClick={() => onToggleReveal(item.id)}
            className="flex-1 rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-4 text-center text-xs font-semibold text-amber-800 hover:bg-amber-100/70 transition-colors"
          >
            แตะเพื่อดู Finding สำคัญ และคำวินิจฉัย
          </button>
        ) : (
          <>
            <h2 className="text-sm font-bold text-slate-900 leading-snug">{item.diagnosis}</h2>
            <div className="space-y-1 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">Key Findings &amp; Cut-offs</div>
              <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
                {findings.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {item.source_note && (
          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 truncate" title={item.source_note}>
            สไลด์: {item.source_note}
          </div>
        )}
      </div>
    </article>
  );
}
