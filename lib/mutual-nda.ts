import type { NdaTopic } from "./nda-topics";
export const ndaVersion = "PVC-MNDA-2026.4";
export const signatureConsent =
  "I have read, understood and agreed to all terms of this Mutual Non-Disclosure Agreement. I am authorized to bind Party A and intend my typed name to be my electronic signature.";
export const sellerConsent =
  "I have read, understood and agreed to all terms of this Mutual Non-Disclosure Agreement. I am duly authorized to bind PV Circonomy Company (Party B) and intend my typed name to be my electronic signature.";
export type Agreement = {
  topics?: NdaTopic[];
  version: string;
  reference: string;
  mouDate: string | null;
  project?: string;
  seller: string;
  // Earlier invitations store one preformatted line. Keep their original layout.
  noticeB: string | { address: string; contact: string; email: string };
  company: string;
  address: string;
  contact: string;
  title: string;
  email: string;
  market: string;
  site: string;
  purchase: string;
  clauses: readonly (readonly [string, readonly string[]])[];
  consent: string;
  sellerConsent: string;
};
export type Signature = {
  name: string;
  title: string;
  place: string;
  email: string;
  signed: string;
  verified: string;
  method: string;
  digest: string;
};
export type SignedRecord = {
  id: string;
  agreement: Agreement;
  digest: string;
  customer: Signature;
  seller: Signature;
  expires: string;
  protectedUntil: string;
};
export function ndaDate(iso: string) {
  return new Date(iso).toISOString().slice(0, 19).replace("T", " ") + " UTC";
}
export function agreementDetails(a: Agreement) {
  const blocks: { label: string; company: string; address: string; contact: string; email: string }[] = [];
  const rows: [string, string][] = [];
  if (typeof a.noticeB === "string") {
    rows.push(
      ["Party A · Legal name", a.company],
      ["Party A · Office and notices", [a.address, a.contact, a.title, a.email].filter(Boolean).join(" · ")],
      ["Party B · Legal name", a.seller],
      ["Party B · Notices", a.noticeB],
    );
  } else {
    blocks.push(
      { label: "Party A /", company: a.company, address: a.address, contact: a.contact, email: a.email },
      { label: "Party B /", company: a.seller, ...a.noticeB },
    );
  }
  if (a.mouDate) {
    rows.push(["Proposed installation", [a.site, a.market].filter(Boolean).join(" · ")]);
    if (a.purchase) rows.push(["Purchase model", a.purchase]);
    rows.push(["Referenced MOU", a.reference + " · " + ndaDate(a.mouDate)]);
  } else {
    rows.push(["NDA reference", a.reference]);
    if (a.project) rows.push(["Project", a.project]);
  }
  return { blocks, rows };
}

export function ndaMailto(email: string) {
  return "mailto:" + encodeURIComponent(email).replace("%40", "@");
}
