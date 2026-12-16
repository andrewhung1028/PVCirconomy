"use server";

import { headers } from "next/headers";
import { allowInquiry, validInquiryEmail } from "@/server/inquiry-guard";
import { sendBusinessCaseMessage } from "@/server/delivery/communications";

export async function sendInquiry(data: FormData) {
  const fields = ["name","email","organization","type","role","region","message"];
  const values = fields.map(key => String(data.get(key) ?? "").trim());
  const [name,email,organization,type] = values;
  if (data.get("website") || !name || !organization || data.get("consent") !== "on" ||
      !["Strategic partner","Venture capital","Family office","Infrastructure","Other"].includes(type) ||
      !validInquiryEmail(email) ||
      values.some((v,i) => v.length > [120,254,160,60,120,120,2000][i] || (i < 6 && /[\r\n]/.test(v)))) return "error";
  try {
    if (!await allowInquiry(await headers(), email)) return "limited";
    await sendBusinessCaseMessage({
      subject: "Investor materials request",
      body: { contentType: "Text", content: fields.map((key,i) => key + ": " + values[i]).join("\n") },
      toRecipients: [{ emailAddress: { address: "investor@pvcirconomy.com" } }],
      replyTo: [{ emailAddress: { address: email } }],
    }, []);
    return "sent";
  } catch {
    return "error";
  }
}
