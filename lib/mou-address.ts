// MOU company addresses are free text. The equipment installation site can be in a different country.
const countryNames: Record<string,string> = {
  us: "US", usa: "US", "united states": "US", "united states of america": "US", canada: "CA",
  italy: "IT", italia: "IT", it: "IT", germany: "DE", deutschland: "DE", de: "DE",
  france: "FR", fr: "FR", spain: "ES", españa: "ES", es: "ES", belgium: "BE", belgique: "BE",
  netherlands: "NL", nederland: "NL", nl: "NL", austria: "AT", switzerland: "CH", schweiz: "CH",
  portugal: "PT", poland: "PL", polska: "PL", taiwan: "TW", tw: "TW", australia: "AU", au: "AU",
  uk: "GB", gb: "GB", "united kingdom": "GB", england: "GB", japan: "JP", india: "IN",
};
const usStates = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));
const caProvinces = new Set("AB BC MB NB NL NS NT NU ON PE QC SK YT".split(" "));

export function mouAddress(raw: string) {
  const parts = raw.trim().split(/[,，;\n]+/).map(s => s.trim()).filter(Boolean);
  const suffix = parts.at(-1)?.toLowerCase().replaceAll(".", "") || "";
  const explicit = parts.length > 1 && Object.hasOwn(countryNames, suffix) ? countryNames[suffix] : "";
  if (explicit) parts.pop();
  // Some exports put the postcode in its own comma-separated field.
  if (parts.length >= 3 && /^\d{5}(?:-\d{4})?$/.test(parts.at(-1)!)) {
    const previous = parts.at(-2)!;
    if (explicit === "IT") parts.splice(-2, 2, parts.at(-1) + " " + previous);
    else if ((!explicit || explicit === "US") && usStates.has(previous.toUpperCase())) {
      parts.splice(-2, 2, previous + " " + parts.at(-1));
    }
  }
  const tail = parts.at(-1) || "";
  function split(country: string, city: string, state: string, zip: string, count: number) {
    return { street: parts[0], street2: parts.slice(1, -count).join(", "), city: city.trim(),
      state, zip, country, review: false };
  }
  // A separate state and ZIP, or a combined "City, ST ZIP" / "City ST ZIP".
  if (parts.length >= 2 && (!explicit || explicit === "CA" || explicit === "US" || explicit === "AU")) {
    const region = tail.match(/^(?:(.+?)\s+)?([a-z]{2,3})\s+(\d{5}(?:-\d{4})?|[a-z]\d[a-z] ?\d[a-z]\d|\d{4})$/i);
    if (region && (region[1] || parts.length >= 3)) {
      const state = region[2].toUpperCase(), zip = region[3].toUpperCase();
      const country = /^\d{5}/.test(zip) && usStates.has(state) ? "US"
        : /^[A-Z]/.test(zip) && caProvinces.has(state) ? "CA"
        : zip.length === 4 && /^(ACT|NSW|NT|QLD|SA|TAS|VIC|WA)$/.test(state) ? "AU" : "";
      if (country && (!explicit || country === explicit)) {
        return split(country, region[1] || parts.at(-2)!, state, zip, region[1] ? 1 : 2);
      }
    }
    const us = tail.match(/^([A-Za-z]+(?: [A-Za-z]+){0,2})\s+(\d{5}(?:-\d{4})?)$/);
    if (explicit === "US" && us && parts.length >= 3) return split("US", parts.at(-2)!, us[1], us[2], 2);
  }
  if (parts.length >= 2) {
    const italy = tail.match(/^(?:IT-)?(\d{5})\s+(.+?)\s+(?:\(([a-z]{2})\)|([a-z]{2}))$/i);
    if (italy && (explicit === "IT" || (!explicit && (italy[3] || /^IT-/i.test(tail))))) {
      return split("IT", italy[2], (italy[3] || italy[4]).toUpperCase(), italy[1], 1);
    }
    if (/^(IT|DE|ES|FR|AT|BE|CH|NL|PL|PT)$/.test(explicit)) {
      const eu = tail.match(/^(\d{4,5}|\d{4}\s?[a-z]{2}|\d{2}-\d{3}|\d{4}-\d{3})\s+([^\d]+)$/i);
      if (eu) return split(explicit, eu[2], "", eu[1], 1);
    }
    const uk = tail.match(/^(.+?)\s+([A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})$/i);
    if (explicit === "GB" && uk) return split("GB", uk[1], "", uk[2].toUpperCase(), 1);
    if (explicit && parts.length === 2 && /^[\p{L} .’'-]+$/u.test(tail) && !/^(suite|floor|unit|apt)\b/i.test(tail)) {
      return { ...split(explicit, tail, "", "", 1), review: true };
    }
  }
  // Keep the source visible so staff can fill any unclassified components before confirming.
  const review = parts.length > 1 || /\s\d{4,}(?:-\d+)?$/.test(tail);
  return { street: review ? "" : parts[0] || "", street2: "", city: "", state: "", zip: "", country: explicit, review };
}
