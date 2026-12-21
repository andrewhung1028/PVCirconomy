import { internalBook, internalBookPath } from "../../../../lib/internal-manuals";
import { staffSession, trustedOrigin } from "../../../../server/auth/microsoft";
import { privateHeaders } from "../../../../server/equipment-manuals/internal";
import { getReviewSource, saveBlock } from "../../../../server/equipment-manuals/review-store";
import { editPage, historyPage, readerPage } from "../../../../server/equipment-manuals/review-view";

export const dynamic = "force-dynamic";
type Context = {params: Promise<{book: string}>};

function failure(status: number, message: string) {
  return new Response(message, {status, headers: privateHeaders});
}

function blockIndex(value: string | null) {
  return value !== null && /^\d{1,6}$/.test(value) ? Number(value) : -1;
}

export async function GET(request: Request, {params}: Context) {
  const book = internalBook((await params).book);
  if (!book) return failure(404, "找不到手冊。");
  if (!await staffSession()) {
    const login = new URL("/api/auth/microsoft/login/", request.url);
    login.searchParams.set("manual", book);
    return new Response(null, {status: 307, headers: {...privateHeaders, Location: login.href}});
  }
  const query = new URL(request.url).searchParams;
  if (query.get("history") === "1") return historyPage(book);
  const source = await getReviewSource(book);
  if (!source) return failure(404, "找不到手冊。");
  if (query.has("block")) return editPage(book, source, blockIndex(query.get("block")));
  return readerPage(book, source, query.get("edit") === "1", query.get("saved") === "1");
}

export async function POST(request: Request, {params}: Context) {
  const book = internalBook((await params).book);
  if (!book) return failure(404, "找不到手冊。");
  const staff = await staffSession();
  if (!staff) return failure(401, "登入已逾時。請保留本頁，於另一分頁以公司帳號登入後，再返回重送。");
  if (!trustedOrigin(request)) return failure(403, "請從手冊的編輯頁面儲存修改。");
  if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return failure(415, "表單格式不符。");
  }
  const body = await request.text();
  if (body.length > 200000) return failure(413, "段落文字過長。");
  const form = new URLSearchParams(body);
  const index = blockIndex(form.get("block"));
  const base = form.get("base") ?? "";
  const values = form.getAll("text").map(value => value.replaceAll("\r\n", "\n"));
  if (index < 0 || !/^[a-f0-9]{64}$/.test(base) || !values.length || values.some(v => !v.trim() || v.length > 12000 || v.includes("\0"))) {
    return failure(400, "請填寫有效的段落文字。");
  }
  const result = await saveBlock(book, index, base, values, staff.email);
  if (result === "conflict") {
    const source = await getReviewSource(book);
    if (source) return editPage(book, source, index, values);
  }
  if (result !== "saved") return failure(result === "invalid" ? 400 : 404, "請重新選取段落。");
  return new Response(null, {status: 303, headers: {...privateHeaders, Location: internalBookPath(book) + "?edit=1&saved=1#edit-" + index}});
}
