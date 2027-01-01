import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { recordSchemas, validatedRecord } from '@/atlas/records';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { saveRefusal, entryGroup, alreadyRanked, wordsLocked, governs, inviteOnly, realRound } from '@/atlas/ownership';
import { TOKEN, newToken, hashToken, accountHash } from '@/atlas/tokens';
import { buildView, MIN_RESULT } from '@/atlas/view';
import type { Json } from '@/integrations/supabase/types';

const collections = Object.keys(recordSchemas) as [keyof typeof recordSchemas, ...(keyof typeof recordSchemas)[]];
export const ATLAS_CHANNEL = 'atlas-changes';
const entryId = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/);
const groupId = z.string().regex(/^(rank|room):[A-Za-z0-9_-]{1,100}$/);
const entryKind = z.enum(['ranks', 'responses']);

// Nobody reads the atlas tables directly. This decides what each reader is sent:
// visitors get totals only, a signed-in person gets their own entries plus other people's once the group
// result is showing, and an organizer gets every entry in their own group. Account ids are never sent.
export const loadAtlas = createServerFn({ method: 'GET' }).handler(async () => {
  const { whoIs, readAtlas } = await import('./atlas.server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const who = await whoIs(getRequest());
  const { raw, groups, organizerOf, invitedTo } = await readAtlas(who?.kind === 'account' ? who.id : null);
  const me = !who ? null : who.kind === 'account' ? { kind: 'account' as const } : { kind: 'participant' as const, name: who.name, role: who.role, group: who.group };
  const view = buildView(raw, groups, who?.id ?? null, organizerOf, who?.kind === 'participant' ? who.group : invitedTo);
  return { ...view, me } as unknown as { signedIn: boolean; offers: { collection: 'responses' | 'ranks'; id: string; who: string }[]; me: { kind: 'account' } | { kind: 'participant'; name: string; role: string; group: string } | null; groups: Record<string, { closed: boolean; shown: string[]; organizer: boolean; member: boolean; rounds: Record<string, { count: number; full?: boolean; order?: { id: string; place: number; avg: number }[]; live?: { total: number; yes: number; but: number; no: number; unanswered: number } }> }> } & Record<'responses' | 'ranks' | 'options' | 'questions' | 'lists', { id: string; data: Json; mine: boolean; locked: boolean; test: boolean; alias?: number; name?: string }[]>;
});

// Saving is open to a signed-in account or to a participant who joined by invite link. The page's word is never taken for who that is.
export const saveAtlasRecord = createServerFn({ method: 'POST' })
  .validator((input) => {
    const base = z.object({ collection: z.enum(collections), id: entryId, value: z.unknown() }).parse(input);
    return { collection: base.collection, id: base.id, value: validatedRecord(base.collection, base.value) };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { ATLAS_TABLES, groupState, signalChange, refusal, whoIs, maySave, rankedByOthers, standing, rankedIn, addedOptions } = await import('./atlas.server');
    const who = await whoIs(getRequest());
    if (!who) throw new Error('Join or sign in to add or change entries.');
    const joined = who.kind === 'participant';
    // A speed bump, not real protection: it slows one person or script flooding the atlas with entries.
    if (!(await maySave(who))) throw new Error('You are saving very quickly. Wait a minute and try again.');
    const table = ATLAS_TABLES[data.collection];
    const { data: existing, error: readError } = await supabaseAdmin.from(table).select('owner_id,data').eq('id', data.id).maybeSingle();
    if (readError) throw new Error('Could not check who made this entry.');
    // A participant's entries carry the name they joined with, so one person cannot post under several names.
    let value = data.value;
    if (joined && value && (data.collection === 'ranks' || data.collection === 'responses')) value = validatedRecord(data.collection, { ...value, who: who.name });
    const group = governs(data.collection, data.id, value ?? existing?.data);
    const state = await groupState(group);
    // One ranking each, whoever is saving: an account that picks a new entry id each time must not count twice in a group result.
    let limits: { joined?: string; already?: boolean; organizer?: boolean; member?: boolean; added?: number } = joined ? { joined: who.group } : {};
    if (value && (data.collection === 'ranks' || data.collection === 'responses')) {
      const field = data.collection === 'ranks' ? 'data->>list' : 'data->>q';
      const inGroup = (value as Record<string, unknown>)[data.collection === 'ranks' ? 'list' : 'q'];
      const { data: own, error: ownError } = typeof inGroup === 'string' ? await supabaseAdmin.from(ATLAS_TABLES[data.collection]).select('id,data').eq('owner_id', who.id).eq(field, inGroup).order('id').limit(1000) : { data: [], error: null };
      if (ownError) throw new Error('Could not check your earlier entries.');
      limits = { ...limits, already: alreadyRanked(data.collection, data.id, value, own) };
    }
    const isOption = data.collection === 'options';
    if (!joined && group && (isOption || data.collection === 'lists' || inviteOnly(group))) {
      const { organizer, invited } = await standing(who.id, group);
      limits = { ...limits, organizer, member: organizer || invited || (isOption && (await rankedIn(who.id, group))) };
    }
    const added = isOption || data.collection === 'responses' ? await addedOptions(group) : [];
    if (isOption) limits = { ...limits, added: added.filter((x) => x !== data.id).length };
    const why = saveRefusal(data.collection, true, existing ? { owner: existing.owner_id === who.id ? 'me' : existing.owner_id ? 'other' : 'none', data: existing.data } : null, value, { ...state, ...limits });
    if (why) throw new Error(why);
    // A ranking must be of options the question really has, so a made-up round cannot stand in for taking part.
    if (data.collection === 'responses' && value && (value as { set?: unknown }).set !== (existing?.data as { set?: unknown } | null | undefined)?.set && !realRound(value, added)) throw new Error('The options changed. Reload the page, then rank again.');
    // Once someone else has ranked these words, an answer to them must keep meaning what it meant.
    const reworded = wordsLocked(data.collection, data.id, existing?.data ?? null, value, await rankedByOthers(data.collection, data.id, who.id));
    if (reworded) throw new Error(reworded);
    const { error } = await supabaseAdmin.rpc('save_contributor_atlas', { p_collection: data.collection, p_id: data.id, p_user: who.id, p_data: value as Json });
    if (error) throw refusal(error, 'Could not save to the shared atlas.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

// Organizer actions. The database checks that the signed-in account organizes the group; the page's word is never taken for it.
export const setResultShown = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ group: groupId, round: z.string().min(1).max(1000), shown: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal, readAtlas } = await import('./atlas.server');
    const args = { p_group: data.group, p_actor: context.userId, p_round: data.round };
    if (data.shown) {
      // Never show a "group" order made from one or two people's answers.
      // The organizer check comes first, so the count below cannot tell a stranger how many people took part.
      const { data: allowed, error: roleError } = await supabaseAdmin.rpc('atlas_is_organizer', { p_group: data.group, p_user: context.userId });
      if (roleError) throw new Error('Could not check the organizer role.');
      if (!allowed) throw new Error('Only an organizer of this group can do this.');
      const { raw, groups } = await readAtlas(null);
      const finished = buildView(raw, groups, context.userId, new Set([data.group])).groups[data.group]?.rounds[data.round]?.count ?? 0;
      if (finished < MIN_RESULT) throw new Error(`A group result needs at least ${MIN_RESULT} finished rankings. This round has ${finished}.`);
    }
    const { error } = data.shown ? await supabaseAdmin.rpc('atlas_show_result', args) : await supabaseAdmin.rpc('atlas_hide_result', args);
    if (error) throw refusal(error, 'Could not change whether the result is showing.');
    if (data.shown && data.group.startsWith('room:')) {
      const { reviewContext, syncDecisionReview } = await import('./atlas-review.server');
      await syncDecisionReview(await reviewContext({kind:'account',id:context.userId}, data.group, true), true);
    }
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

export const setGroupClosed = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ group: groupId, closed: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal } = await import('./atlas.server');
    if (data.closed && data.group.startsWith('room:')) {
      const { reviewContext, syncDecisionReview } = await import('./atlas-review.server');
      await syncDecisionReview(await reviewContext({kind:'account',id:context.userId}, data.group, true));
    }
    const { error } = await supabaseAdmin.rpc('atlas_close_group', { p_group: data.group, p_actor: context.userId, p_closed: data.closed });
    if (error) throw refusal(error, 'Could not close or reopen this question.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

export const markEntryTest = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ collection: entryKind, id: entryId, test: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal } = await import('./atlas.server');
    const { error } = await supabaseAdmin.rpc('atlas_mark_test', { p_collection: data.collection, p_id: data.id, p_actor: context.userId, p_test: data.test });
    if (error) throw refusal(error, 'Could not change the test mark.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

export const linkOldEntry = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ collection: entryKind, id: entryId, email: z.string().trim().email().max(200) }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { ATLAS_TABLES, signalChange } = await import('./atlas.server');
    // Check the caller organizes this entry's group before looking anyone up, so the lookup cannot be used to test emails.
    const { data: entry, error: readError } = await supabaseAdmin.from(ATLAS_TABLES[data.collection]).select('data,owner_id').eq('id', data.id).maybeSingle();
    if (readError) throw new Error('Could not read that entry.');
    const group = entryGroup(data.collection, entry?.data);
    const { data: allowed, error: roleError } = group ? await supabaseAdmin.rpc('atlas_is_organizer', { p_group: group, p_user: context.userId }) : { data: false, error: null };
    if (roleError) throw new Error('Could not check the organizer role.');
    if (!allowed) throw new Error('Only an organizer of this group can do this.');
    // Refusals that do not depend on the address come before the lookup.
    if (entry?.owner_id) throw new Error('This entry already belongs to an account.');
    const { data: owner, error: lookupError } = await supabaseAdmin.rpc('atlas_user_by_email', { p_email: data.email });
    if (lookupError) throw new Error('Could not look up that account.');
    // The answer is the same whether or not an account uses that address, so an organizer cannot use this to learn who has an account.
    // An organizer naming their own address learns nothing new, so that refusal stays.
    if (owner === context.userId) throw new Error('An organizer cannot link an entry to their own account.');
    // The page refresh signal is sent either way, so it cannot be watched for the answer.
    if (!owner) { await signalChange(ATLAS_CHANNEL); return { ok: true }; }
    // The person named must confirm the entry is theirs before it becomes theirs.
    const { error } = await supabaseAdmin.rpc('atlas_link_entry', { p_collection: data.collection, p_id: data.id, p_actor: context.userId, p_owner: owner });
    if (error) console.error('Entry link failed', error.code);
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

// The account an old entry was offered to says whether it is theirs. Nobody else can answer for them.
export const answerEntryOffer = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ collection: entryKind, id: entryId, accept: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal } = await import('./atlas.server');
    const { error } = await supabaseAdmin.rpc('atlas_answer_offer', { p_collection: data.collection, p_id: data.id, p_user: context.userId, p_accept: data.accept });
    if (error) throw refusal(error, 'Could not record your answer.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

// ---- Joining without an email -------------------------------------------------------------------
// Invite links and return links are random keys; the database holds only their hashes.
const token = z.string().regex(TOKEN);

export const createInvite = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ group: groupId }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { refusal } = await import('./atlas.server');
    const key = newToken();
    const { error } = await supabaseAdmin.rpc('atlas_create_invite', { p_group: data.group, p_actor: context.userId, p_token_hash: await hashToken(key) });
    if (error) throw refusal(error, 'Could not create an invite link.');
    // Sent once, to the organizer who made it. It cannot be shown again.
    return { token: key };
  });

export const listInvites = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ group: groupId }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: allowed } = await supabaseAdmin.rpc('atlas_is_organizer', { p_group: data.group, p_user: context.userId });
    if (!allowed) throw new Error('Only an organizer of this group can do this.');
    const [invites, people] = await Promise.all([
      supabaseAdmin.from('atlas_invites').select('id,created_at,revoked_at').eq('group_id', data.group).order('created_at', { ascending: false }).limit(50),
      supabaseAdmin.from('atlas_participants').select('invite_id').eq('group_id', data.group).limit(1000),
    ]);
    if (invites.error || people.error) throw new Error('Could not read the invite links.');
    return invites.data.map((i) => ({ id: i.id, createdAt: i.created_at, active: !i.revoked_at, joined: people.data.filter((p) => p.invite_id === i.id).length }));
  });

export const revokeInvite = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { refusal } = await import('./atlas.server');
    const { error } = await supabaseAdmin.rpc('atlas_revoke_invite', { p_invite: data.id, p_actor: context.userId });
    if (error) throw refusal(error, 'Could not switch off that invite link.');
    return { ok: true };
  });

/** Which group an invite link opens, so the join form can name the question. Null when the link is unknown or switched off. */
export const inviteInfo = createServerFn({ method: 'POST' })
  .validator((input) => z.object({ token: z.string().max(100) }).parse(input))
  .handler(async ({ data }) => {
    if (!TOKEN.test(data.token)) return { group: null };
    const { liveInvite } = await import('./atlas.server');
    return { group: await liveInvite(await hashToken(data.token)) };
  });

export const joinGroup = createServerFn({ method: 'POST' })
  .validator((input) => z.object({ token, name: z.string().trim().min(1).max(30), role: z.string().trim().max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { refusal, signalChange, liveInvite } = await import('./atlas.server');
    const { remember, visitorKey } = await import('./atlas-join.server');
    // A link stops working when the organizer who made it no longer organizes the group.
    if (!(await liveInvite(await hashToken(data.token)))) throw new Error('This invite link is not active.');
    const key = newToken();
    const visitor = await visitorKey();
    // The generated type marks the visitor as required; the database accepts none and then skips the speed limit.
    const { data: id, error } = await supabaseAdmin.rpc('atlas_join', { p_token_hash: await hashToken(data.token), p_name: data.name, p_role: data.role, p_return_hash: await hashToken(key), p_visitor: visitor as string });
    if (error || !id) throw refusal(error ?? {}, 'Could not join. Try again.');
    const { data: person } = await supabaseAdmin.from('atlas_participants').select('group_id').eq('id', id).maybeSingle();
    remember(key);
    await signalChange(ATLAS_CHANNEL);
    // The return link is sent once, to the person it belongs to.
    return { returnToken: key, group: person?.group_id ?? '' };
  });

/** A signed-in account opens an invite link. Their entries stay under their account, so there is no return link to keep. */
export const joinWithAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({ token }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { refusal, signalChange, standing, liveInvite } = await import('./atlas.server');
    const { visitorKey } = await import('./atlas-join.server');
    // A link stops working when the organizer who made it no longer organizes the group.
    const group = await liveInvite(await hashToken(data.token));
    if (!group) throw new Error('This invite link is not active.');
    const now = await standing(context.userId, group);
    if (now.organizer || now.invited) return { group };
    const visitor = await visitorKey();
    const { error } = await supabaseAdmin.rpc('atlas_join', { p_token_hash: await hashToken(data.token), p_name: 'Signed-in person', p_role: '', p_return_hash: await accountHash(context.userId, group), p_visitor: visitor as string });
    // Two taps at once: the second finds the first one's row already there.
    if (error && error.code !== '23505') throw refusal(error, 'Could not join. Try again.');
    await signalChange(ATLAS_CHANNEL);
    return { group };
  });

export const openReturnLink = createServerFn({ method: 'POST' })
  .validator((input) => z.object({ token: z.string().max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { participantByToken, remember } = await import('./atlas-join.server');
    const person = await participantByToken(data.token);
    if (!person) throw new Error('That return link is no longer valid. It may have been replaced, or the answers were deleted.');
    remember(data.token);
    return { group: person.group, name: person.name };
  });

export const replaceReturnLink = createServerFn({ method: 'POST' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { refusal } = await import('./atlas.server');
  const { returnToken, participantByToken, remember } = await import('./atlas-join.server');
  const old = returnToken();
  if (!(await participantByToken(old)) || !old) throw new Error('Join first. Only the person a return link belongs to can replace it.');
  const key = newToken();
  const { error } = await supabaseAdmin.rpc('atlas_replace_return', { p_old_hash: await hashToken(old), p_new_hash: await hashToken(key) });
  if (error) throw refusal(error, 'Could not replace the return link.');
  remember(key);
  return { returnToken: key };
});

export const deleteMyAnswers = createServerFn({ method: 'POST' })
  .validator((input) => z.object({ confirm: z.literal(true) }).parse(input))
  .handler(async () => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { refusal, signalChange } = await import('./atlas.server');
    const { returnToken, participantByToken, forget } = await import('./atlas-join.server');
    const key = returnToken();
    if (!(await participantByToken(key)) || !key) throw new Error('There is nothing to delete: this device has not joined a group.');
    const { data: removed, error } = await supabaseAdmin.rpc('atlas_delete_my_answers', { p_return_hash: await hashToken(key) });
    if (error) throw refusal(error, 'Could not delete your answers. Nothing was removed.');
    forget();
    await signalChange(ATLAS_CHANNEL);
    return { removed: removed ?? 0 };
  });

/** Forgets the participant on this device only. Their answers stay; the return link still works. */
export const leaveDevice = createServerFn({ method: 'POST' }).handler(async () => {
  const { forget } = await import('./atlas-join.server');
  forget();
  return { ok: true };
});

// Decision Review uses the same per-round visibility boundary as the shared atlas.
export const loadDecisionReview = createServerFn({ method: 'POST' })
  .validator((input) => z.object({group:z.string().regex(/^room:[A-Za-z0-9_-]{1,100}$/)}).parse(input))
  .handler(async ({data}) => {
    setResponseHeader('Cache-Control','private, no-store');
    const {whoIs}=await import('./atlas.server');
    const who=await whoIs(getRequest());
    if(!who)throw new Error('Join or sign in to read Decision Review.');
    const {readDecisionReview}=await import('./atlas-review.server');
    return readDecisionReview(who,data.group);
  });
export const saveOwnerResponse = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input) => z.object({group:z.string().regex(/^room:[A-Za-z0-9_-]{1,100}$/),answer:z.string().uuid(),reply:z.string().trim().min(1).max(1500),revision:z.string().max(700)}).parse(input))
  .handler(async ({data,context}) => {
    const {reviewContext}=await import('./atlas-review.server');
    await reviewContext({kind:'account',id:context.userId},data.group,true);
    const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
    const {data:answer,error:readError}=await supabaseAdmin.from('atlas_review_answers').select('snapshot_id').eq('id',data.answer).maybeSingle();
    const {data:snapshot,error:snapshotError}=answer?await supabaseAdmin.from('atlas_review_snapshots').select('group_id').eq('id',answer.snapshot_id).maybeSingle():{data:null,error:null};
    if(readError||snapshotError||snapshot?.group_id!==data.group)throw new Error('This condition is not in this group. Reload the review.');
    const {error}=await supabaseAdmin.rpc('atlas_review_reply',{p_answer:data.answer,p_actor:context.userId,p_reply:data.reply,p_revision:data.revision});
    const {refusal,signalChange}=await import('./atlas.server');
    if(error)throw refusal(error,'Could not save the owner response. Your draft is safe. Try again.');
    await signalChange(ATLAS_CHANNEL);
    return {ok:true};
  });
