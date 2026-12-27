import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Search, FileDown, Copy, LayoutGrid, Clock, CheckCheck } from 'lucide-react';
import WardCaseCard from './WardCaseCard';
import WardCaseModal from './WardCaseModal';
import WardTasksTimeline from './WardTasksTimeline';
import WardDischargeModal from './WardDischargeModal';
import WardMediaModal from './WardMediaModal';
import { sortCasesByPriority, formatWardCasesMarkdown, copyToClipboard, downloadFile } from '../utils/formatters';
import { getTodayLocalDate } from '../utils/clinicalUtils';
import { countMediaByCase, deleteAllMediaForCase } from '../utils/mediaStorage';

export default function WardBoardTab({ cases, setCases, privacyMask, showToast, onDischargeCase }) {
  const [viewMode, setViewMode] = useState('cases');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [dischargingCase, setDischargingCase] = useState(null);
  const [mediaCase, setMediaCase] = useState(null);
  const [mediaCounts, setMediaCounts] = useState({});
  const refreshMediaCounts = useCallback(() => { countMediaByCase().then(setMediaCounts).catch(() => {}); }, []);
  useEffect(() => { refreshMediaCounts(); }, [refreshMediaCounts, cases.length]);
  const wards = useMemo(() => Array.from(new Set(cases.map((c) => c.ward).filter(Boolean))).sort(), [cases]);
  const totalPendingTasks = useMemo(() => cases.reduce((sum, c) => sum + (c.tasks || []).filter((t) => !t.done).length, 0), [cases]);
  const totalDoneTasks = useMemo(() => cases.reduce((sum, c) => sum + (c.tasks || []).filter((t) => t.done).length, 0), [cases]);
  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cases.filter((c) => {
      if (wardFilter !== 'ALL' && c.ward !== wardFilter) return false;
      if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
      if (!q) return true;
      const hay = [c.code, c.caseType, c.ward, c.bed, c.dx, c.underlyingDisease, c.homeMeds, c.contingency, ...(c.allergies || []), ...(c.tasks || []).map((t) => t.text)].join(' ').toLowerCase();
      return hay.includes(q);
    });
    return sortCasesByPriority(list);
  }, [cases, wardFilter, priorityFilter, query]);
  const handleSaveCase = (saved) => {
    setCases((prev) => (prev.some((c) => c.id === saved.id) ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev]));
    showToast(editingCase ? `อัปเดตเคส ${saved.code} แล้ว` : `เพิ่มเคส ${saved.code} (${saved.caseType === 'trauma' ? 'Trauma' : 'Non-Trauma'}) แล้ว`);
    setEditingCase(null);
  };
  const handleDeleteCase = async (id) => {
    setCases((prev) => prev.filter((c) => c.id !== id));
    await deleteAllMediaForCase(id).catch(() => {});
    refreshMediaCounts();
    showToast('ลบเคสและไฟล์แนบเรียบร้อย', 'info');
  };
  const updateTasks = (caseId, updater) => setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, tasks: updater(c.tasks || []), updatedAt: new Date().toISOString() } : c)));
  const handleUpdateTodaySoap = (caseId, field, value) => {
    const today = getTodayLocalDate();
    setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, soapDate: today, soap: { s: '', o: '', a: '', p: '', ...(c.soap || {}), [field]: value }, updatedAt: new Date().toISOString() } : c)));
  };

  const handleUpdateHistorySoap = (caseId, histIdx, nextSoap) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const hist = Array.isArray(c.soapHistory) ? [...c.soapHistory] : [];
        if (!hist[histIdx]) return c;
        hist[histIdx] = { ...hist[histIdx], ...nextSoap };
        return { ...c, soapHistory: hist, updatedAt: new Date().toISOString() };
      })
    );
    showToast('อัปเดต SOAP ย้อนหลังแล้ว');
  };
  const handleAdmitCase = (caseId) => {
    const today = getTodayLocalDate();
    setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, admitted: true, soapDate: today, updatedAt: new Date().toISOString() } : c)));
    showToast('Admit เคสเข้า Ward แล้ว — เปิดช่องบันทึก SOAP รายวันเรียบร้อย');
  };
  const handleUpdateInitialAssessment = (caseId, nextAssessment, syncedSecondaryKey, syncedVal) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const extra = {};
        if (syncedSecondaryKey === 'allergy') extra.allergies = String(syncedVal || '').split(/[,;\n]+/).map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== 'nkda');
        if (syncedSecondaryKey === 'medications') extra.homeMeds = syncedVal;
        if (syncedSecondaryKey === 'pastHistory') extra.underlyingDisease = syncedVal;
        return { ...c, ...extra, initialAssessment: nextAssessment, updatedAt: new Date().toISOString() };
      })
    );
  };
  const handleClearDoneTasks = () => {
    setCases((prev) => prev.map((c) => ({ ...c, tasks: (c.tasks || []).filter((t) => !t.done), updatedAt: new Date().toISOString() })));
    showToast(`ล้างงานที่ทำเสร็จแล้ว (${totalDoneTasks} รายการ) เรียบร้อย`);
  };
  const handleCopyMarkdown = async () => {
    await copyToClipboard(formatWardCasesMarkdown(filteredCases));
    showToast('คัดลอก Ward Summary (Markdown) แล้ว');
  };
  const handleDownloadMarkdown = () => {
    downloadFile(formatWardCasesMarkdown(filteredCases), `ward-round-${getTodayLocalDate()}.md`, 'text/markdown');
    showToast('ดาวน์โหลดไฟล์ Markdown แล้ว');
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ward Round & Case Tracker</h1>
          <p className="text-xs text-slate-500">รองรับ Trauma (X-ABCDE/AMPLE) & Non-Trauma • เปิด SOAP อัตโนมัติหลัง Admit ({getTodayLocalDate()}) • {filteredCases.length}/{cases.length} เคส</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {totalDoneTasks > 0 && (
            <button type="button" onClick={handleClearDoneTasks} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-200/70">
              <CheckCheck className="w-3.5 h-3.5 text-teal-600" /> ล้างงานเสร็จ ({totalDoneTasks})
            </button>
          )}
          <button type="button" id="btn-ward-copy-md" onClick={handleCopyMarkdown} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Copy className="w-3.5 h-3.5" /> Copy MD
          </button>
          <button type="button" id="btn-ward-export-md" onClick={handleDownloadMarkdown} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <FileDown className="w-3.5 h-3.5" /> Export MD
          </button>
          <button type="button" id="btn-add-case" onClick={() => { setEditingCase(null); setModalOpen(true); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-xs">
            <Plus className="w-4 h-4" /> เพิ่มเคส
          </button>
        </div>
      </div>

      <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col lg:flex-row gap-2.5">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start shrink-0">
          <button type="button" id="view-ward-cases" onClick={() => setViewMode('cases')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'cases' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'}`}>
            <LayoutGrid className="w-3.5 h-3.5" /> การ์ดเคส ({filteredCases.length})
          </button>
          <button type="button" id="view-ward-tasks" onClick={() => setViewMode('tasks')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'tasks' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'}`}>
            <Clock className="w-3.5 h-3.5" /> รวมงานค้าง ({totalPendingTasks})
          </button>
        </div>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหา รหัสเคส, Diagnosis, โรคประจำตัว, ยาเดิม, แพ้ยา, งานค้าง..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
        </div>
        <div className="flex gap-2">
          <select aria-label="กรองตาม Ward" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700">
            <option value="ALL">ทุก Ward</option>
            {wards.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <select aria-label="กรองตาม Priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700">
            <option value="ALL">ทุก Priority</option>
            <option value="urgent">Urgent</option>
            <option value="watch">Watch</option>
            <option value="stable">Stable</option>
          </select>
        </div>
      </div>

      {viewMode === 'tasks' ? (
        <WardTasksTimeline cases={filteredCases} privacyMask={privacyMask} onToggleTask={(id, tid) => updateTasks(id, (ts) => ts.map((t) => (t.id === tid ? { ...t, done: !t.done } : t)))} />
      ) : filteredCases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700">ไม่พบเคสที่ตรงกับเงื่อนไข</p>
          <p className="text-xs text-slate-500">ลองปรับตัวกรอง หรือกด "เพิ่มเคส" เพื่อเริ่มติดตามผู้ป่วย (Trauma / Non-Trauma)</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCases.map((item) => (
            <WardCaseCard
              key={item.id}
              item={item}
              mediaCount={mediaCounts[item.id] || 0}
              privacyMask={privacyMask}
              onEdit={(c) => { setEditingCase(c); setModalOpen(true); }}
              onDelete={handleDeleteCase}
              onDischarge={setDischargingCase}
              onOpenMedia={setMediaCase}
              onAdmitCase={handleAdmitCase}
              onUpdateInitialAssessment={handleUpdateInitialAssessment}
              onAddTask={(id, text, dueTime) => updateTasks(id, (ts) => [...ts, { id: `t-${Date.now()}`, text, dueTime: dueTime || '', done: false }])}
              onToggleTask={(id, tid) => updateTasks(id, (ts) => ts.map((t) => (t.id === tid ? { ...t, done: !t.done } : t)))}
              onDeleteTask={(id, tid) => updateTasks(id, (ts) => ts.filter((t) => t.id !== tid))}
              onUpdateTodaySoap={handleUpdateTodaySoap}
              onUpdateHistorySoap={handleUpdateHistorySoap}
            />
          ))}
        </div>
      )}

      <WardCaseModal isOpen={modalOpen} editingCase={editingCase} onClose={() => { setModalOpen(false); setEditingCase(null); }} onSave={handleSaveCase} />
      <WardDischargeModal caseItem={dischargingCase} onClose={() => setDischargingCase(null)} onConfirm={(payload) => { deleteAllMediaForCase(payload.caseId).catch(() => {}); onDischargeCase(payload); }} />
      <WardMediaModal caseItem={mediaCase} privacyMask={privacyMask} onClose={() => setMediaCase(null)} onMediaChanged={refreshMediaCounts} showToast={showToast} />
    </section>
  );
}
