import { ZoomIn } from 'lucide-react';

export default function RadiologyCard({ item, wardMeta, quizMode, isRevealed, onToggleReveal, onZoom }) {
  const isHidden = quizMode && !isRevealed;

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-teal-300 transition-colors">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onZoom(item)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onZoom(item); }}
        className="relative bg-slate-950 aspect-[4/3] flex items-center justify-center overflow-hidden cursor-zoom-in group"
      >
        <img
          src={item.image}
          alt={isHidden ? `Radiograph (${item.modality})` : item.diagnosis}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
        />
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-900/80 text-white backdrop-blur-sm border border-white/15">
          {item.modality}
        </span>
        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-90 group-hover:bg-teal-600 transition-colors">
          <ZoomIn className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="p-3.5 flex-1 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${wardMeta?.badgeCls || 'bg-slate-100 text-slate-700'}`}>
            {wardMeta?.label || item.ward}
          </span>
          {quizMode && (
            <button
              type="button"
              onClick={() => onToggleReveal(item.id)}
              className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 underline"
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
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">Key Findings & Cut-offs</div>
              <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
                {(item.findings || []).map((f, idx) => (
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
