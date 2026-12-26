import { useState, useEffect, useRef } from 'react';
import { X, Upload, Trash2, ShieldAlert, Image as ImageIcon, Film } from 'lucide-react';
import {
  listMediaForCase,
  saveCaseMedia,
  deleteMediaItem,
  MEDIA_CATEGORIES,
} from '../utils/mediaStorage';

const MAX_FILE_MB = 30;

export default function WardMediaModal({ caseItem, privacyMask, onClose, onMediaChanged, showToast }) {
  const [items, setItems] = useState([]);
  const [objectUrls, setObjectUrls] = useState({});
  const [category, setCategory] = useState('wound');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [previewItem, setPreviewItem] = useState(null);
  const fileRef = useRef(null);

  const loadMedia = async (cid) => {
    const list = await listMediaForCase(cid);
    setItems(list);
    setObjectUrls((prev) => {
      Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
      const next = {};
      list.forEach((it) => {
        if (it.blob) next[it.id] = URL.createObjectURL(it.blob);
      });
      return next;
    });
  };

  useEffect(() => {
    if (!caseItem) return;
    loadMedia(caseItem.id);
    return () => {
      setObjectUrls((prev) => {
        Object.values(prev).forEach((u) => URL.revokeObjectURL(u));
        return {};
      });
    };
  }, [caseItem]);

  if (!caseItem) return null;

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    for (const file of files) {
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        showToast(`ไฟล์ "${file.name}" ใหญ่เกิน ${MAX_FILE_MB} MB`, 'error');
        continue;
      }
      await saveCaseMedia({ caseId: caseItem.id, category, caption, date, file });
    }
    setCaption('');
    await loadMedia(caseItem.id);
    onMediaChanged();
    showToast(`อัปโหลดไฟล์แนบเคส ${caseItem.code} เรียบร้อย (เก็บในเครื่องเท่านั้น)`);
    e.target.value = '';
  };

  const handleDelete = async (id) => {
    await deleteMediaItem(id);
    if (previewItem?.id === id) setPreviewItem(null);
    await loadMedia(caseItem.id);
    onMediaChanged();
    showToast('ลบไฟล์แนบแล้ว', 'info');
  };

  const catLabel = (id) => MEDIA_CATEGORIES.find((c) => c.id === id)?.label || id;
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl my-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">รูปภาพ / วิดีโอประจำเคส ({caseItem.code})</h2>
            <p className="text-xs text-slate-500">เก็บใน IndexedDB บนเครื่องนี้เท่านั้น (Local-first 100%)</p>
          </div>
          <button type="button" onClick={onClose} aria-label="ปิด" className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>ห้ามถ่ายติดใบหน้า ป้ายชื่อผู้ป่วย หรือเลข HN ในภาพแผล/Lab/EKG</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select aria-label="หมวดหมู่ไฟล์" value={category} onChange={(e) => setCategory(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium">
                {MEDIA_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              <input type="date" aria-label="วันที่ถ่าย" value={date} onChange={(e) => setDate(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs" />
              <input type="text" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="คำอธิบาย เช่น แผล Day 2, EKG 12-lead" className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs" />
            </div>

            <input ref={fileRef} type="file" accept="image/*,video/*" multiple onChange={handleUpload} className="hidden" />
            <button type="button" id="btn-upload-case-media" onClick={() => fileRef.current?.click()} className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 inline-flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" /> เลือกรูปภาพ / วิดีโอ (ไม่เกิน {MAX_FILE_MB} MB/ไฟล์)
            </button>
          </div>

          {previewItem && objectUrls[previewItem.id] && (
            <div className="rounded-xl bg-slate-900 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-200">
                <span>{catLabel(previewItem.category)} • {previewItem.date} {previewItem.caption ? `— ${previewItem.caption}` : ''}</span>
                <button type="button" onClick={() => setPreviewItem(null)} className="text-slate-400 hover:text-white">ปิดขยาย</button>
              </div>
              {previewItem.mimeType.startsWith('video/') ? (
                <video src={objectUrls[previewItem.id]} controls className={`w-full max-h-80 rounded-lg bg-black ${maskCls}`} />
              ) : (
                <img src={objectUrls[previewItem.id]} alt={previewItem.caption || previewItem.fileName} className={`w-full max-h-80 object-contain rounded-lg bg-black ${maskCls}`} />
              )}
            </div>
          )}

          {items.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">ยังไม่มีรูปภาพหรือวิดีโอสำหรับเคสนี้</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map((it) => {
                const isVideo = it.mimeType.startsWith('video/');
                const url = objectUrls[it.id];
                return (
                  <div key={it.id} className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col">
                    <button type="button" onClick={() => setPreviewItem(it)} className="relative h-28 bg-slate-100 flex items-center justify-center overflow-hidden">
                      {url && !isVideo ? (
                        <img src={url} alt={it.caption || it.fileName} className={`w-full h-full object-cover ${maskCls}`} />
                      ) : url && isVideo ? (
                        <video src={url} className={`w-full h-full object-cover ${maskCls}`} muted />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-slate-400" />
                      )}
                      {isVideo && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] inline-flex items-center gap-1">
                          <Film className="w-3 h-3" /> Video
                        </span>
                      )}
                    </button>
                    <div className="p-2 flex items-start justify-between gap-1 text-[11px]">
                      <div className="min-w-0">
                        <div className="font-semibold text-teal-800 truncate">{catLabel(it.category)}</div>
                        <div className="text-slate-500 font-mono text-[10px]">{it.date}</div>
                        {it.caption && <div className={`text-slate-700 truncate ${maskCls}`}>{it.caption}</div>}
                      </div>
                      <button type="button" onClick={() => handleDelete(it.id)} aria-label="ลบไฟล์" className="p-1 text-slate-400 hover:text-red-600 shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
