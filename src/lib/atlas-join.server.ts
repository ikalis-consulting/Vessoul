import { getCookie, setCookie, deleteCookie, getRequestIP, getRequestHeader } from '@tanstack/react-start/server';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { TOKEN, hashToken, visitorHash } from '@/atlas/tokens';

// A participant has no account. Their return link is their only proof, kept on their device in a cookie
// page scripts cannot read. The preview runs in a frame, so the cookie must be None + Partitioned to survive there.
const RETURN_COOKIE = 'atlas-return';
const COOKIE = { httpOnly: true, secure: true, sameSite: 'none' as const, partitioned: true, path: '/' };
export type Participant = { id: string; group: string; invite: string; name: string; role: string };

export async function participantByToken(token: string | undefined): Promise<Participant | null> {
  if (!token || !TOKEN.test(token)) return null;
  const { data, error } = await supabaseAdmin.from('atlas_participants').select('id,group_id,invite_id,name,role').eq('return_hash', await hashToken(token)).maybeSingle();
  if (error) throw new Error('Could not check your return link.');
  return data ? { id: data.id, group: data.group_id, invite: data.invite_id, name: data.name, role: data.role } : null;
}
export const returnToken = (): string | undefined => getCookie(RETURN_COOKIE);
export const currentParticipant = (): Promise<Participant | null> => participantByToken(returnToken());
export function remember(token: string): void { setCookie(RETURN_COOKIE, token, { ...COOKIE, maxAge: 60 * 60 * 24 * 180 }); }
export function forget(): void { deleteCookie(RETURN_COOKIE, COOKIE); }

/** Who is joining, for the speed limit only. Null (no limit) when the address or the key is unavailable. */
export async function visitorKey(): Promise<string | null> {
  // The hosting edge sets cf-connecting-ip from the real connection; a forwarded-for header a caller can type is only the fallback.
  const secret = process.env['ATLAS_VISITOR_KEY'], address = getRequestHeader('cf-connecting-ip') || getRequestIP({ xForwardedFor: true });
  return secret && address ? visitorHash(secret, address) : null;
}
