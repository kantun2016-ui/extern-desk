import ProcedureDeck from './ProcedureDeck';

export default function ProceduresLogTab() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Procedures Checklist (หัตถการสำคัญ)
        </h1>
        <p className="text-xs text-slate-500">
          ขั้นตอนหัตถการ MDCU (สูติฯ / ER / Trauma / Anes / Med / Ped) พร้อม Checklist อุปกรณ์และ Red Flags
        </p>
      </div>
      <ProcedureDeck />
    </section>
  );
}
