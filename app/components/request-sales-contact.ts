"use server";

import { headers } from "next/headers";
import { publicSolutionMarkets, ourSolutionLocales } from "../../lib/our-solution/market";
import { sendBusinessCaseMessage } from "../../server/delivery/communications";
import { recordInquirySubmission } from "../../server/equipment-mou/submissions";
import { allowInquiry, validInquiryEmail } from "../../server/inquiry-guard";
import { isTopic, topics } from "../solutions/inquiry/topics";

export async function requestSalesContact(data: FormData) {
  const email = String(data.get("replyEmail") ?? "").trim();
  const topic = data.get("topic");
  const subject = topic === "equipment" ? "PV Circulator" : isTopic(topic) ? topics[topic].title : null;
  const market = publicSolutionMarkets.find(item => item === data.get("market"));
  const locale = ourSolutionLocales.find(item => item === data.get("locale"));
  if (!subject || !locale || data.get("website") || data.get("consent") !== "on" || !validInquiryEmail(email))
    return "invalid";

  const fields: [string, string][] = [
    ["requestType", "Sales contact by email"], ["email", email], ["topic", subject], ["locale", locale],
  ];
  if (market) fields.push(["pageMarket", market]);

  let id: string;
  try {
    if (!await allowInquiry(await headers(), email)) return "limited";
    id = await recordInquirySubmission(fields, true);
  } catch {
    return "failed";
  }

  // Workspace is the durable inbox. A failed notification must not prompt a duplicate submission.
  try {
    await sendBusinessCaseMessage({
      subject: `Sales contact requested · ${subject}`,
      body: { contentType: "Text", content: [
        `Please contact ${email} about ${subject}.`, `Page language: ${locale}`,
        ...(market ? [`Page market: ${market}`] : []),
        `https://www.pvcirconomy.com/admin/inquiries/#inquiry-${id}`,
      ].join("\n") },
      toRecipients: [{emailAddress: {address: "sales@pvcirconomy.com"}}],
      replyTo: [{emailAddress: {address: email}}],
    }, []);
  } catch {
    console.error("Sales notification unavailable for saved inquiry", id);
  }
  return "saved";
}
