import { useState, useMemo, useEffect } from 'react';
import {
  Images, ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Maximize2, ExternalLink, FileImage,
} from 'lucide-react';
import { getDiagnosticImagesForProtocol } from '../utils/protocolRadiologyMap';
import { getRadiologyViews, getRadiologyFindings } from './RadiologyCard';
import RadiologyZoomModal from './RadiologyZoomModal';

export default function StandingOrderDiagnosticGallery({ protocolId }) {
  const items = useMemo(() => getDiagnosticImagesForProtocol(protocolId), [protocolId]);
  const [expanded, setExpanded] = useState(true);
  const [topicIdx, setTopicIdx] = useState(0);
  const [viewIdx, setViewIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setTopicIdx(0);
    setViewIdx(0);
    setZoomOpen(false);
  }, [protocolId]);

  if (items.length === 0) return null;

  const safeTopicIdx = topicIdx < items.length ? topicIdx : 0;
  const activeItem = items[safeTopicIdx];
  const views = getRadiologyViews(activeItem);
  const findings = getRadiologyFindings(activeItem);
  const safeViewIdx = viewIdx < views.length ? viewIdx : 0;
  const currentView = views[safeViewIdx] || { view: activeItem.modality, src: activeItem.image };
  const totalViews = items.reduce((sum, it) => sum + getRadiologyViews(it).length, 0);

  const selectTopic = (idx) => {
    setTopicIdx(idx);
    setViewIdx(0);
  };

  return (
    <div className="rounded-2xl border border-indigo-200 bg-white overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-slate-700 text-white flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          id="standing-order-diagnostic-gallery-toggle"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-xs font-bold text-left hover:opacity-90"
        >
          <Images className="w-4 h-4 shrink-0 text-teal-300" />
          <span>รูปตัวอย่างช่วยวินิจฉัยโรค (Diagnostic Images)</span>
          <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
            {items.length} หัวข้อ • {totalViews} ภาพ
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
        </button>
        {expanded && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              id="standing-order-open-fullscreen"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
            >
              <Maximize2 className="w-3.5 h-3.5" /> ขยายเต็มจอ
            </button>
            <a
              href={currentView.src}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" /> เปิดรูปเต็ม
            </a>
          </div>
        )}
      </div>

      {expanded && (
        <>
          {items.length > 1 && (
            <div className="px-3 py-2 bg-indigo-50/70 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto flex-nowrap">
              {items.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => selectTopic(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors ${
                    idx === safeTopicIdx
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}. {it.diagnosis.length > 42 ? `${it.diagnosis.slice(0, 42)}…` : it.diagnosis}
                </button>
              ))}
            </div>
          )}

          {views.length > 1 && (
            <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto flex-nowrap">
              {views.map((v, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setViewIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    idx === safeViewIdx
                      ? 'bg-teal-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  ภาพ {idx + 1}: {v.view.length > 36 ? `${v.view.slice(0, 36)}…` : v.view}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 bg-slate-50 flex flex-col items-center">
            <div className="relative w-full max-w-4xl">
              {views.length > 1 && (
                <button
                  type="button"
                  aria-label="ภาพก่อนหน้า"
                  onClick={() => setViewIdx((idx) => (idx - 1 + views.length) % views.length)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/75 text-white border border-white/15 hover:bg-teal-600 shadow"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                id="standing-order-inline-image-btn"
                onClick={() => setZoomOpen(true)}
                className="group relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-950 shadow-xs hover:border-indigo-400 transition-colors cursor-zoom-in block"
                title="แตะที่รูปเพื่อขยายเต็มจอและซูมเลื่อนดู"
              >
                <img
                  src={currentView.src}
                  alt={`${activeItem.diagnosis} — ${currentView.view}`}
                  className="w-full max-h-[60vh] h-auto object-contain mx-auto block"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-semibold max-w-[75%] truncate">
                  {safeViewIdx + 1}/{views.length} • {currentView.view}
                </span>
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-semibold opacity-95 group-hover:bg-indigo-600 transition-colors">
                  <Maximize2 className="w-3.5 h-3.5" /> แตะที่รูปเพื่อขยายเต็มจอ / ซูม
                </span>
              </button>
              {views.length > 1 && (
                <button
                  type="button"
                  aria-label="ภาพถัดไป"
                  onClick={() => setViewIdx((idx) => (idx + 1) % views.length)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/75 text-white border border-white/15 hover:bg-teal-600 shadow"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="w-full max-w-4xl mt-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 space-y-1 text-[11px] text-slate-800">
              <div className="font-bold text-indigo-950">{activeItem.diagnosis}</div>
              {findings.map((f, idx) => (
                <div key={idx} className="leading-snug">• {f}</div>
              ))}
              {activeItem.source_note && (
                <div className="pt-1 flex items-center gap-1 text-[10px] text-slate-500">
                  <FileImage className="w-3 h-3 shrink-0" />
                  <span className="truncate">แหล่งอ้างอิง: {activeItem.source_note}</span>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <RadiologyZoomModal
        item={zoomOpen ? activeItem : null}
        initialViewIndex={safeViewIdx}
        wardMeta={{ label: activeItem?.ward || 'DX', badgeCls: 'bg-indigo-100 text-indigo-800' }}
        onClose={() => setZoomOpen(false)}
      />
    </div>
  );
}
