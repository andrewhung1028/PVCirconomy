import { internalManualEdition, type InternalBook } from "../../lib/internal-manuals";
import { database } from "../db/client";

export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

export async function readBookFile(book: InternalBook, asset: string) {
  const sql = database();
  const [file] = await sql`SELECT mime, encode(content, 'base64') AS bytes FROM pv_internal_manual_files
    WHERE edition=${internalManualEdition} AND book=${book} AND asset=${asset}`;
  if (!file) return new Response(null, {status: 404, headers: privateHeaders});
  return new Response(Buffer.from(file.bytes, "base64"), {headers: {...privateHeaders, "Content-Type": file.mime}});
}
