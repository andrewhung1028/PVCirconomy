// MOU contacts historically stored one free-text company address.
// Never infer the customer's country from the project installation market.
export function mouAddress(raw: string) {
  const address = raw.trim();
  const segments = address.split(/[,，\n]+/).map(s => s.trim()).filter(Boolean);
  const last = segments.at(-1) || "";
  const explicit = /^(?:U\.?S\.?(?:A\.?)?|United States(?: of America)?)$/i.test(last) ? "US"
    : /^Canada$/i.test(last) ? "CA" : "";
  if (explicit) segments.pop();
  const region = segments.at(-1) || "";
  const us = region.match(/^([A-Za-z]{2}|[A-Za-z]+(?: [A-Za-z]+){0,2})\s+(\d{5}(?:-\d{4})?)$/);
  const ca = region.match(/^([A-Za-z]{2})\s+([A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d)$/);
  const usStates = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
  const match = explicit === "CA" ? ca : explicit === "US" ? us
    : us && usStates.includes(us[1].toUpperCase()) ? us : ca;
  if (match && segments.length >= 3 && (explicit || match[1].length === 2)) {
    const [, state, zip] = match;
    return { street: segments[0], street2: segments.slice(1, -2).join(", "), city: segments.at(-2)!,
      state, zip, country: explicit || (us ? "US" : "CA"), review: false };
  }
  // Leave unrecognized multi-part addresses for review, preserving the original alongside the fields.
  const review = segments.length > 1 || (!!address && !explicit && /\s\d{4,}(?:-\d+)?$/.test(address));
  return { street: review ? "" : segments[0] || "", street2: "", city: "", state: "", zip: "", country: explicit, review };
}
