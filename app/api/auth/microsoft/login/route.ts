import {broker,validChallenge} from '../../../../../server/auth/circulator';
import {staffHome} from "../../../../../server/auth/roles";
import {internalBook, internalBookPath} from "../../../../../lib/internal-manuals";
import { NextResponse } from 'next/server';
import { randomBytes, createHash } from 'node:crypto';
import {authConfig,authPath,cookieOptions,sign,stateCookie,staffSession} from '../../../../../server/auth/microsoft';
export const runtime='nodejs';
export async function GET(request: Request){const candidate=new URL(request.url).searchParams.get('circulator');
const circulator=validChallenge(candidate)?candidate:undefined;
const book=internalBook(new URL(request.url).searchParams.get("manual"));const c=authConfig();if(!c)return NextResponse.json({error:'microsoft_login_not_configured'},{status:503});const session=await staffSession();if(session){
 if(circulator)return NextResponse.redirect(c.origin+broker+'?challenge='+circulator,{headers:{'Cache-Control':'no-store'}});
 const r=NextResponse.redirect(c.origin+(book?internalBookPath(book):staffHome(session.adminRole)));r.headers.set('Cache-Control','no-store');return r}const state=randomBytes(32).toString('base64url');const nonce=randomBytes(32).toString('base64url');const verifier=randomBytes(48).toString('base64url');const params=new URLSearchParams({client_id:c.client,response_type:'code',redirect_uri:c.origin+authPath+'/microsoft/callback/',response_mode:'query',scope:'openid profile email',state,nonce,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',prompt:'select_account'});const response=NextResponse.redirect(`https://login.microsoftonline.com/${c.tenant}/oauth2/v2.0/authorize?${params}`);response.cookies.set(stateCookie,await sign({state,nonce,verifier,manual:book,circulator},'microsoft-state','10m'),{...cookieOptions,maxAge:600});response.headers.set('Cache-Control','no-store');response.headers.set('Referrer-Policy','no-referrer');return response;}
