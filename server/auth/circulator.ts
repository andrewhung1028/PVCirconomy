import { createHash, randomBytes } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { authConfig, companyEmail } from './microsoft';
import { effectiveRole } from './staff-directory';

export const simulator = 'https://pvcirculator.pvcirconomy.com';
export const broker = '/api/auth/circulator/';
export const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
};
export function validChallenge(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}

// Only this dedicated audience can consume these tickets. No Microsoft token,
// staff cookie, admin grant, or session signing key is sent to the simulator.
type Kind = 'code' | 'session';
type Identity = {tenant: string; oid: string; email: string};
export async function issue(kind: Kind, staff: Identity, end: number, challenge?: string) {
  const c = authConfig();
  if (!c || staff.tenant !== c.tenant || !staff.oid || !companyEmail(staff.email)) throw Error('invalid_staff');
  const now = Math.floor(Date.now()/1000);
  if (!Number.isSafeInteger(end) || end <= now || (kind === 'code' && !validChallenge(challenge))) throw Error('invalid_grant');
  const until = Math.min(now + 28800, end);
  return new SignJWT({kind, tenant:c.tenant, email:staff.email, until, challenge})
    .setProtectedHeader({alg:'HS256'}).setIssuer(c.origin).setAudience(simulator)
    .setSubject(staff.oid).setIssuedAt(now).setJti(randomBytes(20).toString('base64url'))
    .setExpirationTime(kind === 'code' ? Math.min(now + 60, until) : until).sign(c.key);
}

export async function authorize(kind: Kind, token: string, verifier?: string) {
  const c = authConfig();
  if (!c || typeof token !== 'string' || token.length > 3000) return null;
  const verified = await jwtVerify(token, c.key, {
    issuer:c.origin, audience:simulator, algorithms:['HS256'],
    requiredClaims:['exp','iat','sub','jti'], maxTokenAge:kind === 'code' ? 60 : 28800,
  }).catch(() => null);
  const p = verified?.payload;
  if (!p || p.tenant !== c.tenant || p.kind !== kind || typeof p.email !== 'string' ||
    !companyEmail(p.email) || !p.sub || typeof p.until !== 'number' ||
    !Number.isSafeInteger(p.until) || p.until <= Date.now()/1000) return null;
  if (kind === 'code' && (!validChallenge(verifier) ||
    createHash('sha256').update(verifier).digest('base64url') !== p.challenge)) return null;
  if (!['admin','sales','viewer'].includes(await effectiveRole(p.email))) return null;
  return {staff:{tenant:c.tenant, oid:p.sub, email:p.email}, until:p.until};
}
