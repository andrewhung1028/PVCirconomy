import type { Agreement } from "./mutual-nda";

// Only the resulting English paragraphs and stable IDs enter the signed snapshot.
export const ndaTopics = [
  {
    id: "sales", label: "標準銷售", english: "Standard Sales",
    text: "Standard sales discussions may include itemized quotations, equipment configurations, discounts, payment milestones, delivery schedules and proposed acceptance criteria.",
  },
  {
    id: "tbp", label: "先試後買", english: "TBP",
    text: "Test Before Purchase (TBP) discussions may include trial protocols, panel counts, usage fees, performance logs, evaluation results and proposed purchase or return conditions.",
  },
  {
    id: "agency", label: "代理與經銷", english: "Agency",
    text: "Agency and distribution discussions may include prospective customer identities, sales pipelines, dealer prices, commission structures and proposed channel responsibilities.",
  },
  {
    id: "exclusive", label: "獨家經銷", english: "Exclusive Distribution",
    text: "Exclusive distribution discussions may include proposed territories, reserved accounts, sales targets, minimum volumes and conditions for renewal or loss of exclusivity.",
  },
  {
    id: "visit", label: "現場參訪", english: "Site Visit",
    text: "Site visits may reveal facility layouts, equipment settings, production records, observations during demonstrations and information contained in authorized photographs, recordings and visit notes.",
  },
  {
    id: "technical", label: "設備操作與維護", english: "Technical Documents",
    text: "Technical exchanges may include installation drawings, operating manuals, commissioning checklists, maintenance schedules and troubleshooting procedures.",
  },
  {
    id: "business", label: "營運試算", english: "Business Case",
    text: "Business case analyses may include model formulas, input assumptions, processing costs, recovery yields, revenue projections and sensitivity analyses.",
  },
  {
    id: "offtake", label: "回收物料收購", english: "Offtake",
    text: "Offtake discussions may include material specifications, assay reports, buyer identities, pricing formulas, volume forecasts and proposed collection and settlement terms.",
  },
] as const;

export type NdaTopic = (typeof ndaTopics)[number]["id"];

export function topicParagraphs(ids: readonly NdaTopic[]) {
  const selected = ndaTopics.filter((item) => ids.includes(item.id));
  if (!selected.length) return [];
  return [
    "4.3 The following examples illustrate the Confidential Information relevant to this Project, subject to Article 3. They do not limit Article 4.1, grant agency or exclusive rights, authorize access, recording or testing, or commit either Party to a transaction.",
    ...selected.map((item, i) => "(" + String.fromCharCode(97 + i) + ") " + item.text),
  ];
}

export function topicClauses(base: Agreement["clauses"], ids: readonly NdaTopic[]): Agreement["clauses"] {
  if (!ids.length) return base;
  return base.map(([title, body]) => [
    title,
    title.startsWith("ARTICLE 4 -") ? [...body, ...topicParagraphs(ids)] : body,
  ]);
}
