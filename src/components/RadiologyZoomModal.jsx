import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X, ZoomIn, ZoomOut, RotateCcw, Contrast, FileImage,
  ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Images, ExternalLink,
} from 'lucide-react';
import { getRadiologyViews, getRadiologyFindings } from './RadiologyCard';

export default function RadiologyZoomModal({ item, initialViewIndex = 0, wardMeta, onClose }) {
  const views = getRadiologyViews(item);
  const findings = getRadiologyFindings(item);
  const [viewIdx, setViewIdx] = useState(initialViewIndex);
  const [zoom, setZoom] = useState(1);
  const [inverted, setInverted] = useState(false);
  const [showFindings, setShowFindings] = useState(false);
  const [imgError, setImgError] = useState(false);
  const scrollRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    setViewIdx(initialViewIndex < views.length ? initialViewIndex : 0);
    setZoom(1);
    setInverted(false);
    setShowFindings(false);
    setImgError(false);
  }, [item, initialViewIndex, views.length]);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)));
      if (e.key === '0') setZoom(1);
      if (views.length > 1 && e.key === 'ArrowLeft') { setViewIdx((i) => (i - 1 + views.length) % views.length); setZoom(1); setImgError(false); }
      if (views.length > 1 && e.key === 'ArrowRight') { setViewIdx((i) => (i + 1) % views.length); setZoom(1); setImgError(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKey); };
  }, [item, views.length, onClose]);

  useEffect(() => {
    if (scrollRef.current) { scrollRef.current.scrollLeft = 0; scrollRef.current.scrollTop = 0; }
  }, [viewIdx, item]);

  if (!item) return null;

  const safeIdx = viewIdx < views.length ? viewIdx : 0;
  const current = views[safeIdx] || { view: item.modality, src: item.image };
  const hasAlbum = views.length > 1;
  const switchView = (nextIdx) => { setViewIdx(nextIdx); setZoom(1); setImgError(false); };

  const onMouseDown = (e) => {
    if (zoom <= 1 || !scrollRef.current) return;
    dragRef.current = { x: e.clientX, y: e.clientY, left: scrollRef.current.scrollLeft, top: scrollRef.current.scrollTop };
  };
  const onMouseMove = (e) => {
    if (!dragRef.current || !scrollRef.current) return;
    scrollRef.current.scrollLeft = dragRef.current.left - (e.clientX - dragRef.current.x);
    scrollRef.current.scrollTop = dragRef.current.top - (e.clientY - dragRef.current.y);
  };
  const stopDrag = () => { dragRef.current = null; };

  const modalNode = (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 flex flex-col" role="dialog" aria-modal="true" aria-label={item.diagnosis}>
      <div className="px-3 sm:px-4 py-2.5 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${wardMeta?.badgeCls || 'bg-indigo-100 text-indigo-800'}`}>{wardMeta?.label || item.ward}</span>
          {hasAlbum && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white shrink-0">
              <Images className="w-3 h-3" /> {safeIdx + 1}/{views.length}
            </span>
          )}
          <h3 className="text-xs sm:text-sm font-bold text-white truncate">{item.diagnosis}</h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white" title="ย่อภาพ" aria-label="ย่อภาพ"><ZoomOut className="w-4 h-4" /></button>
          <button type="button" onClick={() => setZoom(1)} className="px-1.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-xs font-mono w-12 text-center" title="พอดีหน้าจอ (100%)">
            {zoom === 1 ? 'พอดี' : `${Math.round(zoom * 100)}%`}
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white" title="ขยายภาพ" aria-label="ขยายภาพ"><ZoomIn className="w-4 h-4" /></button>
          <button type="button" onClick={() => setInverted((v) => !v)} className={`p-1.5 rounded-lg ${inverted ? 'bg-teal-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`} title="กลับสีฟิล์ม" aria-label="กลับสีฟิล์ม"><Contrast className="w-4 h-4" /></button>
          <button type="button" onClick={() => { setZoom(1); setInverted(false); }} className="hidden sm:inline-flex p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white" title="รีเซ็ตมุมมอง" aria-label="รีเซ็ตมุมมอง"><RotateCcw className="w-4 h-4" /></button>
          <a href={current.src} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white" title="เปิดรูปต้นฉบับในแท็บใหม่">
            <ExternalLink className="w-3.5 h-3.5" /> เปิดรูปเต็ม
          </a>
          <button type="button" onClick={onClose} className="ml-1 p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white" aria-label="ปิดหน้าต่าง"><X className="w-4 h-4" /></button>
        </div>
      </div>

      {hasAlbum && (
        <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto flex-nowrap shrink-0">
          {views.map((v, idx) => (
            <button key={idx} type="button" onClick={() => switchView(idx)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${idx === safeIdx ? 'bg-teal-500 text-white shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              {idx + 1}. {v.view}
            </button>
          ))}
        </div>
      )}

      <div className="relative flex-1 min-h-0 bg-slate-950 overflow-hidden">
        {hasAlbum && (
          <button type="button" aria-label="ภาพก่อนหน้า" onClick={() => switchView((safeIdx - 1 + views.length) % views.length)} className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/85 text-white border border-white/20 hover:bg-teal-600 shadow-lg">
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div ref={scrollRef} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={stopDrag} onMouseLeave={stopDrag} className={`w-full h-full overflow-auto p-2 sm:p-4 ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}>
          {imgError ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-300 text-sm p-6 text-center">
              <p>ไม่สามารถโหลดภาพนี้ได้ในหน้าต่างแสดงผล</p>
              <a href={current.src} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-500">
                <ExternalLink className="w-3.5 h-3.5" /> เปิดไฟล์ภาพโดยตรง
              </a>
            </div>
          ) : zoom <= 1 ? (
            <div className="w-full h-full flex items-center justify-center">
              <img
                src={current.src}
                alt={`${item.diagnosis} — ${current.view}`}
                onClick={() => setZoom(1.5)}
                onError={() => setImgError(true)}
                style={zoom < 1 ? { maxWidth: `${Math.round(zoom * 100)}%`, maxHeight: `${Math.round(zoom * 100)}%` } : undefined}
                className={`max-w-full max-h-full w-auto h-auto object-contain rounded-lg bg-white shadow-2xl cursor-zoom-in select-none ${inverted ? 'invert' : ''}`}
              />
            </div>
          ) : (
            <img
              src={current.src}
              alt={`${item.diagnosis} — ${current.view}`}
              draggable={false}
              onDoubleClick={() => setZoom(1)}
              onError={() => setImgError(true)}
              style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: 'none' }}
              className={`h-auto block mx-auto rounded-lg bg-white shadow-2xl select-none ${inverted ? 'invert' : ''}`}
            />
          )}
        </div>

        {hasAlbum && (
          <button type="button" aria-label="ภาพถัดไป" onClick={() => switchView((safeIdx + 1) % views.length)} className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-slate-900/85 text-white border border-white/20 hover:bg-teal-600 shadow-lg">
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="bg-slate-900 text-slate-100 border-t border-slate-800 shrink-0">
        <button type="button" onClick={() => setShowFindings((v) => !v)} className="w-full px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-800/80 transition-colors">
          <div className="min-w-0 flex items-center gap-2 text-xs">
            <span className="font-bold text-teal-400 shrink-0">Key Findings ({findings.length})</span>
            <span className="text-slate-300 truncate">{current.view}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-300 shrink-0">
            {showFindings ? <>ซ่อนคำอธิบาย <ChevronDown className="w-3.5 h-3.5" /></> : <>ดูคำอธิบาย <ChevronUp className="w-3.5 h-3.5" /></>}
          </span>
        </button>
        {showFindings && (
          <div className="px-4 pb-3 pt-1 max-h-[30vh] overflow-y-auto space-y-1.5 border-t border-slate-800 bg-slate-950/90">
            <ul className="space-y-1 text-xs sm:text-sm text-slate-200">
              {findings.map((f, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            {item.source_note && (
              <div className="pt-1.5 border-t border-slate-800 flex items-center gap-1.5 text-[11px] text-slate-400">
                <FileImage className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">แหล่งที่มาสไลด์: {item.source_note}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
