import { canUseSimulator } from '../../../../server/auth/staff-directory';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { authConfig, sessionCookie, staffSession, verify } from '../../../../server/auth/microsoft';
import { authorize, issue, privateHeaders, simulator, validChallenge } from '../../../../server/auth/circulator';

export const runtime = 'nodejs';
const result = (status: number, data: object = {ok:false}) => Response.json(data,{status, headers:privateHeaders});
const back = (reason: string) => new Response(null,{status:303,headers:{...privateHeaders,Location:simulator+'/?auth='+reason}});

export async function GET(request: Request) {
  const challenge = new URL(request.url).searchParams.get('challenge');
  if (!validChallenge(challenge)) return result(400);
  try {
    const c = authConfig();
    const staff = await staffSession();
    if (!c || !staff || !await canUseSimulator(staff.email)) return back('denied');
    const current = await verify((await cookies()).get(sessionCookie)?.value || '', 'staff-session');
    if (typeof current?.exp !== 'number') return back('expired');
    const code = await issue('code', {...staff,tenant:c.tenant}, current.exp, challenge);
    // No query string, navigation logs or referrer carry the ticket.
    const nonce = randomBytes(20).toString('base64url');
    const html = `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>PV Circulator</title>
      <form method="post" action="${simulator}/api/identity">
      <input type="hidden" name="action" value="callback"><input type="hidden" name="code" value="${code}">
      <noscript><button type="submit">繼續前往 PV Circulator</button></noscript></form>
      <script nonce="${nonce}">document.forms[0].submit()</script></html>`;
    return new Response(html,{headers:{...privateHeaders, 'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; form-action ${simulator}; frame-ancestors 'none'; base-uri 'none'`}});
  } catch { return back('unavailable'); }
}

// Server-to-server only. Re-read the staff directory on each request, so a
// withdrawn simulator grant also stops a still-valid session on its next request.
export async function POST(request: Request) {
  if (request.headers.has('origin') || request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length')) > 5000) return result(400);
  const body = await request.json().catch(()=>null);
  if (!body || !['exchange','check'].includes(body.action) || typeof body.token !== 'string') return result(400);
  try {
    const exchange = body.action === 'exchange';
    const access = await authorize(exchange ? 'code' : 'session', body.token, body.verifier);
    if (!access) return result(403);
    if (!exchange) return result(200,{ok:true});
    const token = await issue('session',access.staff,access.until);
    return result(200,{ok:true,token,expires:access.until});
  } catch { return result(503); }
}
