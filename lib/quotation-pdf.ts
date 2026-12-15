import { PDFDocument, StandardFonts, rgb, type PDFPage } from "pdf-lib";
import type { QuotationSummary } from "./quotation-export";

// US Letter, with selectable text. Only lines containing glyphs outside WinAnsi
// use the browser's fonts, so international customer names remain intact.
export async function quotationPdf(q: QuotationSummary) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(q.title + " | " + q.reference);
  pdf.setAuthor("PV Circonomy");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const supported = new Set(regular.getCharacterSet());
  const ink = rgb(.08, .095, .1), soft = rgb(.33, .37, .39), gold = rgb(.96, .77, .15);
  const line = rgb(.82, .84, .84), white = rgb(1, 1, 1);
  const left = 36, right = 576, bottom = 52;
  let page: PDFPage, y = 0;
  const clean = (text: string) => text.replace(/−/g,"-").replace(/\s+/g," ").trim();
  const latin = (text: string) => Array.from(text).every(ch => supported.has(ch.codePointAt(0)!));
  const font = (size: number, heavy: boolean) => (heavy ? "bold " : "") + size + "px Arial, sans-serif";
  function width(text: string, size: number, heavy = false) {
    if (latin(text)) return (heavy ? bold : regular).widthOfTextAtSize(text, size);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = font(size, heavy);
    return ctx.measureText(text).width;
  }
  const images: Promise<void>[] = [];
  function draw(value: string, x: number, size = 10, heavy = false, color = ink, alignRight = false, max = 540) {
    const text = clean(value);
    if (!text) return;
    size *= Math.min(1, max / width(text, size, heavy));
    const w = width(text, size, heavy);
    if (alignRight) x -= w;
    if (latin(text)) {
      page.drawText(text, { x, y, font: heavy ? bold : regular, size, color });
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil((w + 2) * 4);
    canvas.height = Math.ceil(size * 6);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(4, 4);
    ctx.font = font(size, heavy);
    ctx.fillStyle = "#151719";
    ctx.fillText(text, 0, size);
    const target = page, baseline = y;
    images.push(pdf.embedPng(canvas.toDataURL()).then(image => {
      target.drawImage(image, { x, y: baseline - size / 2, width: canvas.width / 4, height: canvas.height / 4 });
    }));
  }
  function rule(color = line, thickness = .6) {
    page.drawLine({ start: { x: left, y }, end: { x: right, y }, color, thickness });
  }
  function start() {
    page = pdf.addPage([612, 792]);
    y = 740;
    draw("PV Circonomy", left, 18, true);
    draw(q.title, right, 17, true, ink, true);
    y -= 15;
    page.drawRectangle({ x:left, y, width:40, height:2.5, color:gold });
    draw(q.reference, right, 10, false, soft, true, 300);
    y -= 30;
  }
  function reserve(height: number) {
    if (y - height < bottom) start();
  }
  function wrap(value: string, max: number, size: number, heavy = false) {
    const rows: string[] = [];
    let current = "";
    for (const word of clean(value).split(" ")) {
      const full = current ? current + " " + word : word;
      if (width(full, size, heavy) <= max) { current = full; continue; }
      if (current) rows.push(current);
      current = "";
      for (const ch of word) {
        if (width(current + ch, size, heavy) > max) { rows.push(current); current = ""; }
        current += ch;
      }
    }
    if (current) rows.push(current);
    return rows;
  }
  function paragraph(text: string, size = 9.5, heavy = false, color = soft) {
    for (const row of wrap(text, 535, size, heavy)) {
      reserve(size + 4);
      draw(row, left, size, heavy, color);
      y -= size + 4;
    }
  }
  function heading(title: string) {
    reserve(65);
    y -= 8;
    draw(title, left, 13, true);
    y -= 20;
  }
  function prices(rows: string[][]) {
    rows.forEach(([label, value], idx) => {
      const total = idx === rows.length - 1 && label !== "Delivery method";
      reserve(idx === rows.length - 2 ? 54 : 28);
      rule(total ? ink : line, total ? 1 : .6);
      y -= 16;
      draw(label, left, total ? 11 : 10, total, ink, false, 325);
      draw(value, right, total ? 12 : 10, total, ink, true, 205);
      y -= total ? 23 : 10;
    });
  }
  start();
  for (const [i, field] of ["Issued", "Valid until", "Currency"].entries()) {
    draw(field, [left, 242, 478][i], 9, false, soft);
  }
  y -= 14;
  [q.issued, q.expires, q.currency].forEach((value, i) => draw(value, [left,242,478][i], 10, true));
  y -= 15;
  rule();
  if (q.customer || q.contact) {
    const names = wrap(q.customer, 257, 11, true), contacts = wrap(q.contact, 257, 10);
    y -= 17;
    if (names.length) draw("PREPARED FOR", left, 8.5, false, soft);
    if (contacts.length) draw("CONTACT", 312, 8.5, false, soft);
    for (let i=0; i<Math.max(names.length, contacts.length); i++) {
      y -= 15;
      draw(names[i] ?? "", left, 11, true);
      draw(contacts[i] ?? "", 312);
    }
    y -= 13;
    rule();
  }
  y -= 19;
  if (q.address) {
    paragraph("Pickup from " + q.address, 10, false, ink);
    y -= 5;
  }
  function itemsHeader() {
    page.drawRectangle({ x:left, y:y-14, width:540, height:24, color:ink });
    y -= 5;
    draw("#", 43, 9, true, white);
    draw("Description", 66, 9, true, white);
    draw("Qty", 355, 9, true, white, true);
    draw("Rate", 454, 9, true, white, true);
    draw("Amount", 567, 9, true, white, true);
    y -= 26;
  }
  itemsHeader();
  for (const item of q.items) {
    const names = wrap(item.description, 231, 10, true);
    const specs = wrap(item.specifications.join(" · "), 231, 8.7);
    if (y - 13 * names.length - 11 * specs.length - 15 < bottom) {
      start(); itemsHeader();
    }
    draw(String(item.item), 43, 9);
    draw(item.quantity.toLocaleString("en-US"), 355, 10, false, ink, true, 51);
    draw(item.rate, 454, 9.5, false, ink, true, 92);
    draw(item.amount, 567, 10, true, ink, true, 105);
    for (const name of names) { draw(name, 66, 10, true); y -= 13; }
    for (const spec of specs) { draw(spec, 66, 8.7, false, soft); y -= 11; }
    y -= 2; rule(); y -= 16;
  }
  y += 16;
  prices(q.processing);
  if (q.windows.length) {
    heading("Proposed delivery windows");
    for (const [date, period, vehicle, count] of q.windows) {
      reserve(24);
      draw(date, left); draw(period, 188); draw(vehicle, 350);
      draw(count + (count === "1" ? " vehicle" : " vehicles"), right, 10, false, ink, true);
      y -= 21;
    }
  }
  if (q.transport.length) {
    heading("Delivery and transportation");
    y += 10; prices(q.transport);
  }
  reserve(45);
  y -= 8;
  for (const note of q.notes) paragraph(note, 9);
  await Promise.all(images);
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    page = p; y = 39; rule(); y -= 14;
    draw("PV Circonomy   /   " + q.reference, left, 8.5, false, soft);
    draw((idx + 1) + " / " + pages.length, right, 8.5, false, soft, true);
  });
  return pdf.save();
}
