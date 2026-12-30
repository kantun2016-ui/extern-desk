import { useState, useMemo } from 'react';
import { Images, ChevronDown, ChevronUp, ZoomIn } from 'lucide-react';
import { getDiagnosticImagesForProtocol } from '../utils/protocolRadiologyMap';
import { getRadiologyViews, getRadiologyFindings } from './RadiologyCard';
import RadiologyZoomModal from './RadiologyZoomModal';

export default function StandingOrderDiagnosticGallery({ protocolId }) {
  const items = useMemo(() => getDiagnosticImagesForProtocol(protocolId), [protocolId]);
  const [expanded, setExpanded] = useState(true);
  const [zoomItem, setZoomItem] = useState(null);

  if (items.length === 0) return null;

  const totalViews = items.reduce((sum, it) => sum + getRadiologyViews(it).length, 0);

  return (
    <div className="rounded-2xl border border-indigo-200 bg-white overflow-hidden shadow-xs">
      <button
        type="button"
        id="standing-order-diagnostic-gallery-toggle"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-2.5 bg-indigo-50/90 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-indigo-100/70 transition-colors"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
          <Images className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>รูปตัวอย่างช่วยวินิจฉัยโรค (Diagnostic Reference Images — คลิกขยายดู Findings &amp; Cut-offs)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
            {items.length} หัวข้อ • {totalViews} ภาพ
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-indigo-700" /> : <ChevronDown className="w-4 h-4 text-indigo-700" />}
        </div>
      </button>

      {expanded && (
        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {items.map((item) => {
            const views = getRadiologyViews(item);
            const findings = getRadiologyFindings(item);
            const thumbSrc = views[0]?.src || item.image;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setZoomItem(item)}
                className="group text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-white overflow-hidden transition-all flex flex-col shadow-2xs"
              >
                <div className="relative h-36 bg-slate-950 flex items-center justify-center overflow-hidden">
                  <img
                    src={thumbSrc}
                    alt={item.diagnosis}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                  />
                  <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/85 text-white text-[10px] font-bold">
                    <ZoomIn className="w-3 h-3 text-teal-300" /> {views.length} ภาพ
                  </span>
                </div>
                <div className="p-2.5 space-y-1 flex-1 flex flex-col">
                  <div className="text-[10px] font-semibold text-indigo-700 truncate">{item.modality}</div>
                  <div className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">{item.diagnosis}</div>
                  {findings[0] && (
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed mt-auto pt-1 border-t border-slate-200/70">
                      {findings[0]}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <RadiologyZoomModal
        item={zoomItem}
        wardMeta={{ label: zoomItem?.ward || 'DX', badgeCls: 'bg-indigo-100 text-indigo-800' }}
        onClose={() => setZoomItem(null)}
      />
    </div>
  );
}
