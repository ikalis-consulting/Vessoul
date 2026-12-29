import { createServerFn } from '@tanstack/react-start';
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { recordSchemas, validatedRecord } from '@/atlas/records';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { saveRefusal, entryGroup } from '@/atlas/ownership';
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
  const { viewerId, readAtlas } = await import('./atlas.server');
  setResponseHeader('Cache-Control', 'private, no-store');
  const viewer = await viewerId(getRequest());
  const { raw, groups, organizerOf } = await readAtlas(viewer);
  return buildView(raw, groups, viewer, organizerOf) as unknown as { signedIn: boolean; groups: Record<string, { closed: boolean; shown: string | null; organizer: boolean; rounds: Record<string, { count: number; order?: { id: string; place: number; avg: number }[]; live?: { total: number; yes: number; but: number; no: number; unanswered: number } }> }> } & Record<'responses' | 'ranks' | 'options' | 'questions' | 'lists', { id: string; data: Json; mine: boolean; locked: boolean; test: boolean }[]>;
});

export const saveAtlasRecord = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    const base = z.object({ collection: z.enum(collections), id: entryId, value: z.unknown() }).parse(input);
    return { collection: base.collection, id: base.id, value: validatedRecord(base.collection, base.value) };
  })
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { ATLAS_TABLES, groupState, signalChange, refusal } = await import('./atlas.server');
    const { data: existing, error: readError } = await supabaseAdmin.from(ATLAS_TABLES[data.collection]).select('owner_id,data').eq('id', data.id).maybeSingle();
    if (readError) throw new Error('Could not check who made this entry.');
    const state = await groupState(entryGroup(data.collection, data.value ?? existing?.data));
    const why = saveRefusal(data.collection, true, existing ? { owner: existing.owner_id === context.userId ? 'me' : existing.owner_id ? 'other' : 'none', data: existing.data } : null, data.value, state);
    if (why) throw new Error(why);
    const { error } = await supabaseAdmin.rpc('save_contributor_atlas', { p_collection: data.collection, p_id: data.id, p_user: context.userId, p_data: data.value as Json });
    if (error) throw refusal(error, 'Could not save to the shared atlas.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

// Organizer actions. The database checks that the signed-in account organizes the group; the page's word is never taken for it.
export const setResultShown = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ group: groupId, round: z.string().min(1).max(1000).nullable() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal, readAtlas } = await import('./atlas.server');
    if (data.round !== null) {
      // Never show a "group" order made from one or two people's answers.
      const { raw, groups } = await readAtlas(null);
      const finished = buildView(raw, groups, null, new Set()).groups[data.group]?.rounds[data.round]?.count ?? 0;
      if (finished < MIN_RESULT) throw new Error(`A group result needs at least ${MIN_RESULT} finished rankings. This round has ${finished}.`);
    }
    // `round` is null to hide the result again; the generated type does not show that the database accepts it.
    const { error } = await supabaseAdmin.rpc('atlas_show_result', { p_group: data.group, p_actor: context.userId, p_round: data.round as string });
    if (error) throw refusal(error, 'Could not change whether the result is showing.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

export const setGroupClosed = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ group: groupId, closed: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { signalChange, refusal } = await import('./atlas.server');
    const { error } = await supabaseAdmin.rpc('atlas_close_group', { p_group: data.group, p_actor: context.userId, p_closed: data.closed });
    if (error) throw refusal(error, 'Could not close or reopen this question.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });

export const markEntryTest = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ collection: entryKind, id: entryId, test: z.boolean() }).parse(input))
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
  .inputValidator((input) => z.object({ collection: entryKind, id: entryId, email: z.string().trim().email().max(200) }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { ATLAS_TABLES, signalChange, refusal } = await import('./atlas.server');
    // Check the caller organizes this entry's group before looking anyone up, so the lookup cannot be used to test emails.
    const { data: entry, error: readError } = await supabaseAdmin.from(ATLAS_TABLES[data.collection]).select('data').eq('id', data.id).maybeSingle();
    if (readError) throw new Error('Could not read that entry.');
    const group = entryGroup(data.collection, entry?.data);
    const { data: allowed, error: roleError } = group ? await supabaseAdmin.rpc('atlas_is_organizer', { p_group: group, p_user: context.userId }) : { data: false, error: null };
    if (roleError) throw new Error('Could not check the organizer role.');
    if (!allowed) throw new Error('Only an organizer of this group can do this.');
    const { data: owner, error: lookupError } = await supabaseAdmin.rpc('atlas_user_by_email', { p_email: data.email });
    if (lookupError) throw new Error('Could not look up that account.');
    if (!owner) throw new Error('No account uses that email yet. Ask the person to sign in once, then try again.');
    const { error } = await supabaseAdmin.rpc('atlas_link_entry', { p_collection: data.collection, p_id: data.id, p_actor: context.userId, p_owner: owner });
    if (error) throw refusal(error, 'Could not link that entry.');
    await signalChange(ATLAS_CHANNEL);
    return { ok: true };
  });
