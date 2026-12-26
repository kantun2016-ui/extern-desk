import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';

export default function OsceFlashcard({ title, cards }) {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const safeIdx = cardIdx < cards.length ? cardIdx : 0;
  const currentCard = cards[safeIdx];

  const stepCard = (delta) => {
    if (cards.length === 0) return;
    setCardIdx((prev) => (prev + delta + cards.length) % cards.length);
    setFlipped(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>{title} — OSCE Viva</span>
        <span className="font-mono">
          Card {safeIdx + 1} / {cards.length}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={`w-full min-h-[190px] p-6 rounded-2xl border text-left transition-all flex flex-col justify-between ${
          flipped
            ? 'bg-teal-50/70 border-teal-300'
            : 'bg-slate-50 border-slate-200 hover:border-teal-300'
        }`}
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
          {flipped ? 'Answer / Key Concept' : 'OSCE Question — คลิกเพื่อดูเฉลย'}
        </span>
        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed my-4">
          {flipped ? currentCard?.a : currentCard?.q}
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <RotateCw className="w-3.5 h-3.5" />
          {flipped ? 'คลิกเพื่อกลับไปดูคำถาม' : 'คลิกเพื่อพลิกการ์ดดูคำตอบ'}
        </span>
      </button>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => stepCard(-1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft className="w-4 h-4" />
          ก่อนหน้า
        </button>
        <button
          type="button"
          onClick={() => stepCard(1)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
        >
          ข้อถัดไป
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
