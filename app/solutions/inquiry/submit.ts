"use server";

import { sendBusinessCaseMessage } from "@/server/delivery/communications";
import { isTopic, topics } from "./topics";

export async function sendProjectInquiry(data: FormData) {
  const topic = data.get("topic");
  const fields = ["name", "email", "organization", "location", "material", "message"];
  const values = fields.map(key => String(data.get(key) ?? "").trim());
  const [name, email, organization, location, , message] = values;
  if (!isTopic(topic) || !name || !organization || !location || !message ||
      data.get("consent") !== "on" || data.get("website") ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      values.some((value, i) => value.length > [120, 254, 160, 160, 160, 2000][i] ||
        (i < 5 && /[\r\n]/.test(value)))) return "invalid";
  try {
    await sendBusinessCaseMessage({
      subject: topics[topic].title,
      body: {
        contentType: "Text",
        content: fields.flatMap((field, i) => values[i] ? [field + ": " + values[i]] : []).join("\n"),
      },
      toRecipients: [{emailAddress: {address: "sales@pvcirconomy.com"}}],
      replyTo: [{emailAddress: {address: email}}],
    }, []);
    return "sent";
  } catch {
    return "failed";
  }
}
