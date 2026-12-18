import "server-only";
import { readFile } from "node:fs/promises";
import { PDFDocument, PDFHexString, StandardFonts, rgb, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { ndaDate, agreementDetails, ndaMailto, type SignedRecord } from "../../lib/mutual-nda";

type DraftRecord = Pick<SignedRecord, "id" | "agreement" | "digest">;
export async function ndaPdf(record: SignedRecord | DraftRecord) {
  const { id, agreement: a, digest } = record;
  const draft = !("seller" in record);
  const pdf = await PDFDocument.create();
  pdf.setTitle("Mutual Non-Disclosure Agreement | " + a.reference);
  pdf.setAuthor(a.seller);
  if (!draft) {
    pdf.setCreationDate(new Date(record.seller.signed));
    pdf.setModificationDate(new Date(record.seller.signed));
  }
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const latin = new Set(regular.getCharacterSet());
  const text = JSON.stringify(record);
  const supported = (s: string) => Array.from(s).every((c) => latin.has(c.codePointAt(0)!));
  let international;
  if (!supported(text)) {
    pdf.registerFontkit(fontkit);
    international = await pdf.embedFont(await readFile(process.cwd() + "/server/nda/font/NotoSansTC-Regular.ttf"), {
      subset: true,
    });
    const glyphs = new Set(international.getCharacterSet());
    if (Array.from(text).some((c) => !supported(c) && !glyphs.has(c.codePointAt(0)!))) throw Error("unsupported_glyph");
  }
  const ink = rgb(0.08, 0.09, 0.1),
    muted = rgb(0.29, 0.31, 0.32),
    yellow = rgb(0.96, 0.77, 0.15);
  let page: PDFPage,
    y = 0;
  function start() {
    page = pdf.addPage([595, 842]);
    page.drawText("PV Circonomy", { x: 44, y: 789, size: 17, font: bold, color: ink });
    page.drawText(a.version + "   /   CONFIDENTIAL", { x: 374, y: 791, size: 9, font: bold, color: muted });
    page.drawRectangle({ x: 44, y: 773, width: 507, height: 2, color: yellow });
    page.drawText("NDA-" + id, { x: 44, y: 32, size: 9, font: regular, color: muted });
    if (draft)
      page.drawText("DRAFT   /   NOT SIGNED", { x: 370, y: 32, size: 10, font: bold, color: rgb(0.65, 0.18, 0.08) });
    page.drawText(String(pdf.getPageCount()), { x: 535, y: 32, size: 9, font: regular, color: ink });
    y = 744;
  }
  function write(value: string, size = 10.5, strong = false, padding = 6, link?: string) {
    const font = supported(value) ? (strong ? bold : regular) : international!;
    const lines: string[] = [];
    let line = "";
    for (const word of value.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (font.widthOfTextAtSize(next, size) <= 505) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const char of word) {
        if (font.widthOfTextAtSize(line + char, size) > 505) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    if (line) lines.push(line);
    if (y - lines.length * (size + 4) - (strong ? 64 : 0) < 50) start();
    for (const row of lines) {
      page.drawText(row, { x: 44, y, size, font, color: ink });
      if (link) {
        const end = 44 + font.widthOfTextAtSize(row, size);
        page.drawLine({ start: { x: 44, y: y - 1.8 }, end: { x: end, y: y - 1.8 }, thickness: 0.5, color: muted });
        const annotation = pdf.context.obj({
          Type: "Annot", Subtype: "Link", Rect: [44, y - 3, end, y + size], Border: [0, 0, 0],
          A: { S: "URI", URI: PDFHexString.of(Buffer.from(link).toString("hex")) },
        });
        page.node.addAnnot(pdf.context.register(annotation));
      }
      y -= size + 4;
    }
    y -= padding;
  }
  start();
  write("Mutual Non-Disclosure Agreement", 22, true, 5);
  write("Bilateral confidentiality agreement for PV Circulator project evaluation", 11, false, 14);
  const { blocks, rows } = agreementDetails(a);
  for (const { label, company, address, contact, email } of blocks) {
    write(label, 10, true, 2);
    write(company, 12, true, 2);
    if (address) write(address, 10, false, 2);
    write(contact, 10, false, 2);
    write(email, 10, false, 2, ndaMailto(email));
    y -= 10;
  }
  for (const [label, value] of rows) write(label + "  /  " + value, 10, false, 4);
  y -= 12;
  for (const [heading, paragraphs] of a.clauses) {
    if (heading === "SIGNATURES") continue;
    if (y < 165) start();
    write(heading, 11.5, true, 6);
    for (const paragraph of paragraphs) write(paragraph, 10, false, 6);
    y -= 10;
  }
  start();
  write(draft ? "Signature terms for review" : "Electronic signature record", 21, true, 12);
  write(a.reference + "  /  " + a.version);
  write("Agreement SHA-256  " + digest, 9);
  for (const line of a.clauses.find(([heading]) => heading === "SIGNATURES")![1]) write(line, 10);
  if (draft) {
    write("Party A  /  " + a.company, 12, true);
    write(a.consent);
    write("Party B  /  " + a.seller, 12, true);
    write(a.sellerConsent);
    write("This draft has no signatures. Both parties must sign electronically for it to take effect.", 10);
    return Buffer.from(await pdf.save());
  }
  const { customer, seller, expires, protectedUntil } = record;
  for (const [label, party, sig] of [
    ["Party A", a.company, customer],
    ["Party B", a.seller, seller],
  ] as const) {
    y -= 14;
    write(label + "  /  " + party, 12, true);
    write(sig === customer ? a.consent : a.sellerConsent, 10);
    write(sig.name + "  /  " + sig.title, 14, true);
    write(sig.email);
    write(sig.method + "  /  " + ndaDate(sig.verified));
    write("Signed  " + ndaDate(sig.signed) + "  /  " + sig.place);
  }
  y -= 16;
  write("Term", 13, true);
  write("Effective  " + ndaDate(seller.signed));
  write("Expires  " + ndaDate(expires));
  write("Confidentiality through  " + ndaDate(protectedUntil));
  write("Earlier termination does not restart or shorten the five-year confidentiality period.", 10);
  return Buffer.from(await pdf.save());
}
