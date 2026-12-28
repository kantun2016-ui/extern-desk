import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus, Search, FileDown, Copy, Building2, Clock, CheckCheck, ArrowLeft } from 'lucide-react';
import WardPickerView from './WardPickerView';
import WardBedListView from './WardBedListView';
import WardCaseCard from './WardCaseCard';
import WardCaseModal from './WardCaseModal';
import WardTasksTimeline from './WardTasksTimeline';
import WardDischargeModal from './WardDischargeModal';
import WardMediaModal from './WardMediaModal';
import { sortCasesByPriority, formatWardCasesMarkdown, copyToClipboard, downloadFile, PRIORITY_META } from '../utils/formatters';
import { getTodayLocalDate } from '../utils/clinicalUtils';
import { countMediaByCase, deleteAllMediaForCase } from '../utils/mediaStorage';

export default function WardBoardTab({ cases, setCases, privacyMask, showToast, onDischargeCase }) {
  const [viewMode, setViewMode] = useState('wards'); // 'wards' | 'tasks'
  const [selectedWard, setSelectedWard] = useState(null); // null = Ward Picker | 'ALL' | wardName
  const [selectedCaseId, setSelectedCaseId] = useState(null); // null = Bed List | caseId = Full-Width Detail
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [dischargingCase, setDischargingCase] = useState(null);
  const [mediaCase, setMediaCase] = useState(null);
  const [mediaCounts, setMediaCounts] = useState({});

  const refreshMediaCounts = useCallback(() => { countMediaByCase().then(setMediaCounts).catch(() => {}); }, []);
  useEffect(() => { refreshMediaCounts(); }, [refreshMediaCounts, cases.length]);

  const wards = useMemo(() => Array.from(new Set(cases.map((c) => (c.ward || 'ไม่ระบุ Ward').trim()))).sort(), [cases]);
  const totalPendingTasks = useMemo(() => cases.reduce((sum, c) => sum + (c.tasks || []).filter((t) => !t.done).length, 0), [cases]);
  const totalDoneTasks = useMemo(() => cases.reduce((sum, c) => sum + (c.tasks || []).filter((t) => t.done).length, 0), [cases]);

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cases.filter((c) => {
      const cWard = (c.ward || 'ไม่ระบุ Ward').trim();
      if (selectedWard && selectedWard !== 'ALL' && cWard !== selectedWard) return false;
      if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) return false;
      if (!q) return true;
      const hay = [c.code, c.caseType, c.ward, c.bed, c.dx, c.underlyingDisease, c.homeMeds, c.contingency, ...(c.allergies || []), ...(c.tasks || []).map((t) => t.text)].join(' ').toLowerCase();
      return hay.includes(q);
    });
    return sortCasesByPriority(list);
  }, [cases, selectedWard, priorityFilter, query]);

  const activeCase = useMemo(() => (selectedCaseId ? cases.find((c) => c.id === selectedCaseId) || null : null), [cases, selectedCaseId]);
  const wardSiblingCases = useMemo(() => {
    if (!activeCase) return [];
    const targetWard = selectedWard && selectedWard !== 'ALL' ? selectedWard : (activeCase.ward || 'ไม่ระบุ Ward').trim();
    return sortCasesByPriority(cases.filter((c) => selectedWard === 'ALL' || (c.ward || 'ไม่ระบุ Ward').trim() === targetWard));
  }, [cases, activeCase, selectedWard]);

  const handleSaveCase = (saved) => {
    setCases((prev) => (prev.some((c) => c.id === saved.id) ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev]));
    showToast(editingCase ? `อัปเดตเคส ${saved.code} แล้ว` : `เพิ่มเคส ${saved.code} (${saved.caseType === 'trauma' ? 'Trauma' : 'Non-Trauma'}) แล้ว`);
    setSelectedWard((saved.ward || 'ไม่ระบุ Ward').trim());
    setSelectedCaseId(saved.id);
    setEditingCase(null);
  };
  const handleDeleteCase = async (id) => {
    setCases((prev) => prev.filter((c) => c.id !== id));
    if (selectedCaseId === id) setSelectedCaseId(null);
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
    setCases((prev) => prev.map((c) => {
      if (c.id !== caseId) return c;
      const hist = Array.isArray(c.soapHistory) ? [...c.soapHistory] : [];
      if (!hist[histIdx]) return c;
      hist[histIdx] = { ...hist[histIdx], ...nextSoap };
      return { ...c, soapHistory: hist, updatedAt: new Date().toISOString() };
    }));
    showToast('อัปเดต SOAP ย้อนหลังแล้ว');
  };
  const handleAdmitCase = (caseId) => {
    const today = getTodayLocalDate();
    setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, admitted: true, soapDate: today, updatedAt: new Date().toISOString() } : c)));
    showToast('Admit เคสเข้า Ward แล้ว — เปิดช่องบันทึก SOAP รายวันเรียบร้อย');
  };
  const handleUpdateInitialAssessment = (caseId, nextAssessment, syncedSecondaryKey, syncedVal) => {
    setCases((prev) => prev.map((c) => {
      if (c.id !== caseId) return c;
      const extra = {};
      if (syncedSecondaryKey === 'allergy') extra.allergies = String(syncedVal || '').split(/[,;\n]+/).map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== 'nkda');
      if (syncedSecondaryKey === 'medications') extra.homeMeds = syncedVal;
      if (syncedSecondaryKey === 'pastHistory') extra.underlyingDisease = syncedVal;
      return { ...c, ...extra, initialAssessment: nextAssessment, updatedAt: new Date().toISOString() };
    }));
  };
  const handleClearDoneTasks = () => {
    setCases((prev) => prev.map((c) => ({ ...c, tasks: (c.tasks || []).filter((t) => !t.done), updatedAt: new Date().toISOString() })));
    showToast(`ล้างงานที่ทำเสร็จแล้ว (${totalDoneTasks} รายการ) เรียบร้อย`);
  };
  const exportScope = activeCase ? [activeCase] : filteredCases;
  const handleCopyMarkdown = async () => { await copyToClipboard(formatWardCasesMarkdown(exportScope)); showToast('คัดลอก Ward Summary (Markdown) แล้ว'); };
  const handleDownloadMarkdown = () => { downloadFile(formatWardCasesMarkdown(exportScope), `ward-round-${getTodayLocalDate()}.md`, 'text/markdown'); showToast('ดาวน์โหลดไฟล์ Markdown แล้ว'); };
  const maskCls = privacyMask ? 'privacy-blur' : 'privacy-clear';
  const showBedList = selectedWard !== null || query.trim().length > 0;

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ward Round &amp; Case Tracker</h1>
          <p className="text-xs text-slate-500">เลือกวอร์ด → เลือกเตียง/รหัสเคส → ดูข้อมูลและเทียบ SOAP เต็มจอ ({getTodayLocalDate()}) • {cases.length} เคส</p>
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
          <button type="button" id="view-ward-cases" onClick={() => setViewMode('wards')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'wards' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'}`}>
            <Building2 className="w-3.5 h-3.5" /> วอร์ด &amp; เตียง ({cases.length})
          </button>
          <button type="button" id="view-ward-tasks" onClick={() => setViewMode('tasks')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${viewMode === 'tasks' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600'}`}>
            <Clock className="w-3.5 h-3.5" /> รวมงานค้าง ({totalPendingTasks})
          </button>
        </div>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => { setQuery(e.target.value); if (e.target.value.trim()) setSelectedCaseId(null); }} placeholder="ค้นหาเตียง, รหัสเคส (HN), Diagnosis, ยาเดิม, แพ้ยา, งานค้าง..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-teal-500" />
        </div>
      </div>

      {viewMode === 'tasks' ? (
        <WardTasksTimeline cases={filteredCases} privacyMask={privacyMask} onToggleTask={(id, tid) => updateTasks(id, (ts) => ts.map((t) => (t.id === tid ? { ...t, done: !t.done } : t)))} />
      ) : activeCase ? (
        <div className="space-y-3">
          <div className="bg-white p-2.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setSelectedCaseId(null)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">
                <ArrowLeft className="w-3.5 h-3.5" /> รายชื่อเตียง ({selectedWard && selectedWard !== 'ALL' ? selectedWard : activeCase.ward})
              </button>
              <button type="button" onClick={() => { setSelectedCaseId(null); setSelectedWard(null); setQuery(''); }} className="text-xs font-semibold text-slate-500 hover:text-teal-700 px-1">
                เลือกวอร์ดอื่น
              </button>
            </div>
            <div className={`flex flex-wrap items-center gap-1 ${maskCls}`}>
              {wardSiblingCases.map((c) => {
                const pm = PRIORITY_META[c.priority] || PRIORITY_META.stable;
                return (
                  <button key={c.id} type="button" onClick={() => setSelectedCaseId(c.id)} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${c.id === activeCase.id ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${c.id === activeCase.id ? 'bg-white' : pm.dotClass}`} />
                    B{c.bed || '-'} • {c.code}
                  </button>
                );
              })}
            </div>
          </div>
          <WardCaseCard
            key={activeCase.id}
            item={activeCase}
            mediaCount={mediaCounts[activeCase.id] || 0}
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
        </div>
      ) : showBedList ? (
        <WardBedListView
          selectedWard={selectedWard || 'ALL'}
          wards={wards}
          cases={filteredCases}
          mediaCounts={mediaCounts}
          privacyMask={privacyMask}
          priorityFilter={priorityFilter}
          onChangePriority={setPriorityFilter}
          onBackToWards={() => { setSelectedWard(null); setQuery(''); setPriorityFilter('ALL'); }}
          onSelectWard={(w) => { setSelectedWard(w); setSelectedCaseId(null); }}
          onSelectCase={(id) => setSelectedCaseId(id)}
          onAddCase={() => { setEditingCase(null); setModalOpen(true); }}
        />
      ) : (
        <WardPickerView
          cases={cases}
          privacyMask={privacyMask}
          onSelectWard={(w) => { setSelectedWard(w); setSelectedCaseId(null); }}
          onSelectCase={(w, id) => { setSelectedWard(w); setSelectedCaseId(id); }}
          onAddCase={() => { setEditingCase(null); setModalOpen(true); }}
        />
      )}

      <WardCaseModal isOpen={modalOpen} editingCase={editingCase} onClose={() => { setModalOpen(false); setEditingCase(null); }} onSave={handleSaveCase} />
      <WardDischargeModal caseItem={dischargingCase} onClose={() => setDischargingCase(null)} onConfirm={(payload) => { if (selectedCaseId === payload.caseId) setSelectedCaseId(null); deleteAllMediaForCase(payload.caseId).catch(() => {}); onDischargeCase(payload); }} />
      <WardMediaModal caseItem={mediaCase} privacyMask={privacyMask} onClose={() => setMediaCase(null)} onMediaChanged={refreshMediaCounts} showToast={showToast} />
    </section>
  );
}
