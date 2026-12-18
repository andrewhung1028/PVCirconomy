import {createRemoteJWKSet, jwtVerify} from 'jose';
import {effectiveRole} from '../../../../server/auth/staff-directory';
import {canReadWorkspaceInquiries} from '../../../../server/auth/roles';
import {listInquirySubmissions} from '../../../../server/equipment-mou/submissions';

const issuer = 'https://oidc.vercel.com/pv-circulator';
const keys = createRemoteJWKSet(new URL(issuer + '/.well-known/jwks'));
const subject = 'owner:pv-circulator:project:tsgc-operations-management:environment:production';
const reply = (data: unknown, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'private, no-store'}});

export async function GET(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return reply({error:'unauthorized'},401);
  try {
    await jwtVerify(authorization.slice(7), keys, {issuer, audience:'https://vercel.com/pv-circulator',
      subject, algorithms:['RS256'], requiredClaims:['exp']});
  } catch { return reply({error:'unauthorized'},401); }

  // The authenticated Workspace backend supplies the signed-in Microsoft user.
  const email = request.headers.get('x-workspace-principal') || '';
  if (!canReadWorkspaceInquiries(email, await effectiveRole(email))) return reply({error:'forbidden'},403);
  const before = new URL(request.url).searchParams.get('before');
  try {
    const page = await listInquirySubmissions(before);
    const records = page.records.map(row => {
      const field = (key: 'company'|'name'|'email') =>
        row.verified_contact?.[key] || row.fields.find(([name]) => name === key)?.[1] || '';
      return {id:row.id, submitted:row.submitted_at, company:field('company'), name:field('name'),
        email:field('email'), mou:row.mou_id, complete:row.form_complete};
    });
    return reply({records, older:page.older});
  } catch { return reply({error:'inquiries_unavailable'},503); }
}
