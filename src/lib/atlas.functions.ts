import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { recordSchemas, validatedRecord } from '@/atlas/records';
import type { Json } from '@/integrations/supabase/types';

const collections = Object.keys(recordSchemas) as [keyof typeof recordSchemas, ...(keyof typeof recordSchemas)[]];
const tables = {responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const ATLAS_CHANNEL = 'atlas-changes';

// The atlas is a shared public board, so visitors may read and save entries without signing in.
// Visitors have no direct access to the atlas tables: every read and save goes through these
// server functions, and every save is checked against the atlas's record shapes before it is stored.
export const loadAtlas = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const out: Record<string, { id: string; data: Json }[]> = {};
  for (const key of collections) {
    const rows: { id: string; data: Json }[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await supabaseAdmin.from(tables[key]).select('id,data').order('id').range(offset, offset + 499);
      if (error) { console.error('Atlas load failed', error.code); throw new Error('Could not load the shared atlas.'); }
      if (!data.length) break;
      for (const row of data) rows.push({ id: row.id, data: row.data });
      offset += data.length;
    }
    out[key] = rows;
  }
  return out as Record<keyof typeof tables, { id: string; data: Json }[]>;
});

export const saveAtlasRecord = createServerFn({ method: 'POST' })
  .inputValidator((input) => {
    const base = z.object({ collection: z.enum(collections), id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/), value: z.unknown() }).parse(input);
    return { collection: base.collection, id: base.id, value: validatedRecord(base.collection, base.value) };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from(tables[data.collection]).upsert({ id: data.id, data: data.value as never });
    if (error) { console.error('Atlas save failed', error.code); throw new Error('Could not save to the shared atlas.'); }
    // Tell open atlases to reload; the signal carries no entry content.
    const channel = supabaseAdmin.channel(ATLAS_CHANNEL);
    try { await channel.httpSend('changed', {}); } catch { console.error('Atlas change signal failed'); } finally { void supabaseAdmin.removeChannel(channel); }
    return { ok: true };
  });
