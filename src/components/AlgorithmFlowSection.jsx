import { AlertTriangle, CheckCircle2, ArrowDown, ShieldAlert } from 'lucide-react';

const TONE_CLS = {
  emerald: { wrap: 'border-emerald-200 bg-emerald-50/40', head: 'bg-emerald-100/80 text-emerald-900 border-emerald-200' },
  amber: { wrap: 'border-amber-200 bg-amber-50/40', head: 'bg-amber-100/80 text-amber-900 border-amber-200' },
  rose: { wrap: 'border-rose-200 bg-rose-50/40', head: 'bg-rose-100/80 text-rose-900 border-rose-200' },
  sky: { wrap: 'border-sky-200 bg-sky-50/40', head: 'bg-sky-100/80 text-sky-900 border-sky-200' },
  teal: { wrap: 'border-teal-200 bg-teal-50/40', head: 'bg-teal-100/80 text-teal-900 border-teal-200' },
};

export function SeverityCardsGrid({ title, subtitle, cards }) {
  return (
    <div className="space-y-2.5">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {cards.map((card, i) => {
          const cls = TONE_CLS[card.tone] || TONE_CLS.teal;
          return (
            <div key={i} className={`rounded-2xl border overflow-hidden shadow-2xs flex flex-col ${cls.wrap}`}>
              <div className={`px-3.5 py-2 border-b text-xs font-bold ${cls.head}`}>{card.level || card.mode}</div>
              <div className="p-3.5 text-xs space-y-2.5 flex-1 flex flex-col justify-between bg-white/80">
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  {(card.criteria || card.items || []).map((line, idx) => <li key={idx}>{line}</li>)}
                </ul>
                {card.action && (
                  <div className="pt-2 border-t border-slate-200/80 text-slate-900 font-medium leading-relaxed">
                    <span className="font-bold text-teal-800">Action: </span>{card.action}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FlowBranchList({ title, subtitle, steps, accent = 'teal' }) {
  const badgeCls = accent === 'rose' ? 'bg-rose-600' : accent === 'indigo' ? 'bg-indigo-600' : 'bg-teal-600';
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="space-y-2">
        {steps.map((s, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <span className={`w-5 h-5 rounded-full text-white text-[11px] flex items-center justify-center shrink-0 ${badgeCls}`}>
                  {s.step}
                </span>
                <span>{s.title}</span>
              </div>
              {s.action && <p className="text-xs text-slate-700 pl-7 leading-relaxed">{s.action}</p>}
              {(s.branchA || s.branchB) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-7 pt-1">
                  {s.branchA && <div className="rounded-lg bg-teal-50/80 border border-teal-200 px-2.5 py-2 text-xs text-teal-950 leading-relaxed">{s.branchA}</div>}
                  {s.branchB && <div className="rounded-lg bg-amber-50/80 border border-amber-200 px-2.5 py-2 text-xs text-amber-950 leading-relaxed">{s.branchB}</div>}
                </div>
              )}
            </div>
            {idx < steps.length - 1 && (
              <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-slate-400" /></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClinicalChecklistCard({ title, items, tone = 'teal', icon = 'check' }) {
  const cls = TONE_CLS[tone] || TONE_CLS.teal;
  const Icon = icon === 'alert' ? AlertTriangle : icon === 'shield' ? ShieldAlert : CheckCircle2;
  return (
    <div className={`rounded-2xl border overflow-hidden shadow-2xs ${cls.wrap}`}>
      <div className={`px-3.5 py-2 border-b flex items-center gap-2 text-xs font-bold ${cls.head}`}>
        <Icon className="w-4 h-4 shrink-0" />
        <span>{title}</span>
      </div>
      <ul className="p-3.5 bg-white/85 space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-7">
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}
