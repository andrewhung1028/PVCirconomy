import { customerSession } from "../../../../../server/auth/google";
import { staffSession } from "../../../../../server/auth/microsoft";
import { database } from "../../../../../server/db/client";
import { privateHeaders } from "../../../../../server/equipment-manuals/internal";

export const dynamic = "force-dynamic";
const model = "pv-circulator-2.2-premium-us";
const edition = "us-premium-2.2-zhtw-v1.1-draft";

export async function GET(_: Request, { params }: { params: Promise<{ file?: string[] }> }) {
  const sql = database();
  if (!await staffSession()) {
    const customer = await customerSession();
    if (!customer) {
      const login = '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>設備工程圖冊登入</title><h1>設備工程圖冊登入</h1><p>登入後請重新開啟圖冊連結。</p><p><a href="/api/auth/microsoft/login/">公司同仁登入（Microsoft）</a></p><p><a href="/api/auth/google/login/">設備購買者登入（Google）</a></p></html>';
      return new Response(login, { status: 401, headers: { ...privateHeaders, "Content-Type": "text/html; charset=utf-8" } });
    }
    const grants = await sql`SELECT 1 FROM pv_equipment_atlas_grants WHERE customer_id = ${customer.id} AND model = ${model}`;
    if (!grants.length) return new Response("此帳號尚未取得本機型圖冊授權。", {status: 403, headers: privateHeaders});
  }

  const { file = [] } = await params;
  if (file.length > 1 || (file.length && !/^[a-f0-9]{64}\.(pdf|jpg|png)$/.test(file[0]))) {
    return new Response(null, {status: 404, headers: privateHeaders});
  }
  const [row] = await sql`SELECT mime, encode(content, 'base64') AS bytes FROM pv_internal_manual_files
    WHERE edition = ${edition} AND book = 'engineering-atlas' AND asset = ${file[0] ?? "index"}`;
  if (!row) return new Response(null, {status: 404, headers: privateHeaders});
  return new Response(Buffer.from(row.bytes, "base64"), {headers: {...privateHeaders, "Content-Type": row.mime}});
}
