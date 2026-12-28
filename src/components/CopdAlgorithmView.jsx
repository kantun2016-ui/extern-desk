import { useState } from 'react';
import { Activity, GitBranch, Siren, ShieldCheck } from 'lucide-react';
import { SeverityCardsGrid, FlowBranchList, ClinicalChecklistCard } from './AlgorithmFlowSection';

const COPD_SUBTABS = [
  { id: 'abe', label: 'ABE & Initial Rx', icon: Activity },
  { id: 'followup', label: 'Follow-Up Tx', icon: GitBranch },
  { id: 'exacerbation', label: 'Acute Exacerbation & NIV', icon: Siren },
  { id: 'discharge', label: 'Discharge, LTOT & Vaccines', icon: ShieldCheck },
];

export default function CopdAlgorithmView({ data, initialSection = 'abe' }) {
  const [subTab, setSubTab] = useState(COPD_SUBTABS.some((t) => t.id === initialSection) ? initialSection : 'abe');
  const [hasExac, setHasExac] = useState(false);
  const [highSymptom, setHighSymptom] = useState(false);
  const [eosBand, setEosBand] = useState('mid'); // low (<100), mid (100-299), high (>=300)

  const goldGroup = hasExac ? 'E' : highSymptom ? 'B' : 'A';
  const initialRx =
    goldGroup === 'A'
      ? { title: 'Group A -> เริ่มด้วย A LAMA (อัปเดตใหม่ GOLD 2027!)', detail: 'แนะนำ LAMA เดี่ยวเพื่อลดอาการเหนื่อย (หากไม่มีหรือเข้าไม่ถึง LAMA ให้ใช้ Short-acting bronchodilator แทน)' }
      : goldGroup === 'B'
        ? { title: 'Group B -> เริ่มด้วย LABA + LAMA (Single Inhaler)', detail: 'LABA+LAMA เหนือกว่า LAMA เดี่ยวอย่างมีนัยสำคัญในผู้ป่วยอาการมาก (mMRC >=2 / CAAT >=10) + ประเมินโรคร่วม (CVD, ฯลฯ)' }
        : eosBand === 'high'
          ? { title: 'Group E (Eos >=300) -> พิจารณา LABA + LAMA + ICS', detail: 'Group E (มี >=1 Moderate/Severe exacerbation ในปีที่ผ่านมา) + Blood Eosinophils >=300 cells/µL -> พิจารณา Triple therapy (Single inhaler) ตั้งแต่เริ่มต้น' }
          : { title: 'Group E -> เริ่มด้วย LABA + LAMA (Single Inhaler)', detail: 'Group E (>=1 Moderate/Severe exacerbation/ปี): LABA+LAMA เป็นทางเลือกแรกในการลดกำเริบ (ไม่แนะนำ LABA+ICS; ยกเว้นมี Asthma ร่วมด้วยต้องมี ICS เสมอ!)' };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
        {COPD_SUBTABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            id={`copd-subtab-${id}`}
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              subTab === id ? 'bg-teal-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {subTab === 'abe' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-teal-200 bg-white p-4 space-y-3 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">GOLD 2027 Interactive ABE Classifier & Initial Pharmacotherapy (Fig. 2.14 & 3.8)</h3>
              <p className="text-xs text-slate-500">ต้องยืนยันการวินิจฉัยด้วย Post-BD Spirometry FEV1/FVC &lt; 0.7 ก่อนเสมอ (ทำซ้ำหากอยู่ระหว่าง 0.6–0.8)</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/70">
                <div className="font-bold text-slate-800">1) ประวัติกำเริบในปีที่ผ่านมา</div>
                <div className="flex flex-col gap-1.5">
                  <button type="button" onClick={() => setHasExac(false)} className={`px-2.5 py-1.5 rounded-lg border text-left font-medium ${!hasExac ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                    0 Moderate / Severe exacerbation
                  </button>
                  <button type="button" onClick={() => setHasExac(true)} className={`px-2.5 py-1.5 rounded-lg border text-left font-medium ${hasExac ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                    &gt;= 1 Moderate หรือ Severe (Group E ใหม่!)
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/70">
                <div className="font-bold text-slate-800">2) อาการ (mMRC / CAAT)</div>
                <div className="flex flex-col gap-1.5">
                  <button type="button" onClick={() => setHighSymptom(false)} className={`px-2.5 py-1.5 rounded-lg border text-left font-medium ${!highSymptom ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                    mMRC 0–1 และ CAAT &lt; 10
                  </button>
                  <button type="button" onClick={() => setHighSymptom(true)} className={`px-2.5 py-1.5 rounded-lg border text-left font-medium ${highSymptom ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                    mMRC &gt;= 2 หรือ CAAT &gt;= 10
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/70">
                <div className="font-bold text-slate-800">3) Blood Eosinophils (cells/µL)</div>
                <div className="flex flex-col gap-1.5">
                  {[
                    ['low', '< 100 (ไม่หนุน ICS)'],
                    ['mid', '100–299 (พิจารณาเมื่อกำเริบซ้ำ)'],
                    ['high', '>= 300 (หนุน Triple หาก Group E)'],
                  ].map(([val, label]) => (
                    <button key={val} type="button" onClick={() => setEosBand(val)} className={`px-2.5 py-1.5 rounded-lg border text-left font-medium ${eosBand === val ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={`rounded-xl p-3.5 border ${goldGroup === 'E' ? 'bg-rose-50 border-rose-200 text-rose-950' : goldGroup === 'B' ? 'bg-amber-50 border-amber-200 text-amber-950' : 'bg-teal-50 border-teal-200 text-teal-950'}`}>
              <div className="text-sm font-bold">{initialRx.title}</div>
              <p className="text-xs mt-1 leading-relaxed">{initialRx.detail}</p>
              <p className="text-[11px] mt-1.5 opacity-85">* ทุกรายควรได้รับ Short-acting bronchodilator พ่นบรรเทาอาการฉุกเฉิน และหากมี Asthma ร่วมด้วยให้รักษาตามแนวทาง Asthma (ต้องมี ICS)</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900">Spirometric Airflow Obstruction Grades (Post-BD FEV1/FVC &lt; 0.7 — GLI-Global)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {data.spirometry_grades.map((g, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="font-bold text-slate-900">{g.grade}</div>
                  <div className="text-slate-600 mt-0.5">{g.fev1}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'followup' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FlowBranchList title="Pathway 1: Persistent Dyspnea (Fig. 3.9)" subtitle="หากยังมีอาการเหนื่อยหรือจำกัดกิจกรรมบนยาเดิม" steps={data.followup_dyspnea} accent="teal" />
            <FlowBranchList title="Pathway 2: >=1 Moderate/Severe Exacerbation (Fig. 3.9)" subtitle="ใช้เส้นทางนี้เสมอหากมีทั้งอาการเหนื่อยและการกำเริบ" steps={data.followup_exacerbations} accent="rose" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <ClinicalChecklistCard title="Strongly Favors ICS (Fig. 3.10)" items={data.ics_factors.strongly_favors} tone="emerald" />
            <ClinicalChecklistCard title="Favors ICS (พิจารณาใช้)" items={data.ics_factors.favors} tone="amber" />
            <ClinicalChecklistCard title="Against ICS (หลีกเลี่ยง)" items={data.ics_factors.against} tone="rose" icon="alert" />
          </div>
        </div>
      )}

      {subTab === 'exacerbation' && (
        <div className="space-y-4">
          <SeverityCardsGrid title="1) Rome Classification of COPD Exacerbation Severity (GOLD 2027 Fig. 4.2)" subtitle="ประเมินความรุนแรง ณ จุดดูแล พร้อมคัดกรอง Mimics: Pneumonia, HF (BNP/Echo), MI/AF (EKG/Troponin), PE (CTPA), Pneumothorax" cards={data.rome_severity} />
          <SeverityCardsGrid title="2) Respiratory Support Algorithm: HFNT vs NIV vs IMV (GOLD 2027 Fig. 4.8–4.10)" subtitle="NIV (BiPAP) เป็น First-line ใน Acute hypercapnic respiratory acidosis (อัตราสำเร็จ 80–85%, ลด Intubation & Mortality)" cards={data.respiratory_support} />
        </div>
      )}

      {subTab === 'discharge' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ClinicalChecklistCard title="Hospital Discharge, LTOT & Follow-Up (GOLD 2027 Fig. 4.11 & 3.22)" items={data.discharge_vaccines.discharge_steps} tone="teal" />
          <ClinicalChecklistCard title="Recommended Vaccinations in COPD (GOLD 2027 Fig. 3.6)" items={data.discharge_vaccines.vaccines} tone="sky" />
        </div>
      )}
    </div>
  );
}
