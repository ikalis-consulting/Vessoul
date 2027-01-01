// Who is asking Arti, and how many questions they have left today. Everything here is decided on the server.
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { ARTI_LIMITS, artiDay } from '@/atlas/arti-limits';
import { remainingQuota } from '@/atlas/arti-quota';
import { TOKEN, newToken, hashToken, visitorHash } from '@/atlas/tokens';
import { viewerId } from './atlas.server';
import { participantByToken } from './atlas-join.server';

const GUEST_COOKIE = 'arti-guest', HUMAN_COOKIE = 'arti-human';
// The preview runs in a frame, so these cookies must be None + Partitioned to survive there. Page scripts cannot read them.
const cookieLine = (name: string, value: string, days: number) => `${name}=${value}; Path=/; Max-Age=${days * 86400}; HttpOnly; Secure; SameSite=None; Partitioned`;
const cookie = (request: Request, name: string): string | undefined => {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim(); }
  return undefined;
};
/** Whether a request came from this site's own pages. A browser sets Sec-Fetch-Site itself, so another website cannot fake it;
 *  a caller that sends neither header is not a browser and carries no one else's cookies. */
export function fromThisSite(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { const host = new URL(origin).host; return host === new URL(request.url).host || host === request.headers.get('x-forwarded-host') || host === request.headers.get('host'); } catch { return false; }
}
export class CounterError extends Error {}
export type Asker =
  | { kind: 'member'; id: string; viewer: string; joined: string | null; sealId: string; keys: string[]; max: number[]; cookies: string[]; day: string }
  | { kind: 'guest'; session: string; address: string; sealId: string; keys: string[]; max: number[]; cookies: string[]; day: string };

/** An invited participant's counters: their own, then the one shared by their invite link. */
export const inviteLimits = (participant: string, invite: string) => ({ keys: [`u:${participant}`, `invite:${invite}`], max: [ARTI_LIMITS.memberPerPerson, ARTI_LIMITS.inviteLinkTotal] });
/** Which limit a refusal names: the position arti_reserve returns, 0 when the question was taken. */
export const limitCode = (kind: Asker['kind'], at: number): 'ok' | 'personal' | 'busy' | 'member' | 'shared' =>
  at === 0 ? 'ok' : kind === 'member' ? (at === 1 ? 'member' : 'shared') : at === 1 ? 'personal' : 'busy';
/** A signed-in account, a participant who joined by invite link, or a guest with an anonymous session. The page's word is never taken for it. */
export async function whoAsks(request: Request): Promise<Asker> {
  const account = await viewerId(request);
  if (account) return { kind: 'member', id: account, viewer: account, joined: null, sealId: account, keys: [`u:${account}`], max: [ARTI_LIMITS.memberPerPerson], cookies: [], day: artiDay() };
  const p = await participantByToken(cookie(request, 'atlas-return'));
  // One link can be used to join many times, so everyone who joined through it also shares one daily total.
  if (p) return { kind: 'member', id: p.id, viewer: p.id, joined: p.group, sealId: p.id, ...inviteLimits(p.id, p.invite), cookies: [], day: artiDay() };
  const secret = process.env['ATLAS_VISITOR_KEY'];
  if (!secret) throw new CounterError('visitor key missing');
  const had = cookie(request, GUEST_COOKIE), token = had && TOKEN.test(had) ? had : newToken();
  // The hosting edge sets cf-connecting-ip from the real connection. Never trust a forwarded-for value supplied by a caller. Guests with no visible address share one counter.
  const from = request.headers.get('cf-connecting-ip') || 'unknown';
  const session = (await hashToken(token)).slice(0, 40), address = (await visitorHash(secret, from)).slice(0, 40);
  return { kind: 'guest', session, address, sealId: `guest:${session}`, keys: [`g:${session}`, `ip:${address}`, 'all'], max: [ARTI_LIMITS.guestPerSession, ARTI_LIMITS.guestPerAddress, ARTI_LIMITS.guestTotal], cookies: token === had ? [] : [cookieLine(GUEST_COOKIE, token, 2)], day: artiDay() };
}
/** Questions left today. Throws when the counter cannot be read, so the caller refuses. */
export async function questionsLeft(a: Asker): Promise<{ left: number; limit: number; scope: 'personal' | 'shared' }> {
  const { data, error } = await supabaseAdmin.from('arti_usage').select('key,hits').eq('day', a.day).in('key', a.keys);
  if (error || !data) throw new CounterError('read');
  const used = new Map(data.map((r) => [r.key, r.hits]));
  return remainingQuota(a.max, a.keys.map(k => used.get(k) ?? 0));
}
/** Takes one question from today's allowance. 'ok', or which limit is used up. Throws when the counter cannot be read. */
export async function reserve(a: Asker): Promise<'ok' | 'personal' | 'busy' | 'member' | 'shared'> {
  const { data, error } = await supabaseAdmin.rpc('arti_reserve', { p_day: a.day, p_keys: a.keys, p_max: a.max });
  if (error || typeof data !== 'number') throw new CounterError('reserve');
  return limitCode(a.kind, data);
}
/** Gives the question back when Arti did not answer, so only answered questions count. */
export async function giveBack(a: Asker): Promise<void> {
  const { error } = await supabaseAdmin.rpc('arti_refund', { p_day: a.day, p_keys: a.keys });
  if (error) console.error('Arti refund failed', error.code);
}

/** Find common ground and Create a Morph share one allowance: each person's own, and one for the whole site. */
const insightKeys = (account: string) => [`i:${account}`, 'insight:all'];
/** Takes one request from today's allowance. Throws when the counter cannot be read, so the caller refuses. */
export async function reserveInsight(account: string, day = artiDay()): Promise<'ok' | 'personal' | 'busy'> {
  const { data, error } = await supabaseAdmin.rpc('arti_reserve', { p_day: day, p_keys: insightKeys(account), p_max: [ARTI_LIMITS.insightPerPerson, ARTI_LIMITS.insightTotal] });
  if (error || typeof data !== 'number') throw new CounterError('reserve');
  return data === 0 ? 'ok' : data === 1 ? 'personal' : 'busy';
}
/** Gives the request back when Arti sent nothing at all. */
export async function giveBackInsight(account: string, day = artiDay()): Promise<void> {
  const { error } = await supabaseAdmin.rpc('arti_refund', { p_day: day, p_keys: insightKeys(account) });
  if (error) console.error('Arti refund failed', error.code);
}

/** Bot protection (Cloudflare Turnstile), for guests only. Off until both keys are saved. */
export const siteKey = (): string | null => (process.env['TURNSTILE_SECRET_KEY'] && process.env['TURNSTILE_SITE_KEY']) || null;
const humanMark = (secret: string, session: string) => visitorHash(secret, `human:${session}:${artiDay()}`);
export async function isHuman(request: Request, a: Asker, token: string | undefined): Promise<boolean> {
  const key = siteKey();
  if (a.kind !== 'guest' || !key) return true;
  const seal = process.env['ARTI_SEAL_KEY'] ?? '';
  if (!seal) return false;
  const mark = await humanMark(seal, a.session);
  if (cookie(request, HUMAN_COOKIE) === mark) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret: process.env['TURNSTILE_SECRET_KEY'] ?? '', response: token });
    const ip = request.headers.get('cf-connecting-ip'); if (ip) body.set('remoteip', ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const out: unknown = await r.json();
    if (!out || typeof out !== 'object' || !('success' in out) || out.success !== true) return false;
    // A token from another site or another use of the widget is not proof for this question.
    const verdict = out as Record<string, unknown>;
    if (verdict['hostname'] !== new URL(request.url).hostname || verdict['action'] !== 'arti') return false;
  } catch { console.error('Bot check unavailable'); return false; }
  a.cookies.push(cookieLine(HUMAN_COOKIE, mark, 1));
  return true;
}
