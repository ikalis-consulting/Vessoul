import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
// Called once an hour by the scheduled job. Deletes Arti's counters, hashed addresses included, once they are 47 hours old.
export const Route = createFileRoute('/api/public/arti-cleanup')({ staticData: { sitemap: false }, server: { handlers: { POST: async ({ request }) => {
  const refused = await authenticateCronRequest(request);
  if (refused) return refused;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.rpc('arti_purge');
  if (error) { console.error('Arti cleanup failed', error.code); return Response.json({ ok: false }, { status: 500 }); }
  return Response.json({ ok: true });
} } } });
