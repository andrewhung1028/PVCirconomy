import { internalBook } from "../../../../../lib/internal-manuals";
import { staffSession } from "../../../../../server/auth/microsoft";
import { privateHeaders, readBookFile } from "../../../../../server/equipment-manuals/internal";

export const dynamic = "force-dynamic";
export async function GET(_: Request, {params}: {params: Promise<{book: string; asset: string}>}) {
  if (!await staffSession()) return new Response(null, {status: 401, headers: privateHeaders});
  const {book: id, asset} = await params;
  const book = internalBook(id);
  const model = book === "operation" && /^(?:step22|motion22)-[1-7]\.glb$/.test(asset);
  if (!book || (!model && !/^[a-f0-9]{64}\.(png|jpg|pdf)$/.test(asset))) return new Response(null, {status: 404, headers: privateHeaders});
  return readBookFile(book, asset);
}
