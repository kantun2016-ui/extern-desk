import { useState, useMemo } from 'react';
import {
  ScanLine,
  Search,
  Eye,
  EyeOff,
  Stethoscope,
  HeartHandshake,
  Baby,
  Milk,
  Scissors,
  Bone,
} from 'lucide-react';
import libraryData from '../data/radiographicLibrary.json';
import RadiologyCard, { getRadiologyFindings } from './RadiologyCard';
import RadiologyZoomModal from './RadiologyZoomModal';

const PAGE_SIZE = 24;

const WARD_TABS = [
  { id: 'ALL', label: 'ทั้งหมด', icon: null, activeCls: 'bg-slate-800 text-white border-slate-800', badgeCls: 'bg-slate-100 text-slate-700' },
  { id: 'MED', label: 'อายุรกรรม', icon: Stethoscope, activeCls: 'bg-teal-600 text-white border-teal-600', badgeCls: 'bg-teal-50 text-teal-700 border border-teal-200' },
  { id: 'OBGYN', label: 'สูติฯ', icon: HeartHandshake, activeCls: 'bg-fuchsia-600 text-white border-fuchsia-600', badgeCls: 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200' },
  { id: 'PED', label: 'กุมาร', icon: Baby, activeCls: 'bg-sky-600 text-white border-sky-600', badgeCls: 'bg-sky-50 text-sky-700 border border-sky-200' },
  { id: 'NEONATE', label: 'Neonate', icon: Milk, activeCls: 'bg-cyan-600 text-white border-cyan-600', badgeCls: 'bg-cyan-50 text-cyan-800 border border-cyan-200' },
  { id: 'SURG', label: 'ศัลย์', icon: Scissors, activeCls: 'bg-amber-600 text-white border-amber-600', badgeCls: 'bg-amber-50 text-amber-800 border border-amber-200' },
  { id: 'ORTHO', label: 'ออโธปิดิกส์', icon: Bone, activeCls: 'bg-indigo-600 text-white border-indigo-600', badgeCls: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
];

const WARD_MAP = Object.fromEntries(WARD_TABS.map((t) => [t.id, t]));

export default function RadiographicLibraryTab() {
  const [selectedWard, setSelectedWard] = useState('ALL');
  const [query, setQuery] = useState('');
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});
  const [activeModal, setActiveModal] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const countsByWard = useMemo(() => {
    const counts = { ALL: libraryData.length, MED: 0, OBGYN: 0, PED: 0, NEONATE: 0, SURG: 0, ORTHO: 0 };
    libraryData.forEach((item) => {
      if (counts[item.ward] !== undefined) counts[item.ward] += 1;
    });
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return libraryData.filter((item) => {
      if (selectedWard !== 'ALL' && item.ward !== selectedWard) return false;
      if (!q) return true;
      return (
        (item.diagnosis || '').toLowerCase().includes(q) ||
        (item.modality || '').toLowerCase().includes(q) ||
        (Array.isArray(item.images) ? item.images : []).some((v) => (v.view || '').toLowerCase().includes(q)) ||
        getRadiologyFindings(item).some((f) => f.toLowerCase().includes(q)) ||
        (item.source_note || '').toLowerCase().includes(q)
      );
    });
  }, [selectedWard, query]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-teal-600" />
            Radiographic Library
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            คลังภาพ Film/X-ray, Ultrasound, CT, MRI, EKG และ Vascular Study (Doppler/CTA/MRA) แยกตามวอร์ด • รูป + Finding/Cut-off + วินิจฉัย
          </p>
        </div>

        <button
          type="button"
          onClick={() => { setQuizMode((v) => !v); setRevealedIds({}); }}
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            quizMode
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {quizMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {quizMode ? 'โหมดฝึกอ่านฟิล์ม: ซ่อนเฉลย' : 'โหมดฝึกอ่านฟิล์ม (ซ่อนวินิจฉัย)'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {WARD_TABS.map(({ id, label, icon: Icon, activeCls }) => {
            const active = selectedWard === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => { setSelectedWard(id); setVisibleCount(PAGE_SIZE); }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active ? activeCls : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'}`}>
                  {countsByWard[id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setVisibleCount(PAGE_SIZE); }}
            placeholder="ค้นหาชื่อโรค, finding, cut-off หรือ modality (เช่น AVN, free air, ring of fire, RDS, EKG, CTA)..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
          />
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          ไม่พบภาพที่ตรงกับคำค้นหา "{query}"
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleItems.map((item) => (
              <RadiologyCard
                key={item.id}
                item={item}
                wardMeta={WARD_MAP[item.ward]}
                quizMode={quizMode}
                isRevealed={!!revealedIds[item.id]}
                onToggleReveal={toggleReveal}
                onZoom={(target, viewIndex = 0) => setActiveModal({ item: target, viewIndex })}
              />
            ))}
          </div>
          {visibleItems.length < filteredItems.length && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors shadow-sm"
              >
                โหลดเพิ่มอีก {Math.min(PAGE_SIZE, filteredItems.length - visibleItems.length)} โรค (แสดง {visibleItems.length} / {filteredItems.length})
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredItems.length)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                แสดงทั้งหมด ({filteredItems.length})
              </button>
            </div>
          )}
        </>
      )}

      <RadiologyZoomModal
        item={activeModal?.item || null}
        initialViewIndex={activeModal?.viewIndex || 0}
        wardMeta={activeModal?.item ? WARD_MAP[activeModal.item.ward] : null}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}
