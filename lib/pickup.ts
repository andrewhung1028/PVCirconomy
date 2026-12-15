import type { BatchPricingPolicy } from './pricing-rules';
export type TransportLimits={residentialMaxPanels:number;residentialSurchargePct:number;trailerMinimumPanels:number|null;truckMaxWeightLb:number|null;trailerMaxWeightLb:number|null;truckInteriorLengthIn:number;truckInteriorWidthIn:number;trailerInteriorLengthIn:number;trailerInteriorWidthIn:number;maxPanelsPerPallet:number;panelThicknessMm:number;palletTareLb:number};
export const defaultTransportLimits:TransportLimits={residentialMaxPanels:29,residentialSurchargePct:50,trailerMinimumPanels:null,truckMaxWeightLb:null,trailerMaxWeightLb:null,truckInteriorLengthIn:312,truckInteriorWidthIn:96,trailerInteriorLengthIn:630,trailerInteriorWidthIn:99,maxPanelsPerPallet:30,panelThicknessMm:35,palletTareLb:68};
export type PickupFees={handlingMinimum:number|null;laborPerPersonHour:number|null;packingPerPallet:number|null;liftgate:number|null;residential:number|null;limitedAccess:number|null;appointment:number|null};
export const defaultPickupFees:PickupFees={handlingMinimum:null,laborPerPersonHour:null,packingPerPallet:null,liftgate:null,residential:null,limitedAccess:null,appointment:null};

// Read only current fee fields, even when the stored settings predate a rate change.
export function normalizePickupFees(stored?: Partial<PickupFees>): PickupFees {
  const fees = { ...defaultPickupFees };
  for (const key of Object.keys(fees) as (keyof PickupFees)[]) {
    fees[key] = stored?.[key] ?? null;
  }
  return fees;
}

// Unsubmitted quotes with a separate materials charge need fresh pricing.
export function hasRetiredPackingFee(breakdown?: { services?: { key: string }[] }) {
  return breakdown?.services?.some(item => item.key === "materials") ?? false;
}

export type PickupDetails = {
  removed: boolean;
  properlyPacked: boolean;
  // Older orders recorded the packing steps separately.
  palletized?: boolean;
  wrapped?: boolean;
  strapped?: boolean;
  packingHelp: boolean;
  carryingHelp: boolean;
  forklift: boolean;
  dock: boolean;
  liftgate: boolean;
  residential: boolean;
  customerLoads: boolean | null;
  limitedAccess: boolean;
  appointment: boolean;
  palletCount: number | null;
  lengthIn?: number | null;
  widthIn?: number | null;
  heightIn?: number | null;
  grossWeightLb?: number | null;
  workers: number | null;
  laborHours: number | null;
  notes: string;
};

export const defaultPickupDetails: PickupDetails = {
  removed: false, properlyPacked: true, packingHelp: false, carryingHelp: false,
  forklift: false, dock: false, liftgate: false, residential: false,
  customerLoads: null, limitedAccess: false, appointment: false, palletCount: null, lengthIn: null,
  widthIn: null, heightIn: null, grossWeightLb: null, workers: null,
  laborHours: null, notes: "",
};

export function needsLiftgate(d: PickupDetails) {
  return !d.dock && !d.forklift;
}

export function pickupWork(d: PickupDetails) {
  const tasks: ("packing" | "carrying" | "loading")[] = [];
  if (!d.removed) return tasks;
  if (!d.properlyPacked) tasks.push("packing");
  if (d.carryingHelp || d.residential) tasks.push("carrying");
  // Allow for assisted loading at an unequipped site until the customer confirms who loads.
  if (d.customerLoads === false || (d.customerLoads === null && needsLiftgate(d))) tasks.push("loading");
  return tasks;
}

// All time allowances are person-minutes for the entire crew. Crew size only
// affects how that work is divided among the workers.
export const handlingAssumptions = {
  workers: 2,
  packingPersonMinutesPerPanel: 1,
  carryingPersonMinutesPerPallet: 20,
  loadingPersonMinutesPerPallet: 10,
  liftgatePersonMinutesPerPallet: 20,
};

export function pickupHoursPerWorker(personMinutes: number, workers: number) {
  return Math.ceil(personMinutes * 100 / (workers * 60)) / 100;
}

export function suggestPickupLabor(d: PickupDetails, quantity: number, estimatedPallets: number) {
  const work = pickupWork(d);
  if (!work.length) return null;
  const a = handlingAssumptions;
  const pallets = d.palletCount ?? estimatedPallets;
  const loadingPersonMinutesPerPallet = d.liftgate || needsLiftgate(d)
    ? a.liftgatePersonMinutesPerPallet : a.loadingPersonMinutesPerPallet;
  const taskPersonMinutes = {
    packing: quantity * a.packingPersonMinutesPerPanel,
    carrying: pallets * a.carryingPersonMinutesPerPallet,
    loading: pallets * loadingPersonMinutesPerPallet,
  };
  const personMinutes = work.reduce((sum, task) => sum + taskPersonMinutes[task], 0);
  return {
    work, loadingPersonMinutesPerPallet, pallets, workers: a.workers, personMinutes,
    laborHours: pickupHoursPerWorker(personMinutes, a.workers),
  };
}

// Keep manual choices separate so removing a requirement restores the customer's selection.
export function applyPickupRules(details: PickupDetails): PickupDetails {
  if (!details.removed) return defaultPickupDetails;
  const separateSteps = details.palletized !== undefined || details.wrapped !== undefined || details.strapped !== undefined;
  const properlyPacked = details.properlyPacked && (!separateSteps ||
    (details.palletized === true && (details.wrapped === true || details.strapped === true)));
  const services = {
    ...details,
    properlyPacked,
    packingHelp: !properlyPacked,
    liftgate: needsLiftgate(details) || details.liftgate,
    carryingHelp: details.residential || details.carryingHelp,
  };
  if (!pickupWork(services).length) {
    services.workers = null;
    services.laborHours = null;
  }
  return services;
}

export function normalizeTransportLimits(v:unknown):TransportLimits{const r=v&&typeof v==='object'?v as Record<string,unknown>:{};const number=(key:keyof TransportLimits,fallback:number|null)=>typeof r[key]==='number'&&Number.isFinite(r[key])?Number(r[key]):fallback;return {residentialMaxPanels:number('residentialMaxPanels',defaultTransportLimits.residentialMaxPanels)!,residentialSurchargePct:number('residentialSurchargePct',defaultTransportLimits.residentialSurchargePct)!,trailerMinimumPanels:number('trailerMinimumPanels',null),truckMaxWeightLb:number('truckMaxWeightLb',null),trailerMaxWeightLb:number('trailerMaxWeightLb',null),truckInteriorLengthIn:number('truckInteriorLengthIn',defaultTransportLimits.truckInteriorLengthIn)!,truckInteriorWidthIn:number('truckInteriorWidthIn',defaultTransportLimits.truckInteriorWidthIn)!,trailerInteriorLengthIn:number('trailerInteriorLengthIn',defaultTransportLimits.trailerInteriorLengthIn)!,trailerInteriorWidthIn:number('trailerInteriorWidthIn',defaultTransportLimits.trailerInteriorWidthIn)!,maxPanelsPerPallet:number('maxPanelsPerPallet',defaultTransportLimits.maxPanelsPerPallet)!,panelThicknessMm:number('panelThicknessMm',defaultTransportLimits.panelThicknessMm)!,palletTareLb:number('palletTareLb',defaultTransportLimits.palletTareLb)!}}
export function validLimits(v:unknown):v is TransportLimits{if(!v||typeof v!=='object')return false;const r=v as Record<string,unknown>;return Object.keys(defaultTransportLimits).every(k=>{const n=r[k];if(k==='residentialMaxPanels')return typeof n==='number'&&Number.isInteger(n)&&n>=1;if(k==='residentialSurchargePct')return typeof n==='number'&&Number.isFinite(n)&&n>=0;if(k==='trailerMinimumPanels'||k==='truckMaxWeightLb'||k==='trailerMaxWeightLb')return n===null||typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=1000000&&(!k.endsWith('Panels')||Number.isInteger(n));return typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=1000000&&(k!=='maxPanelsPerPallet'||Number.isInteger(n))})}
export function validPickupFees(v:unknown):v is PickupFees{if(!v||typeof v!=='object')return false;const r=v as Record<string,unknown>;return Object.keys(defaultPickupFees).every(k=>r[k]===null||typeof r[k]==='number'&&Number.isFinite(r[k])&&Number(r[k])>=0&&Number(r[k])<=100000)}
export function validPickup(v: unknown): v is PickupDetails {
  return validPickupFields(v, false);
}

// A draft may also lack a pallet count or loading decision. Bookings still require both.
export function validPickupFields(v: unknown, draft: boolean): v is PickupDetails {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const r = v as Record<string, unknown>;
  if (r.removed !== true || (typeof r.customerLoads !== "boolean" && !(draft && r.customerLoads === null))) return false;
  for (const key of ["palletized", "wrapped", "strapped"]) {
    if (key in r && typeof r[key] !== "boolean") return false;
  }
  const validFields = Object.entries(defaultPickupDetails).every(([key, initial]) => {
    const value = r[key];
    if (key === "customerLoads") return true;
    if (typeof initial === "boolean") return typeof value === "boolean";
    if (key === "notes") return typeof value === "string" && value.length <= 1000 && !value.includes("\0");
    if (value == null && ["grossWeightLb", "lengthIn", "widthIn", "heightIn"].includes(key)) return true;
    if (value === null) return draft || key === "workers" || key === "laborHours";
    return typeof value === "number" && Number.isFinite(value) &&
      value >= 0.01 && value <= 1000000 && (!["workers", "palletCount"].includes(key) || Number.isInteger(value));
  });
  if (!validFields) return false;
  // Both pricing and order requests must include the services the customer saw.
  const required = applyPickupRules(v as PickupDetails);
  if (!draft && pickupWork(required).length && (required.workers === null || required.laborHours === null)) return false;
  return r.workers === required.workers && r.laborHours === required.laborHours &&
    r.properlyPacked === required.properlyPacked && r.packingHelp === required.packingHelp &&
    r.liftgate === required.liftgate && r.carryingHelp === required.carryingHelp;
}
export function trailerThreshold(limits?:TransportLimits){return limits?.trailerMinimumPanels??null}
export type CargoPallet={lengthIn:number;widthIn:number;heightIn:number;weightLb:number|null;panels:number};
export type CargoLoad={quantity:number;weightLb:number|null;pallets:CargoPallet[]|null};
type Shelf={depth:number;usedWidth:number};type VehicleBin={vehicle:'truck'|'trailer';length:number;width:number;maxWeight:number|null;weight:number;shelves:Shelf[]};
function newBin(vehicle:'truck'|'trailer',l:TransportLimits):VehicleBin{return vehicle==='truck'?{vehicle,length:l.truckInteriorLengthIn,width:l.truckInteriorWidthIn,maxWeight:l.truckMaxWeightLb,weight:0,shelves:[]}:{vehicle,length:l.trailerInteriorLengthIn,width:l.trailerInteriorWidthIn,maxWeight:l.trailerMaxWeightLb,weight:0,shelves:[]}}
function place(bin:VehicleBin,pallet:CargoPallet){if(pallet.weightLb!==null&&bin.maxWeight!==null&&bin.weight+pallet.weightLb>bin.maxWeight+0.001)return false;const orientations:[[number,number],[number,number]]=[[pallet.lengthIn,pallet.widthIn],[pallet.widthIn,pallet.lengthIn]];for(const [depth,width] of orientations){for(const shelf of bin.shelves)if(depth<=shelf.depth+0.001&&shelf.usedWidth+width<=bin.width+0.001){shelf.usedWidth+=width;bin.weight+=pallet.weightLb??0;return true}}for(const [depth,width] of orientations){const usedLength=bin.shelves.reduce((n,s)=>n+s.depth,0);if(depth<=bin.length+0.001&&width<=bin.width+0.001&&usedLength+depth<=bin.length+0.001){bin.shelves.push({depth,usedWidth:width});bin.weight+=pallet.weightLb??0;return true}}return false}
function fitsPallets(pallets:CargoPallet[],vehicles:('truck'|'trailer')[],l:TransportLimits){const bins=vehicles.map(v=>newBin(v,l));const ordered=[...pallets].sort((a,b)=>Math.max(b.lengthIn,b.widthIn)-Math.max(a.lengthIn,a.widthIn)||b.lengthIn*b.widthIn-a.lengthIn*a.widthIn);return ordered.every(pallet=>bins.some(bin=>place(bin,pallet)))}
export function loadingNeedsReview(cargo:CargoLoad,bookings:{vehicle:'truck'|'trailer';count:number}[],l:TransportLimits){return cargo.pallets===null||cargo.weightLb===null||bookings.some(b=>b.vehicle==='truck'?l.truckMaxWeightLb===null:l.trailerMaxWeightLb===null)}
export function requiredVehicles(cargo:CargoLoad,vehicle:'truck'|'trailer',l:TransportLimits){const maxWeight=vehicle==='truck'?l.truckMaxWeightLb:l.trailerMaxWeightLb;const byWeight=maxWeight&&cargo.weightLb?Math.ceil(cargo.weightLb/maxWeight):1;if(cargo.pallets===null)return {count:Math.max(1,byWeight),needsReview:true};for(let count=Math.max(1,byWeight);count<=100;count++)if(fitsPallets(cargo.pallets,Array(count).fill(vehicle),l))return {count,needsReview:loadingNeedsReview(cargo,[{vehicle,count}],l)};return {count:100,needsReview:true}}
export function capacityFits(cargo:CargoLoad,bookings:{vehicle:'truck'|'trailer';count:number}[],l:TransportLimits){const vehicles=bookings.flatMap(b=>Array(Math.max(0,b.count)).fill(b.vehicle) as ('truck'|'trailer')[]);if(!vehicles.length)return false;if(cargo.pallets!==null)return fitsPallets(cargo.pallets,vehicles,l);const weightCapacity=vehicles.reduce((sum,v)=>{const cap=v==='truck'?l.truckMaxWeightLb:l.trailerMaxWeightLb;return sum===null||cap===null?null:sum+cap},0 as number|null);return weightCapacity===null||cargo.weightLb===null||cargo.weightLb<=weightCapacity}
export const pickupDistanceLabel = "One-way road distance per vehicle";
export function formatPickupDistance(miles?: number | null) {
  return miles != null && Number.isFinite(miles) && miles >= 0
    ? miles.toLocaleString("en-US", { maximumFractionDigits: 3 }) + " mi"
    : "Pending review";
}

// Use the quoted services, even when the labor rate is still pending.
export function pickupEquipmentNote(services?: { key?: string; label: string }[]) {
  const handling = services?.some(service =>
    service.key === "handling" || (service.key === undefined && service.label === "Manual handling")
  );
  return handling ? "PV Circonomy will bring a pallet jack for this pickup." : null;
}

export function handlingCost(d: PickupDetails, fees: PickupFees) {
  if (fees.handlingMinimum === null || fees.laborPerPersonHour === null ||
      d.workers === null || d.laborHours === null) return null;
  const hourlyCost = d.workers * d.laborHours * fees.laborPerPersonHour;
  return { hourlyCost, amount: Math.max(fees.handlingMinimum, hourlyCost) };
}

export function pickupCharges(details: PickupDetails, fees: PickupFees) {
  const items: { key: string; label: string; amount: number | null }[] = [];
  const pending: string[] = [];
  const add = (key: string, label: string, amount: number | null) => {
    items.push({ key, label, amount });
    if (amount === null) pending.push(label);
  };
  const d = applyPickupRules(details);
  if (!d.removed) {
    return { items, knownTotal: 0, pending: ["Confirm the panels are removed and consolidated for pickup."] };
  }
  if (d.packingHelp) {
    add("packing", "Palletizing / packing", d.palletCount !== null && fees.packingPerPallet !== null
      ? d.palletCount * fees.packingPerPallet : null);
  }
  if (pickupWork(d).length) {
    add("handling", "Manual handling", handlingCost(d, fees)?.amount ?? null);
  }
  for (const [key, label] of [
    ["liftgate", "Liftgate"],
    ["residential", "Residential pickup"],
    ["limitedAccess", "Limited access"],
    ["appointment", "Appointment / notice"],
  ] as const) {
    if (d[key]) add(key, label, fees[key]);
  }
  if (d.liftgate) pending.push("Liftgate platform dimensions and load capacity require confirmation");
  return { items, knownTotal: Math.round(items.reduce((n, i) => n + (i.amount ?? 0), 0) * 100) / 100, pending };
}

export function provisionalPickup(details: PickupDetails, fees: PickupFees) {
  const service = pickupCharges(details, fees);
  return {
    baseAmount: null,
    services: service.items,
    pending: [
      "Base pickup transportation requires pricing",
      ...service.pending,
      ...(!validPickup(details) ? ["Shipment details and handling requirements need confirmation"] : []),
    ],
    knownSubtotal: service.knownTotal,
  };
}

export function residentialPolicy(limits?:TransportLimits){return {maxPanels:limits?.residentialMaxPanels??defaultTransportLimits.residentialMaxPanels,surchargePct:limits?.residentialSurchargePct??defaultTransportLimits.residentialSurchargePct}}
export function residentialCopy(limits?:TransportLimits,batchPricing?:BatchPricingPolicy){if(batchPricing)return `Minimum recycling processing charge: US$${batchPricing.minimumProcessingUsd} per delivery batch. Transport and pickup fees are separate.`;const p=residentialPolicy(limits);if(p.maxPanels===0)return "Processing is priced per panel or by weight. Transport and pickup fees are separate.";return `Residential (under ${p.maxPanels+1} panels): Truck rate +${p.surchargePct}%. Processing only; transport and pickup fees are separate.`}
