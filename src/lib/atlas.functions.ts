import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { recordSchemas, validatedRecord } from '@/atlas/records';

const collections = Object.keys(recordSchemas) as [keyof typeof recordSchemas, ...(keyof typeof recordSchemas)[]];
const tables = {responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;

// The atlas is a shared public board, so visitors may save entries without signing in.
// Every save is checked against the atlas's record shapes here, on the server, before it is stored.
export const saveAtlasRecord = createServerFn({ method: 'POST' })
  .inputValidator((input) => {
    const base = z.object({ collection: z.enum(collections), id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/), value: z.unknown() }).parse(input);
    return { collection: base.collection, id: base.id, value: validatedRecord(base.collection, base.value) };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from(tables[data.collection]).upsert({ id: data.id, data: data.value as never });
    if (error) { console.error('Atlas save failed', error.code); throw new Error('Could not save to the shared atlas.'); }
    return { ok: true };
  });
