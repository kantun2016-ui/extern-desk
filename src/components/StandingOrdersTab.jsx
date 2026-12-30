import { useState, useMemo } from 'react';
import { Search, ClipboardList, HeartPulse, GitBranch } from 'lucide-react';
import ErQuickWorkupBanner from './ErQuickWorkupBanner';
import TimeWindowSelector from './TimeWindowSelector';
import StandingOrderActionBar from './StandingOrderActionBar';
import RabiesTetanusHelper from './RabiesTetanusHelper';
import OpenFractureHelper from './OpenFractureHelper';
import NeonateFeedGirHelper from './NeonateFeedGirHelper';
import AclsAlgorithmPanel, { ACLS_PROTOCOL_IDS } from './AclsAlgorithmPanel';
import InlineAlgorithmPanel from './InlineAlgorithmPanel';
import StandingOrderDiagnosticGallery from './StandingOrderDiagnosticGallery';
import StandingOrderChecklistGrid, { CATEGORY_META } from './StandingOrderChecklistGrid';
import { ALL_PROTOCOLS, DEFAULT_PROTOCOL_ID, SETTING_TABS, PILL_ACTIVE_CLS } from '../utils/standingOrdersCatalog';
import { classifyOrderSchedule, getOrderItemText } from '../utils/orderScheduleClassifier';
import { formatStandingOrderDraft, copyToClipboard } from '../utils/formatters';
import { checkAllergyConflict, normalizeAllergies, calculateCaseCrCl, evaluateCaseRenalAlert, resolveProtocolForOnset } from '../utils/clinicalUtils';

const ALGO_META = {
  copd: { tag: 'GOLD 2027', label: 'COPD Algorithm (GOLD 2027)', on: 'bg-teal-600 text-white shadow-2xs', off: 'text-teal-700 hover:bg-teal-50' },
  asthma: { tag: 'GINA 2026', label: 'Asthma Algorithm (GINA 2026)', on: 'bg-indigo-600 text-white shadow-2xs', off: 'text-indigo-700 hover:bg-indigo-50' },
  kawasaki: { tag: 'AHA 2024', label: 'Kawasaki Algorithm (Complete / Incomplete)', on: 'bg-rose-600 text-white shadow-2xs', off: 'text-rose-700 hover:bg-rose-50' },
};

export default function StandingOrdersTab({ cases, onSendToCase, privacyMask, showToast }) {
  const [settingFilter, setSettingFilter] = useState('ER');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(DEFAULT_PROTOCOL_ID);
  const [selectedOnsetByProtocol, setSelectedOnsetByProtocol] = useState({});
  const [protocolView, setProtocolView] = useState('order'); // 'order' | 'algorithm'
  const [checkedKeys, setCheckedKeys] = useState({});
  const [targetCaseId, setTargetCaseId] = useState(cases[0]?.id || '');
  const [pendingAllergyConfirm, setPendingAllergyConfirm] = useState(null);

  const visibleProtocols = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PROTOCOLS.filter((p) => {
      if (settingFilter === 'ACLS') { if (!ACLS_PROTOCOL_IDS.includes(p.id)) return false; }
      else if (settingFilter !== 'ALL' && p.setting !== settingFilter) return false;
      if (!q) return true;
      return `${p.title} ${p.subtitle} ${p.source_note || ''} ${p.evidence_basis || ''} ${(p.key_labs || []).join(' ')} ${(p.pediatric_dose_caution || []).join(' ')} ${p.ortho_guide ? JSON.stringify(p.ortho_guide) : ''}`.toLowerCase().includes(q);
    });
  }, [settingFilter, query]);

  const rawProtocol = useMemo(() => visibleProtocols.find((p) => p.id === selectedId) || visibleProtocols[0] || ALL_PROTOCOLS[0], [visibleProtocols, selectedId]);
  const { effectiveProtocol: protocol, activeWindow } = useMemo(() => resolveProtocolForOnset(rawProtocol, selectedOnsetByProtocol[rawProtocol.id]), [rawProtocol, selectedOnsetByProtocol]);
  const isAclsProtocol = ACLS_PROTOCOL_IDS.includes(rawProtocol.id);
  const inlineAlgo = rawProtocol.algorithm_link || null;
  const hasAlgorithmView = isAclsProtocol || Boolean(inlineAlgo);
  const effectiveTargetCaseId = useMemo(() => (cases.some((c) => c.id === targetCaseId) ? targetCaseId : cases[0]?.id || ''), [cases, targetCaseId]);
  const targetCase = useMemo(() => cases.find((c) => c.id === effectiveTargetCaseId) || null, [cases, effectiveTargetCaseId]);

  const selectedItemsByCategory = useMemo(() => {
    const res = {};
    CATEGORY_META.forEach(({ key }) => { res[key] = (protocol.categories[key] || []).filter((_, i) => checkedKeys[`${protocol.id}:${key}:${i}`]); });
    return res;
  }, [protocol, checkedKeys]);

  const flatSelectedItems = useMemo(() => {
    const onsetTag = activeWindow ? `•${activeWindow.label}` : '';
    return Object.entries(selectedItemsByCategory).flatMap(([cat, items]) => items.map((raw) => `[${protocol.setting}•${classifyOrderSchedule(cat, raw) === 'one_day' ? 'ONE DAY' : 'CONTINUE'}•${cat.toUpperCase()}${onsetTag}] ${getOrderItemText(raw)}`));
  }, [protocol.setting, activeWindow, selectedItemsByCategory]);

  const targetAllergies = targetCase ? normalizeAllergies(targetCase.allergies) : [];
  const targetRenal = targetCase ? evaluateCaseRenalAlert(calculateCaseCrCl(targetCase)) : null;
  const allergyConflicts = useMemo(
    () => (targetAllergies.length === 0 ? [] : flatSelectedItems.map((item) => ({ item, match: checkAllergyConflict(targetAllergies, item) })).filter((x) => x.match)),
    [targetAllergies, flatSelectedItems]
  );

  const handleSwitchSetting = (next) => {
    setSettingFilter(next);
    setPendingAllergyConfirm(null);
    if (next === 'ACLS') { setSelectedId('er-cardiac-arrest'); setProtocolView('algorithm'); return; }
    setProtocolView('order');
    const first = ALL_PROTOCOLS.find((p) => next === 'ALL' || p.setting === next);
    if (first) setSelectedId(first.id);
  };
  const toggleItem = (catKey, idx) => { setCheckedKeys((prev) => ({ ...prev, [`${protocol.id}:${catKey}:${idx}`]: !prev[`${protocol.id}:${catKey}:${idx}`] })); setPendingAllergyConfirm(null); };
  const selectAllCurrent = (checked, scheduleFilter = null) => {
    const next = { ...checkedKeys };
    CATEGORY_META.forEach(({ key }) => (protocol.categories[key] || []).forEach((raw, idx) => {
      if (!scheduleFilter || classifyOrderSchedule(key, raw) === scheduleFilter) next[`${protocol.id}:${key}:${idx}`] = checked;
    }));
    setCheckedKeys(next);
    setPendingAllergyConfirm(null);
  };
  const handleCopyDraft = async () => {
    if (flatSelectedItems.length === 0) return showToast('กรุณาติ๊กเลือกรายการอย่างน้อย 1 รายการก่อนคัดลอก', 'error');
    await copyToClipboard(formatStandingOrderDraft(protocol, selectedItemsByCategory, classifyOrderSchedule));
    showToast(`คัดลอก Draft Orders (${flatSelectedItems.length} รายการ — แยก One Day / Continue) แล้ว`);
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

  const inlineCfg = ALGO_META[inlineAlgo?.disease] || ALGO_META.asthma;
  const algoTabLabel = isAclsProtocol ? (rawProtocol.id === 'ped-nrp-2025' ? 'รูป NRP 2025 Algorithm (AHA/AAP)' : 'รูป ACLS 2025 Algorithm (AHA)') : inlineCfg.label;
  const algoBtnCls = protocolView === 'algorithm'
    ? (isAclsProtocol ? (rawProtocol.id === 'ped-nrp-2025' ? 'bg-sky-600 text-white shadow-2xs' : 'bg-red-600 text-white shadow-2xs') : inlineCfg.on)
    : (isAclsProtocol ? (rawProtocol.id === 'ped-nrp-2025' ? 'text-sky-700 hover:bg-sky-50' : 'text-red-700 hover:bg-red-50') : inlineCfg.off);

  return (
    <section className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Standing Orders (ER • ACLS/NRP 2025 • Eye/ENT • กุมาร • Neonate • สูติฯ • อายุรกรรม • ศัลยกรรม • ออโธฯ)</h1>
          <p className="text-xs text-slate-500">รวม {ALL_PROTOCOLS.length} โรคพบบ่อย พร้อม Algorithm ในตัว (COPD GOLD 2027, Asthma GINA 2026, Kawasaki AHA 2024, ACLS/NRP) &amp; รูปตัวอย่างช่วยวินิจฉัย</p>
        </div>
        <div className="flex flex-wrap rounded-xl bg-white border border-slate-200 p-1 self-start shadow-2xs gap-0.5">
          {SETTING_TABS.map(({ id, label, icon: Icon, activeCls }) => (
            <button key={id} type="button" id={`orders-filter-${id.toLowerCase()}`} onClick={() => handleSwitchSetting(id)} className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${settingFilter === id ? activeCls : 'text-slate-600 hover:text-slate-900'}`}>
              {Icon && <Icon className="w-3.5 h-3.5" />} {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหา เช่น Kawasaki, COPD, Asthma, Stroke, ACS, Ankle, Arrest..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-teal-500" />
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
          {visibleProtocols.map((p) => (
            <button key={p.id} type="button" id={`order-pill-${p.id}`} onClick={() => { setSelectedId(p.id); setPendingAllergyConfirm(null); if (!ACLS_PROTOCOL_IDS.includes(p.id) && !p.algorithm_link) setProtocolView('order'); }} className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${p.id === rawProtocol.id ? `${PILL_ACTIVE_CLS[p.setting]} shadow-xs` : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
              {settingFilter === 'ALL' && <span className="mr-1 opacity-75">[{({ EYE_ENT: 'Eye/ENT', NEONATE: 'Neonate', MED: 'อายุรกรรม', SURG: 'ศัลยกรรม', ORTHO: 'ออโธฯ' }[p.setting] || p.setting)}]</span>}
              {ACLS_PROTOCOL_IDS.includes(p.id) && <span className="mr-1 text-[10px] font-bold opacity-90">[{p.id === 'ped-nrp-2025' ? 'NRP 2025' : 'ACLS 2025'}]</span>}
              {p.algorithm_link && <span className="mr-1 text-[10px] font-bold opacity-90">[{(ALGO_META[p.algorithm_link.disease] || ALGO_META.asthma).tag}]</span>}
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {hasAlgorithmView && (
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-2xs gap-1">
          <button type="button" id="protocol-tab-order" onClick={() => setProtocolView('order')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${protocolView === 'order' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
            <ClipboardList className="w-3.5 h-3.5" /> Standing Order &amp; Checklist
          </button>
          <button type="button" id="protocol-tab-algorithm" onClick={() => setProtocolView('algorithm')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${algoBtnCls}`}>
            {isAclsProtocol ? <HeartPulse className="w-3.5 h-3.5" /> : <GitBranch className="w-3.5 h-3.5" />} {algoTabLabel}
          </button>
        </div>
      )}

      {hasAlgorithmView && protocolView === 'algorithm' ? (
        isAclsProtocol ? (
          <AclsAlgorithmPanel activeProtocolId={rawProtocol.id} onSelectProtocol={(id) => { if (!visibleProtocols.some((p) => p.id === id)) setSettingFilter('ACLS'); setSelectedId(id); setPendingAllergyConfirm(null); }} />
        ) : (
          <InlineAlgorithmPanel disease={inlineAlgo.disease} section={inlineAlgo.section} />
        )
      ) : (
        <>
          <TimeWindowSelector protocol={rawProtocol} activeWindow={activeWindow} onSelectWindow={(winId) => { setSelectedOnsetByProtocol((prev) => ({ ...prev, [rawProtocol.id]: winId })); setPendingAllergyConfirm(null); }} />
          <ErQuickWorkupBanner protocol={rawProtocol} onOpenAlgorithm={inlineAlgo ? () => setProtocolView('algorithm') : undefined} />
          <StandingOrderDiagnosticGallery protocolId={rawProtocol.id} />
          {rawProtocol.id === 'er-dog-bite' && <RabiesTetanusHelper targetCase={targetCase} onSendOrders={(lines) => effectiveTargetCaseId && onSendToCase(effectiveTargetCaseId, lines)} showToast={showToast} />}
          {rawProtocol.id === 'er-open-fracture' && <OpenFractureHelper targetCase={targetCase} onSendOrders={(lines) => effectiveTargetCaseId && onSendToCase(effectiveTargetCaseId, lines)} showToast={showToast} />}
          {settingFilter === 'NEONATE' && <NeonateFeedGirHelper protocolId={rawProtocol.id} targetCase={targetCase} onSendOrders={(lines) => effectiveTargetCaseId && onSendToCase(effectiveTargetCaseId, lines)} showToast={showToast} />}

          <StandingOrderActionBar
            protocol={protocol}
            activeWindow={activeWindow}
            flatSelectedCount={flatSelectedItems.length}
            cases={cases}
            effectiveTargetCaseId={effectiveTargetCaseId}
            onChangeTargetCase={(val) => { setTargetCaseId(val); setPendingAllergyConfirm(null); }}
            privacyMask={privacyMask}
            onSelectAll={selectAllCurrent}
            onCopyDraft={handleCopyDraft}
            onSend={handleSend}
            targetCase={targetCase}
            targetAllergies={targetAllergies}
            targetRenal={targetRenal}
            pendingAllergyConfirm={pendingAllergyConfirm}
            onCancelAllergyConfirm={() => setPendingAllergyConfirm(null)}
          />

          <StandingOrderChecklistGrid protocol={protocol} checkedKeys={checkedKeys} targetAllergies={targetAllergies} onToggleItem={toggleItem} onSelectSchedule={(sched, checked) => selectAllCurrent(checked, sched)} />
        </>
      )}
    </section>
  );
}
