import {NextRequest, NextResponse} from 'next/server';
import {jwtVerify} from 'jose';
import {canAccess} from './server/auth/roles';
import { localizedPublicPath, publicSolutionMarkets } from './lib/our-solution/market';
import { parsePublicPreference, publicMarketFromCountry, publicPreferenceCookie } from './lib/our-solution/public-preference';

function bare(pathname: string) {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function legacyDestination(pathname: string) {
  const path = bare(pathname);
  if (path === "/about" || path === "/team" || path === "/mission" || path === "/en/home/About") return "/about-us/";
  if (path === "/impressum") return "/contact/";
  if (path === "/Best" || path === "/best" || path === "/en/home" || path === "/en/home/News" || path.startsWith("/en/home/News/")) return "/";
  if (path === "/en/home/Solutions") return "/solutions/";
  if (path === "/services") return "/?market=US#pricing";
  if (path === "/PVCirconomy") return "/";
  if (path.startsWith("/PVCirconomy/")) {
    const rest = path.slice("/PVCirconomy".length);
    return rest.endsWith("/") ? rest : `${rest}/`;
  }
  if (path.startsWith("/en/home/")) return "/";
  return null;
}

function legacyRedirect(request: NextRequest) {
  const target = legacyDestination(request.nextUrl.pathname);
  if (!target) return null;
  const url = request.nextUrl.clone();
  if (target.startsWith("/?")) {
    const parsed = new URL(target, request.url);
    url.pathname = parsed.pathname;
    url.search = parsed.search;
    url.hash = parsed.hash;
  } else {
    url.pathname = target;
  }
  return NextResponse.redirect(url, 308);
}

function publicDefaults(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();
  const url = request.nextUrl.clone();
  const explicit = publicSolutionMarkets.find(market => market === url.searchParams.get('market'));
  const preference = parsePublicPreference(request.cookies.get(publicPreferenceCookie)?.value);
  const country = request.headers.get('x-vercel-ip-country');
  const japanesePath = url.pathname.startsWith('/ja/');
  const localizedPath = japanesePath || url.pathname.startsWith('/zh/');
  const market = explicit ?? preference?.market ?? (country ? publicMarketFromCountry(country) : japanesePath ? 'JP' : 'US');
  const locale = preference?.locale ?? (country?.toUpperCase() === 'JP' ? 'ja-JP' : 'en-US');
  const page = url.pathname.replace(/\/$/, '');
  if (page === '' || /^(?:\/(?:ja|zh))?\/(?:solutions|pv-circulator)$/.test(page)) {
    if (!page && market === 'US' && (explicit || locale === 'en-US')) return NextResponse.next();
    let path = page || '/solutions';
    if (!localizedPath && !explicit && locale !== 'en-US') path = localizedPublicPath(locale, path as `/${string}`);
    url.pathname = `${path}/${market}/`;
    return NextResponse.rewrite(url);
  }
  if (explicit) return NextResponse.next();
  if (!/^\/(?:ja\/|zh\/)?(?:business-case|support|easycycle|material-upcycling)\/?$/.test(url.pathname)) return NextResponse.next();
  if (!localizedPath && locale !== 'en-US') {
    url.pathname = localizedPublicPath(locale, url.pathname as `/${string}`);
  } else if (market === (japanesePath ? 'JP' : 'US')) {
    return NextResponse.next();
  }
  url.searchParams.set('market', market);
  return NextResponse.redirect(url, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function proxy(request:NextRequest) {
  const path = request.nextUrl.pathname;
  if (path.includes('%')) {
    try {
      const decoded = decodeURIComponent(path);
      if (/[\\\x00-\x1f\x7f]/.test(decoded) || /%2f/i.test(path)) return new NextResponse('Not found', {status: 404});
    } catch {
      return new NextResponse('Not found', {status: 404});
    }
  }
  const redirected = legacyRedirect(request);
  if (redirected) return redirected;
  if (request.nextUrl.pathname !== '/admin' && !request.nextUrl.pathname.startsWith('/admin/')) return publicDefaults(request);
  if((process.env.AUTH_SECRET||'').length<32)return new NextResponse('Authentication unavailable',{status:503});
  const token=request.cookies.get('pv_staff_session')?.value;
  if(!token)return NextResponse.redirect(new URL('/api/auth/microsoft/login/',request.url));
  try {
    const {payload:p}=await jwtVerify(token,new TextEncoder().encode(process.env.AUTH_SECRET||''),{algorithms:['HS256'],issuer:'pv-circonomy',audience:'pv-staff'});
    const resource=request.nextUrl.pathname.split('/')[2]||'system';
    if(p.kind!=='staff-session'||p.role!=='staff'||typeof p.oid!=='string'||p.tenant!==process.env.MICROSOFT_TENANT_ID?.toLowerCase()||typeof p.email!=='string'||!canAccess(p.email,resource))return new NextResponse('Forbidden',{status:403});
    return NextResponse.next();
  } catch {return new NextResponse('Unauthorized',{status:401});}
}
export const config={matcher:[
  '/(.*%.*)',
  '/admin/:path*',
  '/',
  '/:page(solutions|pv-circulator|business-case|support|easycycle|material-upcycling)',
  '/:locale(ja|zh)/:page(solutions|pv-circulator|business-case|support|easycycle|material-upcycling)',
  '/about',
  '/about/',
  '/team',
  '/team/',
  '/impressum',
  '/impressum/',
  '/Best',
  '/Best/',
  '/best',
  '/best/',
  '/mission',
  '/mission/',
  '/services',
  '/services/',
  '/PVCirconomy',
  '/PVCirconomy/:path*',
  '/en/home',
  '/en/home/',
  '/en/home/:path*',
]};
