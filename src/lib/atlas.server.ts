import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { RawAtlas, RawRow, GroupRow } from '@/atlas/view';
import type { Category } from '@/atlas/records';
import { currentParticipant } from './atlas-join.server';
import { entryGroup, inviteOnly } from '@/atlas/ownership';
import { ranked } from '@/atlas/view';
import { accountHash, accountPrefix } from '@/atlas/tokens';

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

export type Viewer = { id: string; kind: 'account' } | { id: string; kind: 'participant'; group: string; name: string; role: string };
/** The person behind a request: a signed-in account, or a participant who joined by invite link. Null for a visitor. */
export async function whoIs(request: Request | undefined): Promise<Viewer | null> {
  const account = await viewerId(request);
  if (account) return { id: account, kind: 'account' };
  const p = await currentParticipant();
  return p ? { id: p.id, kind: 'participant', group: p.group, name: p.name, role: p.role } : null;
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

export async function readAtlas(viewer: string | null): Promise<{ raw: RawAtlas; groups: GroupRow[]; organizerOf: Set<string>; invitedTo: string[] }> {
  const plain = (t: 'atlas_options' | 'atlas_questions' | 'atlas_lists') => pages<RawRow>((a, b) => supabaseAdmin.from(t).select('id,data,owner_id').order('id').range(a, b));
  const marked = (t: 'atlas_responses' | 'atlas_ranks') => pages<RawRow>((a, b) => supabaseAdmin.from(t).select('id,data,owner_id,is_test,offered_to').order('id').range(a, b));
  const prefix = viewer ? await accountPrefix(viewer) : '';
  const [responses, ranks, options, questions, lists, states, shown, mine, invited] = await Promise.all([
    marked('atlas_responses'), marked('atlas_ranks'), plain('atlas_options'), plain('atlas_questions'), plain('atlas_lists'),
    pages<{ id: string; closed_at: string | null }>((a, b) => supabaseAdmin.from('atlas_groups').select('id,closed_at').order('id').range(a, b)),
    pages<{ group_id: string; round: string }>((a, b) => supabaseAdmin.from('atlas_shown_rounds').select('group_id,round').order('group_id').order('round').range(a, b)),
    viewer ? pages<{ group_id: string }>((a, b) => supabaseAdmin.from('atlas_group_organizers').select('group_id').eq('user_id', viewer).order('group_id').range(a, b)) : Promise.resolve([]),
    prefix ? pages<{ group_id: string }>((a, b) => supabaseAdmin.from('atlas_participants').select('group_id').like('return_hash', `${prefix}%`).order('id').range(a, b)) : Promise.resolve([]),
  ]);
  const byId = new Map<string, GroupRow>(states.map((g) => [g.id, { id: g.id, closed_at: g.closed_at, shown: [] }]));
  for (const s of shown) { const g = byId.get(s.group_id) ?? { id: s.group_id, closed_at: null, shown: [] }; g.shown.push(s.round); byId.set(s.group_id, g); }
  const groups = [...byId.values()];
  return { raw: { responses, ranks, options, questions, lists }, groups, organizerOf: new Set(mine.map((m) => m.group_id)), invitedTo: invited.map((m) => m.group_id) };
}

/** Whether this account organizes the group, and whether it opened one of the group's invite links. */
export async function standing(account: string, group: string): Promise<{ organizer: boolean; invited: boolean }> {
  const [organizer, invited] = await Promise.all([
    supabaseAdmin.rpc('atlas_is_organizer', { p_group: group, p_user: account }),
    supabaseAdmin.from('atlas_participants').select('id').eq('return_hash', await accountHash(account, group)).eq('group_id', group).limit(1),
  ]);
  if (organizer.error || invited.error) throw new Error('Could not check who takes part in this group.');
  return { organizer: !!organizer.data, invited: invited.data.length > 0 };
}

/** The group an invite link opens, or null when the link is unknown, switched off, or was made by someone who no longer organizes that group. */
export async function liveInvite(tokenHash: string): Promise<string | null> {
  const { data: invite, error } = await supabaseAdmin.from('atlas_invites').select('group_id,revoked_at,created_by').eq('token_hash', tokenHash).maybeSingle();
  if (error) throw new Error('Could not check that invite link.');
  if (!invite || invite.revoked_at) return null;
  const { data: still, error: roleError } = await supabaseAdmin.rpc('atlas_is_organizer', { p_group: invite.group_id, p_user: invite.created_by });
  if (roleError) throw new Error('Could not check that invite link.');
  return still ? invite.group_id : null;
}

/** Whether this account finished a ranking of a question that is open to everyone. With `round`, only that round counts. */
export async function rankedIn(account: string, group: string, round?: string): Promise<boolean> {
  if (inviteOnly(group) || !group.startsWith('room:')) return false;
  const { data, error } = await supabaseAdmin.from('atlas_responses').select('data').eq('owner_id', account).eq('is_test', false).eq('data->>q', group.slice(5)).limit(1000);
  if (error) throw new Error('Could not check your earlier entries.');
  return data.some((r) => { const set = (r.data as { set?: unknown } | null)?.set; return entryGroup('responses', r.data) === group && typeof set === 'string' && (!round || set === round) && !!ranked('responses', r.data, set); });
}

/** The options a group has added to a question, by id. */
export async function addedOptions(group: string | null): Promise<string[]> {
  if (!group?.startsWith('room:')) return [];
  const { data, error } = await supabaseAdmin.from('atlas_options').select('id').eq('data->>q', group.slice(5)).order('id').limit(1000);
  if (error) throw new Error('Could not check the options.');
  return data.map((r) => r.id);
}

export async function groupState(groupId: string | null): Promise<{ closed: boolean; shown: string[] }> {
  if (!groupId) return { closed: false, shown: [] };
  const [state, rounds] = await Promise.all([
    supabaseAdmin.from('atlas_groups').select('closed_at').eq('id', groupId).maybeSingle(),
    supabaseAdmin.from('atlas_shown_rounds').select('round').eq('group_id', groupId).limit(1000),
  ]);
  if (state.error || rounds.error) throw new Error('Could not check the group.');
  return { closed: !!state.data?.closed_at, shown: rounds.data.map((r) => r.round) };
}

/** Whether this person may save again now. Throws when the counter cannot be read, so nothing is saved without a limit. */
export async function maySave(who: Viewer): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc('atlas_rate_ok', { p_key: `save:${who.id}`, p_window: '1 minute', p_max: who.kind === 'participant' ? 40 : 120 });
  if (error || typeof data !== 'boolean') { console.error('Save counter unavailable', error?.code); throw new Error('Saving is not available right now. Nothing was changed. Try again in a minute.'); }
  return data;
}

/** Rankings by other people that use the words in this option, question or board. Test entries count too: the words were still ranked. */
export async function rankedByOthers(collection: Category, id: string, saver: string): Promise<unknown[]> {
  const others = `owner_id.is.null,owner_id.neq.${saver}`;
  // One match is enough for an option or a question. A board needs every ranking, because each may use different options.
  if (collection === 'options' || collection === 'questions') {
    const uses = collection === 'options' ? { order: [id] } : { q: `u-${id}` };
    const { data, error } = await supabaseAdmin.from('atlas_responses').select('data').contains('data', uses).or(others).limit(1);
    if (error) throw new Error('Could not check who has ranked this.');
    return data.map((r) => r.data);
  }
  if (collection === 'lists') return (await pages<{ data: unknown }>((a, b) => supabaseAdmin.from('atlas_ranks').select('data').contains('data', { list: id }).or(others).order('id').range(a, b))).map((r) => r.data);
  return [];
}

/** Tells open atlases to reload. The signal carries no entry content. */
export async function signalChange(channelName: string): Promise<void> {
  const channel = supabaseAdmin.channel(channelName);
  try { await channel.httpSend('changed', {}); } catch { console.error('Atlas change signal failed'); } finally { void supabaseAdmin.removeChannel(channel); }
}

// The database words its refusals for the person, so they can be passed on. Anything else stays generic.
const RULES = /^(Only an organizer|Only the person|This question is closed|The group result is showing|A ranking cannot|A Live-With answer|An entry cannot|An organizer cannot|This entry already|Older entries are locked|Entry does not exist|No account|You can save only|You have already|This invite link|Too many people|That return link|Type a name|This question is invite only|Only people taking part|An option cannot|Six options is|The options changed|Someone has already|Write an owner response|Show and reload the current Decision Review|This condition changed|Write a response before saving)/;
export function refusal(error: { message?: string; code?: string }, fallback: string): Error {
  const message = error.message ?? '';
  if (RULES.test(message)) return new Error(message.endsWith('.') ? message : `${message}.`);
  console.error('Atlas change failed', error.code);
  return new Error(fallback);
}
