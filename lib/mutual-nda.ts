import type { NdaTopic } from "./nda-topics";
export const ndaVersion = "PVC-MNDA-2026.3";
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
  noticeB: string;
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
export function parties(a: Agreement) {
  return [
    ["Party A · Legal name", a.company],
    ["Party A · Office and notices", [a.address, a.contact, a.title, a.email].filter(Boolean).join(" · ")],
    ["Party B · Legal name", a.seller],
    ["Party B · Notices", a.noticeB],
    ...(a.mouDate
      ? [
          ["Proposed installation", [a.site, a.market].filter(Boolean).join(" · ")],
          ...(a.purchase ? [["Purchase model", a.purchase]] : []),
          ["Referenced MOU", a.reference + " · " + ndaDate(a.mouDate)],
        ]
      : [
          ["NDA reference", a.reference],
          ...(a.project ? [["Project", a.project]] : []),
        ]),
  ];
}
