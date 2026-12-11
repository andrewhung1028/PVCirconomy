import { internalBook } from "../../../../lib/internal-manuals";
import { staffSession } from "../../../../server/auth/microsoft";
import { privateHeaders, readBookFile } from "../../../../server/equipment-manuals/internal";

export const dynamic = "force-dynamic";
export async function GET(request: Request, {params}: {params: Promise<{book: string}>}) {
  const book = internalBook((await params).book);
  if (!book) return new Response(null, {status: 404, headers: privateHeaders});
  if (!await staffSession()) {
    const login = new URL("/api/auth/microsoft/login/", request.url);
    login.searchParams.set("manual", book);
    return new Response(null, {status: 307, headers: {...privateHeaders, Location: login.href}});
  }
  return readBookFile(book, "index");
}
