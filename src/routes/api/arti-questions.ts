import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { isCounty } from '@/local/local';

const DAILY = 10;
const say = (status: number, error: string) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
// Same check as /api/arti: the account comes from the sign-in token, never from the page's word.
async function signedIn(request: Request): Promise<string | null> {
  const header = request.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const url = process.env['SUPABASE_URL'], key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (token.split('.').length !== 3 || !url || !key) return null;
  const client = createClient(url, key, { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getClaims(token);
  return error ? null : data?.claims.sub || null;
}

export const Route = createFileRoute('/api/arti-questions')({ staticData: { sitemap: false }, server: { handlers: { POST: async ({ request }) => {
  // Each draft costs money on the owner's own Anthropic key, so only signed-in accounts may ask.
  const who = await signedIn(request);
  if (!who) return say(401, 'Sign in to draft questions with Arti.');
  const parsed = z.object({ fips: z.string().max(5), topic: z.string().max(200).default('') }).safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isCounty(parsed.data.fips)) return say(400, 'Choose a county on the map first.');
  // The key stays on the server: it is read here and never returned.
  if (!process.env['ANTHROPIC_API_KEY']) return say(503, "Arti isn't set up yet.");
  // Ten requests per account per day (UTC), counted in the database so it holds across devices.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: under, error } = await supabaseAdmin.rpc('atlas_rate_ok', { p_key: `artiq:${who}`, p_window: '1 day', p_max: DAILY });
  if (error) { console.error('arti-questions limit', error.code); return say(503, "Arti isn't available right now. The ready-made questions still work."); }
  if (!under) return say(429, "You've reached today's limit for Arti.");
  const { draftQuestions, ArtiError } = await import('@/local/arti-questions.server');
  try {
    return Response.json(await draftQuestions(parsed.data.fips, parsed.data.topic), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof ArtiError) return say(503, e.message);
    console.error('arti-questions', e instanceof Error ? e.name : 'error');
    return say(503, "Arti isn't available right now. The ready-made questions still work.");
  }
} } } });
