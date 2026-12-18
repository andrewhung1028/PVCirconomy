// Only the resulting English paragraphs and stable IDs enter the signed snapshot.
export const ndaTopics = [
  {
    id: "sales", label: "標準銷售", english: "Standard Sales",
    recital: "The proposed sale and purchase of PV Circulator equipment on standard commercial terms.",
    text: "Standard sales discussions may include itemized quotations, equipment configurations, discounts, payment milestones, delivery schedules and proposed acceptance criteria.",
  },
  {
    id: "tbp", label: "先試後買", english: "TBP",
    recital: "A Test Before Purchase (TBP) trial of PV Circulator equipment and the conditions for a subsequent purchase.",
    text: "Test Before Purchase (TBP) discussions may include trial protocols, panel counts, usage fees, performance logs, evaluation results and proposed purchase or return conditions.",
  },
  {
    id: "agency", label: "代理與經銷", english: "Agency",
    recital: "Potential agency and distribution arrangements for PV Circulator equipment in the markets under consideration.",
    text: "Agency and distribution discussions may include prospective customer identities, sales pipelines, dealer prices, commission structures and proposed channel responsibilities.",
  },
  {
    id: "exclusive", label: "獨家經銷", english: "Exclusive Distribution",
    recital: "Potential exclusive distribution rights for PV Circulator equipment in specified territories.",
    text: "Exclusive distribution discussions may include proposed territories, reserved accounts, sales targets, minimum volumes and conditions for renewal or loss of exclusivity.",
  },
  {
    id: "visit", label: "現場參訪", english: "Site Visit",
    recital: "Site visits to reference facilities to observe PV Circulator equipment and recycling processes.",
    text: "Site visits may reveal facility layouts, equipment settings, production records, observations during demonstrations and information contained in authorized photographs, recordings and visit notes.",
  },
  {
    id: "technical", label: "設備操作與維護", english: "Technical Documents",
    recital: "The installation, commissioning, operation and maintenance of PV Circulator equipment.",
    text: "Technical exchanges may include installation drawings, operating manuals, commissioning checklists, maintenance schedules and troubleshooting procedures.",
  },
  {
    id: "business", label: "營運試算", english: "Business Case",
    recital: "The business case for a PV module recycling facility, including its economic feasibility.",
    text: "Business case analyses may include model formulas, input assumptions, processing costs, recovery yields, revenue projections and sensitivity analyses.",
  },
  {
    id: "offtake", label: "回收物料收購", english: "Offtake",
    recital: "Potential offtake arrangements for materials recovered from PV modules.",
    text: "Offtake discussions may include material specifications, assay reports, buyer identities, pricing formulas, volume forecasts and proposed collection and settlement terms.",
  },
  {
    id: "manufacturing", label: "設備製造", english: "Manufacturing",
    recital: "The manufacture, assembly and quality control of PV Circulator equipment and components.",
    text: "Equipment manufacturing information may include engineering drawings, bills of materials, component tolerances, tooling specifications, assembly procedures and quality inspection records.",
  },
  {
    id: "repair", label: "設備維修", english: "Repair",
    recital: "The diagnosis and repair of faults in PV Circulator equipment.",
    text: "Equipment repair information may include fault logs, diagnostic procedures, service reports, replacement part specifications and post-repair test results.",
  },
] as const;

export type NdaTopic = (typeof ndaTopics)[number]["id"];

export const defaultNdaTopics: readonly NdaTopic[] = ["sales", "visit", "technical", "business"];

function topicLines(ids: readonly NdaTopic[], field: "recital" | "text") {
  return ndaTopics
    .filter((item) => ids.includes(item.id))
    .map((item, i) => "(" + String.fromCharCode(97 + i) + ") " + item[field]);
}

export function topicRecitals(ids: readonly NdaTopic[]) {
  return [
    'The Parties wish to exchange information to evaluate a potential collaboration on the recycling of end-of-life photovoltaic (PV) modules in connection with the project identified above (the "Project").' +
      (ids.length ? " The Parties intend to evaluate the following activities." : ""),
    ...topicLines(ids, "recital"),
    "Each Party may disclose confidential and proprietary information during these discussions. The Parties agree to the following conditions for the use and protection of that information.",
  ];
}

export function topicParagraphs(ids: readonly NdaTopic[]) {
  if (!ids.length) return [];
  return [
    "4.3 The following examples illustrate the Confidential Information relevant to this Project, subject to Article 3. They do not limit Article 4.1, grant rights, authorize access, recording or testing, or commit either Party to a transaction.",
    ...topicLines(ids, "text"),
  ];
}
