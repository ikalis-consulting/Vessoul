import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { recordSchemas, validatedRecord } from '@/atlas/records';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canSaveEntry } from '@/atlas/ownership';
import type { Json } from '@/integrations/supabase/types';

const collections = Object.keys(recordSchemas) as [keyof typeof recordSchemas, ...(keyof typeof recordSchemas)[]];
const tables = {responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const ATLAS_CHANNEL = 'atlas-changes';

// The atlas is a shared public board, so visitors may read without signing in; saves require a verified account.
// Visitors have no direct access to the atlas tables: every read and save goes through these
// server functions, and every save is checked against the atlas's record shapes before it is stored.
export const loadAtlas = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const out: Record<string, { id: string; data: Json; owner_id: string | null }[]> = {};
  for (const key of collections) {
    const rows: { id: string; data: Json; owner_id: string | null }[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await supabaseAdmin.from(tables[key]).select('id,data,owner_id').order('id').range(offset, offset + 499);
      if (error) { console.error('Atlas load failed', error.code); throw new Error('Could not load the shared atlas.'); }
      if (!data.length) break;
      for (const row of data) rows.push({ id: row.id, data: row.data, owner_id: row.owner_id });
      offset += data.length;
    }
    out[key] = rows;
  }
  return out as Record<keyof typeof tables, { id: string; data: Json; owner_id: string | null }[]>;
});

export const saveAtlasRecord = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    const base = z.object({ collection: z.enum(collections), id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/), value: z.unknown() }).parse(input);
    return { collection: base.collection, id: base.id, value: validatedRecord(base.collection, base.value) };
  })
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: existing, error: readError } = await supabaseAdmin.from(tables[data.collection]).select('owner_id,data').eq('id', data.id).maybeSingle();
    if (readError) throw new Error('Could not check entry ownership.');
    if (!canSaveEntry(data.collection, context.userId, existing, data.value)) throw new Error('This entry is locked or belongs to another contributor.');
    const { error } = await supabaseAdmin.rpc('save_contributor_atlas', { p_collection: data.collection, p_id: data.id, p_user: context.userId, p_data: data.value as Json });
    if (error) { console.error('Atlas save failed', error.code); throw new Error('Could not save to the shared atlas.'); }
    // Tell open atlases to reload; the signal carries no entry content.
    const channel = supabaseAdmin.channel(ATLAS_CHANNEL);
    try { await channel.httpSend('changed', {}); } catch { console.error('Atlas change signal failed'); } finally { void supabaseAdmin.removeChannel(channel); }
    return { ok: true, ownerId: existing?.owner_id ?? context.userId };
  });
