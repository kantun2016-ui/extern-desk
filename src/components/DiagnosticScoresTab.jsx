import { useState, useMemo } from 'react';
import { CheckSquare, Square, Copy, Send, RotateCcw, Calculator } from 'lucide-react';
import { CHECKLIST_SCORES } from '../utils/clinicalScores';
import { copyToClipboard } from '../utils/formatters';
import AnionGapCalculator from './AnionGapCalculator';
import CrClCalculator from './CrClCalculator';

const LEVEL_STYLES = {
  high: 'bg-red-50 border-red-300 text-red-900',
  moderate: 'bg-amber-50 border-amber-300 text-amber-900',
  low: 'bg-teal-50 border-teal-300 text-teal-900',
};

export default function DiagnosticScoresTab({ cases, onSendToCase, privacyMask, showToast }) {
  const [activeScoreId, setActiveScoreId] = useState(CHECKLIST_SCORES[0].id);
  const [checkedMap, setCheckedMap] = useState({});
  const [targetCaseId, setTargetCaseId] = useState(cases[0]?.id || '');

  const currentScore = useMemo(
    () => CHECKLIST_SCORES.find((s) => s.id === activeScoreId) || null,
    [activeScoreId]
  );

  const effectiveTargetCaseId = useMemo(
    () => (cases.some((c) => c.id === targetCaseId) ? targetCaseId : cases[0]?.id || ''),
    [cases, targetCaseId]
  );

  const selectedIds = checkedMap[activeScoreId] || {};

  const totalPoints = useMemo(() => {
    if (!currentScore) return 0;
    return currentScore.criteria.reduce((sum, c) => (selectedIds[c.id] ? sum + c.points : sum), 0);
  }, [currentScore, selectedIds]);

  const interpretation = useMemo(
    () => (currentScore ? currentScore.interpret(totalPoints) : null),
    [currentScore, totalPoints]
  );

  const toggleCriterion = (critId) => {
    setCheckedMap((prev) => ({
      ...prev,
      [activeScoreId]: { ...(prev[activeScoreId] || {}), [critId]: !prev[activeScoreId]?.[critId] },
    }));
  };

  const resetCurrent = () => {
    setCheckedMap((prev) => ({ ...prev, [activeScoreId]: {} }));
  };

  const buildSummaryText = () => {
    if (!currentScore || !interpretation) return '';
    const picked = currentScore.criteria.filter((c) => selectedIds[c.id]).map((c) => `${c.label} (${c.points > 0 ? `+${c.points}` : c.points})`);
    return `${currentScore.shortName} = ${totalPoints} (${interpretation.badge}) — ${interpretation.action}${picked.length ? ` | Criteria: ${picked.join('; ')}` : ''}`;
  };

  const handleCopy = async () => {
    await copyToClipboard(buildSummaryText());
    showToast(`คัดลอกผล ${currentScore.shortName} แล้ว`);
  };

  const handleSendToCase = () => {
    if (!effectiveTargetCaseId) {
      showToast('ยังไม่มีเคสบน Ward Board', 'error');
      return;
    }
    onSendToCase(effectiveTargetCaseId, [`[SCORE] ${buildSummaryText()}`]);
  };

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Clinical Diagnostic Scores</h1>
        <p className="text-xs text-slate-500">
          คำนวณคะแนนช่วยประเมินการวินิจฉัยและความรุนแรงหน้าวอร์ด (ใช้ประกอบการตัดสินใจร่วมกับแพทย์ผู้ควบคุม)
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CHECKLIST_SCORES.map((s) => (
          <button key={s.id} type="button" id={`score-tab-${s.id}`} onClick={() => setActiveScoreId(s.id)} className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${activeScoreId === s.id ? 'bg-teal-600 text-white border-teal-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
            {s.shortName}
          </button>
        ))}
        <button type="button" id="score-tab-crcl" onClick={() => setActiveScoreId('crcl')} className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${activeScoreId === 'crcl' ? 'bg-teal-600 text-white border-teal-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
          CrCl (Cockcroft-Gault)
        </button>
        <button type="button" id="score-tab-anion-gap" onClick={() => setActiveScoreId('anion-gap')} className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${activeScoreId === 'anion-gap' ? 'bg-teal-600 text-white border-teal-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
          Anion Gap & Corr. Na
        </button>
      </div>

      {activeScoreId === 'crcl' ? (
        <CrClCalculator showToast={showToast} />
      ) : activeScoreId === 'anion-gap' ? (
        <AnionGapCalculator showToast={showToast} />
      ) : currentScore && interpretation ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {/* Criteria List */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">{currentScore.name}</h2>
                <p className="text-xs text-slate-500">{currentScore.description}</p>
              </div>
              <button type="button" onClick={resetCurrent} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 shrink-0">
                <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ต
              </button>
            </div>

            <ul className="space-y-1.5">
              {currentScore.criteria.map((c) => {
                const checked = !!selectedIds[c.id];
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => toggleCriterion(c.id)}
                      className={`w-full flex items-start justify-between gap-3 p-2.5 rounded-xl border text-left text-xs transition-colors ${
                        checked
                          ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                          : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-start gap-2.5">
                        {checked ? <CheckSquare className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />}
                        <span className="leading-snug">{c.label}</span>
                      </span>
                      <span className={`font-mono font-bold shrink-0 px-2 py-0.5 rounded-md text-[11px] ${c.points < 0 ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-800'}`}>
                        {c.points > 0 ? `+${c.points}` : c.points}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Score Interpretation Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                <Calculator className="w-4 h-4 text-teal-600" /> Total Score
              </span>
              <span className="text-3xl font-bold font-mono text-slate-900" id="score-total-value">
                {totalPoints}
              </span>
            </div>

            <div className={`p-3.5 rounded-xl border space-y-1.5 ${LEVEL_STYLES[interpretation.level]}`}>
              <div className="text-xs font-bold uppercase tracking-wide">{interpretation.badge}</div>
              <div className="text-xs font-semibold">{interpretation.summary}</div>
              <p className="text-xs leading-relaxed opacity-90">{interpretation.action}</p>
            </div>

            <div className="space-y-2 pt-1 border-t border-slate-100">
              <button type="button" id="btn-copy-score" onClick={handleCopy} className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Copy className="w-3.5 h-3.5" /> Copy ผลคะแนน
              </button>
              <div className="flex gap-1.5">
                <select aria-label="เลือกเคสส่งผลคะแนน" value={effectiveTargetCaseId} onChange={(e) => setTargetCaseId(e.target.value)} className={`flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white ${privacyMask ? 'privacy-blur' : ''}`}>
                  {cases.length === 0 ? <option value="">ไม่มีเคส</option> : cases.map((c) => <option key={c.id} value={c.id}>{c.code} ({c.ward})</option>)}
                </select>
                <button type="button" id="btn-send-score" disabled={!effectiveTargetCaseId} onClick={handleSendToCase} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 disabled:opacity-50 shrink-0">
                  <Send className="w-3.5 h-3.5" /> ส่งเข้าเคส
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
