import { limit, limitKey } from "./delivery/limits";

export function validInquiryEmail(value: string) {
  return value.length <= 254 && /^[^\s@,;<>\x00-\x1f]+@[^\s@,;<>\x00-\x1f]+\.[^\s@,;<>\x00-\x1f]+$/.test(value);
}

// Share the IP budget across all public inquiry forms. Separately cap repeats
// from the same mailbox, including clients that change networks between POSTs.
export async function allowInquiry(headers: Headers, email: string) {
  if (!await limit({ headers }, "public-inquiry", 5, 3600)) return false;
  let [address, domain] = email.toLowerCase().split("@");
  address = address.split("+")[0];
  if (domain === "gmail.com" || domain === "googlemail.com") {
    address = address.replaceAll(".", "");
    domain = "gmail.com";
  }
  return limitKey("public-inquiry-email", address + "@" + domain, 3, 3600);
}
