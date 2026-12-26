import { useState } from 'react';
import { Plus } from 'lucide-react';

const DEPARTMENTS = ['Med', 'Surg', 'OB-GYN', 'Ped', 'ER', 'Ortho', 'FamMed', 'Other'];
const ROLES = ['Observe', 'Assist', 'Perform'];

export default function LogbookEntryForm({ onAdd }) {
  const [department, setDepartment] = useState('Med');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [role, setRole] = useState('Perform');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `log-${Date.now()}`,
      date,
      department,
      role,
      title: title.trim(),
      note: note.trim(),
    });
    setTitle('');
    setNote('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
    >
      <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
        บันทึกเคส / หัตถการใหม่ (ห้ามระบุชื่อผู้ป่วย/HN)
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <select
          aria-label="แผนก"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <input
          type="date"
          aria-label="วันที่"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
        />
        <select
          aria-label="บทบาท"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          required
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="ชื่อหัตถการ / เคส เช่น Lumbar Puncture, DKA admission"
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Learning points สั้นๆ (ไม่บังคับ)"
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
      >
        <Plus className="w-4 h-4" />
        เพิ่มรายการ Logbook
      </button>
    </form>
  );
}
