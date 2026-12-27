import { Siren, HeartPulse, Eye, Baby, Milk, HeartHandshake, Stethoscope, Scissors, Bone } from 'lucide-react';
import wardOrdersData from '../data/standingOrders.json';
import erOrdersData from '../data/erStandingOrders.json';
import pedOrdersData from '../data/pedStandingOrders.json';
import obgynOrdersData from '../data/obgynStandingOrders.json';
import specialtyOrdersData from '../data/specialtyStandingOrders.json';
import orthoOrdersData from '../data/orthoStandingOrders.json';
import { ACLS_PROTOCOL_IDS } from '../components/AclsAlgorithmPanel';
import { NEONATE_PROTOCOL_IDS } from './neonateCalc';

const SURG_WARD_IDS = new Set(['acute-biliary-tg18', 'acute-pancreatitis', 'acute-sbo']);
const isNeonateOrder = (p) => p.setting === 'NEONATE' || NEONATE_PROTOCOL_IDS.includes(p.id);
const isSurgOrder = (p) => p.setting === 'SURG' || SURG_WARD_IDS.has(p.id);

const pedGeneralOrders = pedOrdersData.filter((p) => !isNeonateOrder(p)).map((p) => ({ ...p, setting: 'PED' }));
const neonateOrders = pedOrdersData.filter((p) => isNeonateOrder(p)).map((p) => ({ ...p, setting: 'NEONATE' }));
const medOrders = wardOrdersData.filter((p) => !isSurgOrder(p)).map((p) => ({ ...p, setting: 'MED' }));
const surgOrders = wardOrdersData.filter((p) => isSurgOrder(p)).map((p) => ({ ...p, setting: 'SURG' }));
const orthoOrders = orthoOrdersData.map((p) => ({ ...p, setting: 'ORTHO' }));

export const ALL_PROTOCOLS = [
  ...erOrdersData.map((p) => ({ ...p, setting: 'ER' })),
  ...specialtyOrdersData.map((p) => ({ ...p, setting: 'EYE_ENT' })),
  ...pedGeneralOrders,
  ...neonateOrders,
  ...obgynOrdersData.map((p) => ({ ...p, setting: 'OBGYN' })),
  ...medOrders,
  ...surgOrders,
  ...orthoOrders,
];

export const DEFAULT_PROTOCOL_ID = erOrdersData[0].id;

export const SETTING_TABS = [
  { id: 'ER', label: `ER (${erOrdersData.length})`, icon: Siren, activeCls: 'bg-rose-600 text-white' },
  { id: 'ACLS', label: `ACLS/NRP 2025 (${ACLS_PROTOCOL_IDS.length})`, icon: HeartPulse, activeCls: 'bg-red-600 text-white' },
  { id: 'EYE_ENT', label: `Eye/ENT (${specialtyOrdersData.length})`, icon: Eye, activeCls: 'bg-violet-600 text-white' },
  { id: 'PED', label: `กุมาร (${pedGeneralOrders.length})`, icon: Baby, activeCls: 'bg-sky-600 text-white' },
  { id: 'NEONATE', label: `Neonate (${neonateOrders.length})`, icon: Milk, activeCls: 'bg-cyan-600 text-white' },
  { id: 'OBGYN', label: `สูติฯ (${obgynOrdersData.length})`, icon: HeartHandshake, activeCls: 'bg-fuchsia-600 text-white' },
  { id: 'MED', label: `อายุรกรรม (${medOrders.length})`, icon: Stethoscope, activeCls: 'bg-teal-600 text-white' },
  { id: 'SURG', label: `ศัลยกรรม (${surgOrders.length})`, icon: Scissors, activeCls: 'bg-amber-600 text-white' },
  { id: 'ORTHO', label: `ออโธฯ (${orthoOrders.length})`, icon: Bone, activeCls: 'bg-indigo-600 text-white' },
  { id: 'ALL', label: `ทั้งหมด (${ALL_PROTOCOLS.length})`, icon: null, activeCls: 'bg-slate-800 text-white' },
];

export const PILL_ACTIVE_CLS = {
  ER: 'bg-rose-600 text-white border-rose-600',
  EYE_ENT: 'bg-violet-600 text-white border-violet-600',
  PED: 'bg-sky-600 text-white border-sky-600',
  NEONATE: 'bg-cyan-600 text-white border-cyan-600',
  OBGYN: 'bg-fuchsia-600 text-white border-fuchsia-600',
  MED: 'bg-teal-600 text-white border-teal-600',
  SURG: 'bg-amber-600 text-white border-amber-600',
  ORTHO: 'bg-indigo-600 text-white border-indigo-600',
};
