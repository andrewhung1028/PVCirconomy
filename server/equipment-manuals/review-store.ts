import { internalManualEdition, type InternalBook } from "../../lib/internal-manuals";
import { database } from "../db/client";
import { digest, ReviewDocument } from "./review-document";

export async function getReviewSource(book: InternalBook): Promise<string | undefined> {
  const [row] = await database()`SELECT convert_from(content, 'UTF8') AS source FROM pv_internal_manual_files
    WHERE edition=${internalManualEdition} AND book=${book} AND asset='index'`;
  return row?.source;
}

export async function recentEdits(book: InternalBook) {
  return database()`SELECT section_title, previous_text, revised_text, staff_email, edited_at
    FROM pv_internal_manual_edits WHERE edition=${internalManualEdition} AND book=${book}
    ORDER BY id DESC LIMIT 50`;
}

export async function saveBlock(book: InternalBook, index: number, base: string, values: string[], email: string) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const source = await getReviewSource(book);
    if (!source) return "missing";
    const doc = new ReviewDocument(source);
    const block = doc.blocks[index];
    if (!block?.segments.length) return "missing";
    if (doc.fingerprint(index) !== base) return "conflict";
    if (values.length !== block.segments.length) return "invalid";
    if (values.every((value, i) => value === block.segments[i].value)) return "saved";
    const updated = doc.update(index, values);
    const result = await database()`WITH changed AS (
      UPDATE pv_internal_manual_files SET content=convert_to(${updated}, 'UTF8')
      WHERE edition=${internalManualEdition} AND book=${book} AND asset='index'
        AND sha256(content)=decode(${digest(source)}, 'hex') RETURNING edition,book
    ) INSERT INTO pv_internal_manual_edits (edition,book,block_number,section_title,previous_text,revised_text,staff_email)
      SELECT edition,book,${index},${block.section},${block.segments.map(s => s.value).join("")},${values.join("")},${email}
      FROM changed RETURNING id`;
    if (result.length) return "saved";
  }
  return "conflict";
}
