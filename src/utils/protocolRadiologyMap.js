import radiographicLibrary from '../data/radiographicLibrary.json';

const RAD_BY_ID = Object.fromEntries(radiographicLibrary.map((item) => [item.id, item]));

export const PROTOCOL_RADIOLOGY_MAP = {
  // === PED ===
  'ped-kawasaki': ['ped-kawasaki-disease-coronary-aneurysm-aha-2024'],
  'ped-croup': ['ped-croup-steeple-sign-xray', 'ped-acute-epiglottitis-thumbprint-lateral-neck-xray'],
  'ped-asthma': ['ped-asthma-pneumomediastinum-cxr'],
  'ped-dengue': ['ped-dengue-dhf-plasma-leakage-cxr-course'],
  'ped-cap': ['ped-lobar-viral-interstitial-pneumonia-cxr', 'ped-round-necrotizing-pneumonia-cxr', 'ped-pleural-effusion-lung-us-cxr-ct'],
  'ped-uti': ['ped-uti-rbus-vcug-dmsa-thai-cpg-2565-imaging', 'ped-vur-vcug-grading-dmsa', 'ped-hydronephrosis-renal-us'],
  'ped-functional-constipation': ['neonate-functional-gi-gerd-constipation-red-flags', 'neonate-hirschsprung-xray-barium-enema'],
  'ped-apsgn-nephrotic': ['ped-apsgn-post-streptococcal-gn-course-biopsy-pathology', 'ped-nephrotic-syndrome-kdigo-2021-steroid-relapse-algorithm', 'med-glomerular-disease-urine-microscopy-crescentic-gn'],
  'ped-dka': ['ped-dka-ispad-thai-2566-severity-fluid-insulin-cerebral-edema'],
  'ped-gi-bleed-volvulus': ['neonate-midgut-volvulus-ugi', 'ped-foreign-body-ingestion-endoscopy-timing-button-battery', 'ped-caustic-ingestion-obscure-gib-tc99-rbc-scan', 'ped-meckel-diverticulum-tc99m-scan'],
  'ped-intussusception': ['ped-intussusception-us'],
  'ped-pyloric-stenosis': ['ped-pyloric-stenosis-us', 'neonate-hps-single-bubble-us'],
  'ped-cns-infection': ['ped-hsv-encephalitis-mri', 'ped-brain-abscess-ct-mri', 'ped-cerebral-edema-types-ct'],
  'ped-itp-hemophilia-apcd': ['ped-acute-leukemia-all-aml-smear-morphology'],

  // === NEONATE ===
  'ped-neonatal-jaundice': ['neonate-kernicterus-aap-2022-phototherapy-exchange'],
  'ped-neonatal-sepsis': ['neonate-eos-sepsis-aap-kaiser-calculator-csf-cutoffs', 'neonate-triple-i-chorioamnionitis-eos-management-algorithm'],
  'ped-neonatal-rd': ['neonate-rds-cxr', 'neonate-rds-lung-ultrasound-snowflake-whiteout', 'neonate-ttnb-cxr', 'neonate-mas-cxr', 'neonate-pneumothorax-cxr'],
  'ped-cchd-emergency': ['ped-tof-boot-heart-cxr', 'ped-tga-egg-on-string-cxr', 'ped-tapvr-snowman-cxr', 'neonate-tricuspid-atresia-cxr-ekg', 'ped-coarctation-aorta-cxr-mri'],
  'ped-neonatal-nec': ['neonate-nec-pneumatosis-free-air'],
  'ped-neonatal-hie': ['neonate-hie-perinatal-asphyxia-sarnat-hypothermia', 'neonate-ivh-cranial-us'],
  'ped-neonatal-pphn-aop': ['neonate-pphn-differential-saturation-echo-shunt', 'neonate-cdh-cxr'],
  'ped-neonatal-cholestasis-biliary-atresia': ['neonate-biliary-atresia-triangular-cord-disida-ioc', 'ped-choledochal-cyst-us'],
  'ped-neonatal-hypoglycemia': ['neonate-sga-iugr-fenton-ponderal-index-idm'],

  // === ER ===
  'er-acs': ['med-stemi-wellens-dewinter-ekg', 'med-coronary-angiography-basic-views'],
  'er-acute-stroke': ['med-stroke-aspects-score-mtici-vascular-territories-ct', 'med-stroke-arterial-vs-venous-territories-toast-rtpa-cutoffs', 'med-acute-ischemic-stroke-dwi-ht', 'med-stroke-mca-territory-aphasia-localization', 'surg-hypertensive-ich-ct', 'surg-subarachnoid-hemorrhage-ct'],
  'er-acute-abdomen': ['surg-pneumoperitoneum-cxr', 'surg-obstructed-colon-xray', 'surg-sigmoid-volvulus-coffee-bean-xray'],
  'er-status-epilepticus': ['med-epilepsy-seizure-eeg-patterns'],
  'er-hyperkalemia': ['med-hyperkalemia-progressive-ekg'],
  'er-cardiac-arrest': ['med-vt-vf-ekg', 'med-ventricular-ectopy-pvc-idioventricular-torsades-ekg'],
  'er-tachyarrhythmia': ['med-svt-narrow-qrs-ekg', 'med-afib-aflutter-ekg', 'med-wpw-preexcitation-ekg', 'med-vt-vf-ekg'],
  'er-bradycardia': ['med-complete-heart-block-ekg', 'med-sinus-node-dysfunction-bradycardia-arrest-ekg'],
  'er-toxicology': ['ped-acute-liver-failure-kings-college-transplant-criteria'],
  'er-major-trauma': ['surg-hemothorax-massive-cxr-fast', 'surg-traumatic-pneumothorax-cxr', 'surg-blunt-thoracic-aortic-injury-cxr-cta-tevar'],
  'er-scape': ['ped-pulmonary-edema-cardiomegaly-ct-ratio-cxr'],
  'er-acute-pe': ['med-pulmonary-embolism-ctpa-ekg-cxr', 'med-pulmonary-hypertension-echo-signs'],
  'er-pneumothorax': ['surg-traumatic-pneumothorax-cxr', 'ped-pneumothorax-lung-us-m-mode'],
  'er-thyroid-storm': ['med-thyroid-scintigraphy-us-myxedema-pericardial-cxr'],
  'er-tbi': ['surg-edh-ct-brain', 'surg-sdh-ct-brain', 'surg-skull-base-fracture-cerebral-contusion-ct', 'surg-diffuse-axonal-injury-dai-mri'],
  'er-aortic-dissection': ['med-acute-aortic-syndrome-dissection-stanford-debakey', 'med-aortic-dissection-calcium-cxr', 'med-aortic-imh-cta'],
  'er-cardiac-tamponade': ['ped-pericardial-effusion-tamponade-cxr-ekg-echo', 'ped-cardiac-tamponade-pulsus-paradoxus-hemodynamics', 'med-pericardial-effusion-cxr'],
  'er-spinal-cord-injury': ['ortho-spinal-cord-injury-incomplete-syndromes-asia-scale', 'ortho-cervical-spine-clearance-nexus-canadian-lines-xray', 'ortho-thoracolumbar-denis-3column-chance-kyphosis-cutoffs', 'ortho-upper-cervical-spine-c1-c2-fx-xray-ct', 'ortho-subaxial-cervical-spine-trauma-xray-ct', 'ortho-thoracolumbar-burst-fx-ct'],
  'er-open-fracture': ['ortho-subtrochanteric-femoral-shaft-fracture-xray', 'ortho-forearm-both-bone-fracture-xray'],
  'er-septic-arthritis': ['ortho-septic-arthritis-hip-xray-us'],
  'er-acute-appendicitis': ['surg-acute-appendicitis-ct'],
  'er-pelvic-trauma': ['ortho-pelvic-ring-trauma-young-burgess-ct-angio', 'ortho-acetabular-fracture-ap-judet-oblique-views'],
  'er-acute-limb-ischemia': ['surg-peripheral-arterial-occlusion-cta-dsa', 'surg-sfa-occlusion-angiography', 'surg-pad-arterial-duplex-waveforms-abi-rutherford'],
  'er-abdominal-trauma': ['surg-blunt-hepatic-trauma-aast-ct', 'surg-blunt-hollow-viscus-pancreatic-trauma-ct', 'surg-traumatic-diaphragmatic-rupture-cxr-ct'],
  'er-syncope': ['med-brugada-syndrome-ekg', 'med-complete-heart-block-ekg', 'med-hcm-echo-doppler-patterns', 'med-aortic-stenosis-echo-cxr-acc-aha'],
  'er-copd-exacerbation': ['med-copd-emphysema-cxr-ct'],
  'er-asthma-exacerbation': ['ped-asthma-pneumomediastinum-cxr'],
  'er-pediatric-trauma': ['ortho-pediatric-growth-plate-salter-harris-fractures', 'ortho-pediatric-supracondylar-humerus-gartland-xray', 'ortho-pediatric-elbow-ossification-critoe-baumann-radiographic'],

  // === OBGYN ===
  'ob-preeclampsia': ['obgyn-preeclampsia-hellp-hepatic-hematoma-acog', 'obgyn-fetal-doppler-ua-mca-uterine'],
  'ob-pph': ['obgyn-postpartum-hemorrhage-tamponade-blynch-ligation-rtcog'],
  'ob-preterm-labor': ['obgyn-preterm-labor-cervical-length-ffn-pprom-algorithms', 'obgyn-cervical-length-preterm-tvus', 'obgyn-intrapartum-ctg-variability-decelerations-nichd'],
  'ob-pprom': ['obgyn-preterm-labor-cervical-length-ffn-pprom-algorithms', 'obgyn-amniotic-fluid-afi-dvp-us'],
  'ob-ectopic': ['obgyn-ectopic-ring-of-fire-us', 'obgyn-nontubal-ectopic-cervical-interstitial-heterotopic-us', 'obgyn-cs-scar-pregnancy-us'],
  'ob-aph': ['obgyn-placenta-previa-us', 'obgyn-placental-abruption-couvelaire-uterus-us', 'obgyn-placenta-accreta-spectrum-us', 'obgyn-vasa-previa-doppler-us'],
  'ob-pid': ['obgyn-pid-toa-fitz-hugh-curtis-us-laparoscopy'],
  'ob-chorioamnionitis': ['neonate-triple-i-chorioamnionitis-eos-management-algorithm'],
  'ob-induction-of-labor': ['obgyn-intrapartum-ctg-variability-decelerations-nichd', 'obgyn-nst-ctg-sinusoidal-tracing'],
  'ob-acute-aub': ['obgyn-aub-endometrial-polyp-hyperplasia-sis-hysteroscopy', 'obgyn-uterine-fibroid-figo-uae', 'obgyn-adenomyosis-mri-tvus', 'obgyn-endometrial-cancer-tvus-surgical-staging-adjuvant'],
  'ob-ovarian-torsion': ['obgyn-iota-simple-rules-ovarian-mass-us', 'obgyn-hemorrhagic-corpus-luteum-cyst-us', 'obgyn-mature-cystic-teratoma-dermoid-functional-cysts'],
  'ob-abortion-management': ['obgyn-early-pregnancy-loss-abortion-tvus-cutoffs'],
  'ob-gtd-molar': ['obgyn-molar-snowstorm-us', 'obgyn-theca-lutein-cysts-us', 'obgyn-gtn-choriocarcinoma-cns-metastasis-figo'],
  'ob-labor-dystocia-shoulder': ['obgyn-labor-dystocia-friedman-acog-arrest-cutoffs', 'obgyn-shoulder-dystocia-pelvimetry-occiput-transverse-maneuvers', 'obgyn-intrapartum-ultrasound-aop-hpd-pelvimetry', 'obgyn-malpresentation-face-brow-occiput-posterior', 'obgyn-uterine-rupture-ctg-anatomy'],

  // === ORTHO ===
  'ortho-ankle-fracture': ['ortho-ankle-fracture-3view-xray', 'ortho-ankle-trauma-ottawa-rules-radiographic-measurements', 'ortho-ankle-sprain-mimic-fractures-xray', 'ortho-tibial-pilon-fracture-xray-ct'],
  'ortho-wrist-scaphoid-fx': ['ortho-distal-radius-fx-pre-post-xray', 'ortho-scaphoid-fracture-xray', 'ortho-metacarpal-boxers-fracture-angulation-cutoffs', 'ortho-bennett-fracture-xray'],
  'ortho-shoulder-dislocation': ['ortho-shoulder-dislocation-xray', 'ortho-posterior-shoulder-dislocation-lightbulb-xray', 'ortho-proximal-humerus-fracture-neer-4part-xray', 'ortho-clavicle-fracture-serendipity-xray', 'ortho-ac-joint-dislocation-rockwood-xray'],
  'ortho-elbow-supracondylar-fx': ['ortho-pediatric-supracondylar-humerus-gartland-xray', 'ortho-pediatric-elbow-ossification-critoe-baumann-radiographic', 'ortho-elbow-dislocation-terrible-triad-xray', 'ortho-radial-head-fracture-mason-essex-lopresti-xray', 'ortho-olecranon-fracture-mayo-xray'],
  'ortho-compartment-syndrome': ['ortho-knee-lipohemarthrosis-tibial-plateau-xray', 'ortho-knee-dislocation-subluxation-xray'],
  'ortho-hip-fracture': ['ortho-femoral-neck-fracture-garden-pauwels-xray', 'ortho-intertrochanteric-hip-fx-xray', 'ortho-posterior-hip-dislocation-thompson-epstein-xray-ct', 'ortho-avn-femoral-head-xray'],
  'ortho-spine-trauma-cauda-equina': ['ortho-thoracolumbar-denis-3column-chance-kyphosis-cutoffs', 'ortho-spinal-cord-injury-incomplete-syndromes-asia-scale', 'ortho-cervical-spine-clearance-nexus-canadian-lines-xray', 'ortho-thoracolumbar-burst-fx-ct', 'ortho-spondylolisthesis-scottie-dog', 'ortho-lumbar-disc-herniation-hnp-mri', 'ortho-spinal-metastasis-escc-noms-mri-xray'],
  'ortho-pediatric-hip-scfe-ddh': ['ortho-septic-arthritis-hip-xray-us', 'ortho-avn-femoral-head-xray'],
  'ortho-humeral-forearm-fracture': ['ortho-humeral-shaft-fracture-xray', 'ortho-forearm-both-bone-fracture-xray', 'ortho-distal-humerus-fracture-xray'],
  'ortho-septic-arthritis-osteomyelitis': ['ortho-septic-arthritis-hip-xray-us', 'ortho-osteomyelitis-brodie-abscess-xray-mri'],

  // === EYE / ENT ===
  'eye-aacg': ['med-glaucoma-optic-disc-cupping-oct-gonioscopy'],
  'eye-crao': ['med-crao-cherry-red-spot-fundus', 'med-ischemic-optic-neuropathy-aaion-naion-fundus'],
  'ent-ssnhl': ['surg-pure-tone-audiometry-chl-snhl-mixed', 'surg-tympanometry-abr-types-a-b-c'],
  'ent-pta-uao': ['surg-upper-airway-stenosis-ct-vocal-cord-paralysis', 'ped-acute-epiglottitis-thumbprint-lateral-neck-xray'],
  'ent-deep-neck-infection': ['surg-deep-neck-fascial-spaces-retropharyngeal-abscess-ct', 'surg-descending-necrotizing-mediastinitis-cervical-necrotizing-fasciitis-ct', 'surg-lemierre-syndrome-ijv-thrombosis-ct'],
  'ent-aom-mastoiditis': ['ped-acute-otitis-media-otoscopy-stages'],

  // === WARD (MED & SURG) ===
  'cap': ['med-lobar-pneumonia-air-bronchogram-cxr', 'med-lung-abscess-cxr', 'med-pleural-effusion-lights-criteria-algorithm'],
  'adhf': ['ped-pulmonary-edema-cardiomegaly-ct-ratio-cxr', 'med-mitral-stenosis-cxr', 'med-aortic-stenosis-echo-cxr-acc-aha'],
  'ward-copd': ['med-copd-emphysema-cxr-ct'],
  'dka': ['ped-dka-ispad-thai-2566-severity-fluid-insulin-cerebral-edema'],
  'aki-kdigo': ['ped-aki-urine-casts-microscopy-fena-prerenal-atn-ain', 'ped-aki-prifle-kdigo-staging-fluid-hyperkalemia-rrt-aeiou'],
  'ugib': ['med-peptic-ulcer-forrest-classification-endoscopy', 'surg-gastric-cancer-ulcer-ugi-dieulafoy-endoscopy', 'ped-esophageal-varices-portal-hypertension-endoscopy'],
  'acute-pancreatitis': ['surg-acute-pancreatitis-atlanta-ct', 'surg-pancreatic-pseudocyst-ct-endoscopic-drainage'],
  'acute-biliary-tg18': ['surg-acute-cholecystitis-us', 'surg-choledocholithiasis-mrcp-ercp'],
  'acute-cns-infection': ['med-tuberculous-meningitis-basal-enhancement-ct', 'ped-hsv-encephalitis-mri', 'ped-brain-abscess-ct-mri'],
  'acute-sbo': ['surg-obstructed-colon-xray', 'surg-sigmoid-volvulus-coffee-bean-xray'],
  'acute-diverticulitis': ['surg-colonic-diverticulosis-diverticulitis-hinchey'],
  'kub-trauma': ['surg-bladder-rupture-cystogram-ct', 'surg-urethral-injury-rug', 'surg-ureteral-injury-ct-ivp'],
  'tia-minor-stroke': ['med-stroke-aspects-score-mtici-vascular-territories-ct', 'med-stroke-arterial-vs-venous-territories-toast-rtpa-cutoffs', 'med-acute-ischemic-stroke-dwi-ht', 'med-stroke-mca-territory-aphasia-localization'],
  'atrial-fibrillation-ward': ['med-afib-aflutter-ekg'],
  'hypokalemia-ward': ['med-hypokalemia-dyskalemia-ekg-management'],
  'pleural-effusion-ward': ['med-pleural-effusion-lights-criteria-algorithm', 'med-malignant-pleural-effusion-lung-ca-cxr-ct-bone'],
  'spontaneous-ich': ['surg-hypertensive-ich-ct', 'surg-subarachnoid-hemorrhage-ct'],
  'lower-gi-bleeding': ['surg-colorectal-cancer-staging-colonoscopy-mri-ct', 'surg-colonic-diverticulosis-diverticulitis-hinchey'],
  'urolithiasis-obstructive-uropathy': ['surg-urolithiasis-kub-ncct-ivp-decompression', 'surg-urolithiasis-kub-ct-us'],
  'testicular-torsion-acute-scrotum': ['ped-urachal-anomalies-inguinal-hernia-testicular-torsion-us-xray', 'surg-testicular-rupture-scrotal-us'],
  'vte-dvt-anticoagulation-ward': ['med-pulmonary-embolism-ctpa-ekg-cxr', 'surg-chronic-venous-disease-ceap-duplex-reflux'],
  'calcium-emergencies-ward': ['med-hyperparathyroidism-brown-tumor-salt-pepper-rugger-jersey', 'surg-primary-hyperparathyroidism-sestamibi-us-spect-ct'],
  'hiv-opportunistic-infections-ward': ['med-pcp-pneumonia-cxr', 'med-cerebral-toxoplasmosis-mri', 'med-cmv-retinitis-pizza-pie-fundus', 'med-immunocompromised-hrct-patterns-pneumonia-icm'],
  'acute-limb-ischemia': ['surg-peripheral-arterial-occlusion-cta-dsa', 'surg-aortoiliac-occlusion-angiography', 'surg-pad-arterial-duplex-waveforms-abi-rutherford'],
};

export function getDiagnosticImagesForProtocol(protocolId) {
  if (!protocolId) return [];
  const baseId = protocolId.split('__')[0];
  const ids = PROTOCOL_RADIOLOGY_MAP[baseId] || [];
  return ids.map((id) => RAD_BY_ID[id]).filter(Boolean);
}
