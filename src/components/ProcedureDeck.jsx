import { useState, useMemo } from 'react';
import { CheckSquare, Square, AlertOctagon, Search, ImageIcon } from 'lucide-react';
import proceduresData from '../data/procedures.json';
import ProcedureFiguresPanel from './ProcedureFiguresPanel';

const DEPT_TABS = [
  { id: 'ALL', label: `ทั้งหมด (${proceduresData.length})` },
  { id: 'OBGYN', label: `สูติฯ (${proceduresData.filter((p) => p.dept === 'OBGYN').length})` },
  { id: 'ER_TRAUMA', label: `ER / Trauma / Anes (${proceduresData.filter((p) => p.dept === 'ER_TRAUMA').length})` },
  { id: 'MED_PED', label: `Med / Ped (${proceduresData.filter((p) => p.dept === 'MED_PED').length})` },
  { id: 'SURG_ORTHO', label: `Surg / Ortho (${proceduresData.filter((p) => p.dept === 'SURG_ORTHO').length})` },
  { id: 'EYE_ENT', label: `Eye / ENT (${proceduresData.filter((p) => p.dept === 'EYE_ENT').length})` },
].filter((t) => t.id === 'ALL' || proceduresData.some((p) => p.dept === t.id));

export default function ProcedureDeck() {
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(proceduresData[0].id);
  const [checkedEquip, setCheckedEquip] = useState({});

  const visibleProcedures = useMemo(() => {
    const q = query.trim().toLowerCase();
    return proceduresData.filter((p) => {
      if (deptFilter !== 'ALL' && p.dept !== deptFilter) return false;
      if (!q) return true;
      return `${p.title} ${p.category} ${p.source_note || ''}`.toLowerCase().includes(q);
    });
  }, [deptFilter, query]);

  const proc = useMemo(
    () => visibleProcedures.find((p) => p.id === selectedId) || visibleProcedures[0] || proceduresData[0],
    [visibleProcedures, selectedId]
  );

  const toggleEquip = (idx) => {
    const key = `${proc.id}:${idx}`;
    setCheckedEquip((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {DEPT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setDeptFilter(t.id);
                const first = proceduresData.find((p) => t.id === 'ALL' || p.dept === t.id);
                if (first) setSelectedId(first.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                deptFilter === t.id
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาหัตถการ เช่น Normal Labor, ICD, LP..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
        {visibleProcedures.map((p) => (
          <button
            key={p.id}
            type="button"
            id={`proc-pill-${p.id}`}
            onClick={() => setSelectedId(p.id)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              p.id === proc.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {Array.isArray(p.figures) && p.figures.length > 0 && <ImageIcon className="w-3 h-3 opacity-80 shrink-0" />}
            {p.title}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">{proc.title}</h2>
          {proc.source_note && (
            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-semibold">
              {proc.source_note}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500">
          {proc.category} • เวลาโดยประมาณ {proc.duration}
        </p>
      </div>

      <ProcedureFiguresPanel figures={proc.figures} />

      {Array.isArray(proc.review_highlights) && proc.review_highlights.length > 0 && (
        <div className="rounded-2xl bg-yellow-50 border border-yellow-300 p-3.5 space-y-1 text-xs text-yellow-950">
          <div className="font-bold">Highlight เพื่อตรวจยืนยัน/แก้ไขภายหลัง (Needs Verify)</div>
          <ul className="list-disc pl-5 space-y-0.5 leading-relaxed">
            {proc.review_highlights.map((rh, i) => <li key={i}>{rh}</li>)}
          </ul>
        </div>
      )}

      <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-red-800">
          <AlertOctagon className="w-4 h-4 text-red-600" />
          Contraindications & Red Flags
        </div>
        <ul className="list-disc pl-5 space-y-1 text-xs text-red-900 leading-relaxed">
          {proc.contraindications_red_flags.map((rf, i) => <li key={i}>{rf}</li>)}
        </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-teal-800">Equipment Checklist</h3>
            <button type="button" onClick={() => setCheckedEquip({})} className="text-[11px] text-slate-500 hover:underline">ล้างติ๊ก</button>
          </div>
          <ul className="space-y-1.5">
            {proc.equipment.map((eq, i) => {
              const done = !!checkedEquip[`${proc.id}:${i}`];
              return (
                <li key={i}>
                  <button type="button" onClick={() => toggleEquip(i)} className="w-full flex items-start gap-2 text-left text-xs text-slate-700 hover:text-slate-900 py-1">
                    {done ? <CheckSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                    <span className={done ? 'line-through text-slate-400' : ''}>{eq}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-blue-800">Procedure Steps</h3>
          <ol className="space-y-2">
            {proc.steps.map((st, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 border border-teal-200">
                  {i + 1}
                </span>
                <span>{st}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
