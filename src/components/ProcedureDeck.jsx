import { useState } from 'react';
import { CheckSquare, Square, AlertOctagon, Layers, BookOpen } from 'lucide-react';
import proceduresData from '../data/procedures.json';
import OsceFlashcard from './OsceFlashcard';

export default function ProcedureDeck() {
  const [selectedId, setSelectedId] = useState(proceduresData[0].id);
  const [mode, setMode] = useState('guide');
  const [checkedEquip, setCheckedEquip] = useState({});

  const proc = proceduresData.find((p) => p.id === selectedId) || proceduresData[0];
  const cards = proc.flashcards || [];

  const toggleEquip = (idx) => {
    const key = `${proc.id}:${idx}`;
    setCheckedEquip((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {proceduresData.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              p.id === proc.id
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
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
        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
          <button
            type="button"
            onClick={() => setMode('guide')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
              mode === 'guide' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Checklist & Steps
          </button>
          <button
            type="button"
            onClick={() => setMode('flashcard')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
              mode === 'flashcard' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            OSCE Flashcards ({cards.length})
          </button>
        </div>
      </div>

      {mode === 'guide' ? (
        <div className="space-y-4">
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
              {proc.contraindications_red_flags.map((rf, i) => (
                <li key={i}>{rf}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-teal-800">
                  Equipment Checklist
                </h3>
                <button
                  type="button"
                  onClick={() => setCheckedEquip({})}
                  className="text-[11px] text-slate-500 hover:underline"
                >
                  ล้างติ๊ก
                </button>
              </div>
              <ul className="space-y-1.5">
                {proc.equipment.map((eq, i) => {
                  const done = !!checkedEquip[`${proc.id}:${i}`];
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => toggleEquip(i)}
                        className="w-full flex items-start gap-2 text-left text-xs text-slate-700 hover:text-slate-900 py-1"
                      >
                        {done ? (
                          <CheckSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className={done ? 'line-through text-slate-400' : ''}>{eq}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-blue-800">
                Procedure Steps
              </h3>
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
      ) : (
        <OsceFlashcard key={proc.id} title={proc.title} cards={cards} />
      )}
    </div>
  );
}
