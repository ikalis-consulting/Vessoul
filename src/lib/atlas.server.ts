import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { RawAtlas, RawRow, GroupRow } from '@/atlas/view';

export const ATLAS_TABLES = { responses: 'atlas_responses', options: 'atlas_options', questions: 'atlas_questions', lists: 'atlas_lists', ranks: 'atlas_ranks' } as const;

/** The signed-in account behind a request, or null for a visitor. Never trusts an id the page sends. */
export async function viewerId(request: Request | undefined): Promise<string | null> {
  const header = request?.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const url = process.env['SUPABASE_URL'], key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (token.split('.').length !== 3 || !url || !key) return null;
  const client = createClient(url, key, { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getClaims(token);
  return !error && typeof data?.claims.sub === 'string' && data.claims.sub ? data.claims.sub : null;
}

async function pages<T>(read: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; ) {
    const { data, error } = await read(offset, offset + 499);
    if (error || !data) { console.error('Atlas load failed', error?.code); throw new Error('Could not load the shared atlas.'); }
    if (!data.length) break;
    rows.push(...data); offset += data.length;
  }
  return rows;
}

export async function readAtlas(viewer: string | null): Promise<{ raw: RawAtlas; groups: GroupRow[]; organizerOf: Set<string> }> {
  const plain = (t: 'atlas_options' | 'atlas_questions' | 'atlas_lists') => pages<RawRow>((a, b) => supabaseAdmin.from(t).select('id,data,owner_id').order('id').range(a, b));
  const marked = (t: 'atlas_responses' | 'atlas_ranks') => pages<RawRow>((a, b) => supabaseAdmin.from(t).select('id,data,owner_id,is_test').order('id').range(a, b));
  const [responses, ranks, options, questions, lists, groups, mine] = await Promise.all([
    marked('atlas_responses'), marked('atlas_ranks'), plain('atlas_options'), plain('atlas_questions'), plain('atlas_lists'),
    pages<GroupRow>((a, b) => supabaseAdmin.from('atlas_groups').select('id,closed_at,shown_round').order('id').range(a, b)),
    viewer ? pages<{ group_id: string }>((a, b) => supabaseAdmin.from('atlas_group_organizers').select('group_id').eq('user_id', viewer).order('group_id').range(a, b)) : Promise.resolve([]),
  ]);
  return { raw: { responses, ranks, options, questions, lists }, groups, organizerOf: new Set(mine.map((m) => m.group_id)) };
}

export async function groupState(groupId: string | null): Promise<{ closed: boolean; shown: string | null }> {
  if (!groupId) return { closed: false, shown: null };
  const { data, error } = await supabaseAdmin.from('atlas_groups').select('closed_at,shown_round').eq('id', groupId).maybeSingle();
  if (error) throw new Error('Could not check the group.');
  return { closed: !!data?.closed_at, shown: data?.shown_round ?? null };
}

/** Tells open atlases to reload. The signal carries no entry content. */
export async function signalChange(channelName: string): Promise<void> {
  const channel = supabaseAdmin.channel(channelName);
  try { await channel.httpSend('changed', {}); } catch { console.error('Atlas change signal failed'); } finally { void supabaseAdmin.removeChannel(channel); }
}

// The database words its refusals for the person, so they can be passed on. Anything else stays generic.
const RULES = /^(Only an organizer|Only the person|This question is closed|The group result is showing|A ranking cannot|A Live-With answer|An entry cannot|This entry already|Older entries are locked|Entry does not exist|No account)/;
export function refusal(error: { message?: string; code?: string }, fallback: string): Error {
  const message = error.message ?? '';
  if (RULES.test(message)) return new Error(message.endsWith('.') ? message : `${message}.`);
  console.error('Atlas change failed', error.code);
  return new Error(fallback);
}
