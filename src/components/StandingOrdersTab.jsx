import { useState, useMemo } from 'react';
import { Copy, Send, ShieldAlert, Search, Siren, BedDouble } from 'lucide-react';
import wardOrdersData from '../data/standingOrders.json';
import erOrdersData from '../data/erStandingOrders.json';
import ErQuickWorkupBanner from './ErQuickWorkupBanner';
import StandingOrderChecklistGrid, { CATEGORY_META } from './StandingOrderChecklistGrid';
import { formatStandingOrderDraft, copyToClipboard } from '../utils/formatters';
import { checkAllergyConflict, normalizeAllergies } from '../utils/clinicalUtils';

const ALL_PROTOCOLS = [
  ...wardOrdersData.map((p) => ({ ...p, setting: 'WARD' })),
  ...erOrdersData.map((p) => ({ ...p, setting: 'ER' })),
];

export default function StandingOrdersTab({ cases, onSendToCase, privacyMask, showToast }) {
  const [settingFilter, setSettingFilter] = useState('ER');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(erOrdersData[0].id);
  const [checkedKeys, setCheckedKeys] = useState({});
  const [targetCaseId, setTargetCaseId] = useState(cases[0]?.id || '');
  const [pendingAllergyConfirm, setPendingAllergyConfirm] = useState(null);

  const visibleProtocols = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PROTOCOLS.filter((p) => {
      if (settingFilter !== 'ALL' && p.setting !== settingFilter) return false;
      if (!q) return true;
      return `${p.title} ${p.subtitle} ${(p.key_labs || []).join(' ')}`.toLowerCase().includes(q);
    });
  }, [settingFilter, query]);

  const protocol = useMemo(() => visibleProtocols.find((p) => p.id === selectedId) || visibleProtocols[0] || ALL_PROTOCOLS[0], [visibleProtocols, selectedId]);
  const effectiveTargetCaseId = useMemo(() => (cases.some((c) => c.id === targetCaseId) ? targetCaseId : cases[0]?.id || ''), [cases, targetCaseId]);
  const targetCase = useMemo(() => cases.find((c) => c.id === effectiveTargetCaseId) || null, [cases, effectiveTargetCaseId]);

  const selectedItemsByCategory = useMemo(() => {
    const result = {};
    CATEGORY_META.forEach(({ key }) => {
      result[key] = (protocol.categories[key] || []).filter((_, idx) => checkedKeys[`${protocol.id}:${key}:${idx}`]);
    });
    return result;
  }, [protocol, checkedKeys]);

  const flatSelectedItems = useMemo(
    () => Object.entries(selectedItemsByCategory).flatMap(([cat, items]) => items.map((text) => `[${protocol.setting === 'ER' ? 'ER-' : ''}${cat.toUpperCase()}] ${text}`)),
    [protocol.setting, selectedItemsByCategory]
  );

  const targetAllergies = targetCase ? normalizeAllergies(targetCase.allergies) : [];
  const allergyConflicts = useMemo(
    () => (targetAllergies.length === 0 ? [] : flatSelectedItems.map((item) => ({ item, match: checkAllergyConflict(targetAllergies, item) })).filter((x) => x.match)),
    [targetAllergies, flatSelectedItems]
  );

  const handleSwitchSetting = (next) => {
    setSettingFilter(next);
    setPendingAllergyConfirm(null);
    const first = ALL_PROTOCOLS.find((p) => next === 'ALL' || p.setting === next);
    if (first) setSelectedId(first.id);
  };

  const toggleItem = (catKey, idx) => {
    setCheckedKeys((prev) => ({ ...prev, [`${protocol.id}:${catKey}:${idx}`]: !prev[`${protocol.id}:${catKey}:${idx}`] }));
    setPendingAllergyConfirm(null);
  };

  const selectAllCurrent = (checked) => {
    const next = { ...checkedKeys };
    CATEGORY_META.forEach(({ key }) => (protocol.categories[key] || []).forEach((_, idx) => { next[`${protocol.id}:${key}:${idx}`] = checked; }));
    setCheckedKeys(next);
    setPendingAllergyConfirm(null);
  };

  const handleCopyDraft = async () => {
    if (flatSelectedItems.length === 0) return showToast('กรุณาติ๊กเลือกรายการอย่างน้อย 1 รายการก่อนคัดลอก', 'error');
    await copyToClipboard(formatStandingOrderDraft(protocol, selectedItemsByCategory));
    showToast(`คัดลอก Draft Orders (${flatSelectedItems.length} รายการ) แล้ว`);
  };

  const handleSend = (forceOverride = false) => {
    if (flatSelectedItems.length === 0) return showToast('กรุณาติ๊กเลือกรายการที่ต้องการส่งเข้าเคสก่อน', 'error');
    if (!effectiveTargetCaseId) return showToast('ยังไม่มีเคสใน Ward Board กรุณาสร้างเคสก่อนส่งงาน', 'error');
    if (allergyConflicts.length > 0 && !forceOverride) {
      setPendingAllergyConfirm(allergyConflicts);
      return showToast('พบรายการยาที่อาจตรงกับประวัติแพ้ยาของเคสนี้ กรุณาตรวจสอบก่อนส่ง!', 'error');
    }
    onSendToCase(effectiveTargetCaseId, flatSelectedItems);
    selectAllCurrent(false);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Standing Orders (ER & Ward)</h1>
          <p className="text-xs text-slate-500">แนวทางประเมินเบื้องต้น, Lab สำคัญ และรายการสั่งการรักษาฉบับร่างทั้งห้องฉุกเฉิน (ER) และหอผู้ป่วยใน (Ward)</p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 self-start shadow-2xs">
          <button type="button" id="orders-filter-er" onClick={() => handleSwitchSetting('ER')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${settingFilter === 'ER' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            <Siren className="w-3.5 h-3.5" /> ER ({erOrdersData.length})
          </button>
          <button type="button" id="orders-filter-ward" onClick={() => handleSwitchSetting('WARD')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${settingFilter === 'WARD' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            <BedDouble className="w-3.5 h-3.5" /> Ward ({wardOrdersData.length})
          </button>
          <button type="button" id="orders-filter-all" onClick={() => handleSwitchSetting('ALL')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${settingFilter === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            ทั้งหมด ({ALL_PROTOCOLS.length})
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาเคส ER/Ward เช่น Hypertensive, Dog bite, RIG, Stroke, DKA..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-teal-500" />
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleProtocols.map((p) => {
            const active = p.id === protocol.id;
            const activeCls = p.setting === 'ER' ? 'bg-rose-600 text-white border-rose-600' : 'bg-teal-600 text-white border-teal-600';
            return (
              <button key={p.id} type="button" id={`order-pill-${p.id}`} onClick={() => { setSelectedId(p.id); setPendingAllergyConfirm(null); }} className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${active ? `${activeCls} shadow-xs` : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
                {settingFilter === 'ALL' && <span className="mr-1 opacity-75">[{p.setting}]</span>}
                {p.title}
              </button>
            );
          })}
        </div>
      </div>

      <ErQuickWorkupBanner protocol={protocol} />

      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-800">{protocol.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono">{protocol.verification_status}</span>
            <button type="button" onClick={() => selectAllCurrent(true)} className="text-xs font-semibold text-teal-700 hover:underline ml-1">เลือกทั้งหมด</button>
            <button type="button" onClick={() => selectAllCurrent(false)} className="text-xs font-medium text-slate-500 hover:underline">ล้างที่เลือก</button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" id="btn-copy-standing-draft" onClick={handleCopyDraft} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Copy className="w-3.5 h-3.5" /> Copy Draft ({flatSelectedItems.length})
            </button>
            <select aria-label="เลือกเคสปลายทาง" value={effectiveTargetCaseId} onChange={(e) => { setTargetCaseId(e.target.value); setPendingAllergyConfirm(null); }} className={`px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 max-w-[190px] ${privacyMask ? 'privacy-blur' : ''}`}>
              {cases.length === 0 ? <option value="">ไม่มีเคส</option> : cases.map((c) => <option key={c.id} value={c.id}>{c.code} ({c.ward} B{c.bed})</option>)}
            </select>
            <button type="button" id="btn-send-to-ward" disabled={!effectiveTargetCaseId} onClick={() => handleSend(false)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 shadow-xs">
              <Send className="w-3.5 h-3.5" /> Send to Ward Case
            </button>
          </div>
        </div>

        {targetAllergies.length > 0 && (
          <div className={`flex items-center gap-1.5 text-xs text-red-700 font-semibold ${privacyMask ? 'privacy-blur' : ''}`}>
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>เคสปลายทาง ({targetCase?.code}) มีประวัติแพ้ยา: {targetAllergies.join(', ')}</span>
          </div>
        )}

        {pendingAllergyConfirm && (
          <div className="rounded-xl bg-red-50 border border-red-300 p-3 space-y-2 text-xs text-red-900">
            <div className="font-bold flex items-center gap-1.5 text-red-800">
              <ShieldAlert className="w-4 h-4 text-red-600" /> ตรวจพบคำสั่งที่อาจตรงกับประวัติแพ้ยาของเคส {targetCase?.code}:
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {pendingAllergyConfirm.map((c, i) => <li key={i}><strong>{c.match.reason}</strong> — {c.item}</li>)}
            </ul>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setPendingAllergyConfirm(null)} className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-800 font-semibold">ยกเลิกเพื่อแก้ไข</button>
              <button type="button" id="btn-confirm-allergy-override" onClick={() => handleSend(true)} className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700">ยืนยันส่งเป็น Draft</button>
            </div>
          </div>
        )}
      </div>

      <StandingOrderChecklistGrid protocol={protocol} checkedKeys={checkedKeys} targetAllergies={targetAllergies} onToggleItem={toggleItem} />
    </section>
  );
}
