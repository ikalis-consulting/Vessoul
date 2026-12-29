import { createFileRoute } from '@tanstack/react-router';
import { GatewayError } from '@lovable.dev/ai-gateway';
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
// Called by the Decision room's "Find common ground" and "Create a Morph" buttons.
export const Route = createFileRoute('/api/arti-insight')({staticData:{sitemap:false}, server: { handlers: { POST: async ({ request }) => {
  const { signedIn, insightRequest, buildInsight, InsightError } = await import('@/lib/arti-insight.server');
  // Each answer costs money, so only signed-in contributors may ask.
  const account = await signedIn(request);
  if (!account) return json({ error: 'Sign in to ask Arti.' }, 401);
  const parsed = insightRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid request.' }, 400);
  try { return json(await buildInsight(parsed.data, account)); }
  catch (error) {
    if (error instanceof InsightError) return json({ error: error.message }, error.status);
    console.error('Arti insight failed', error instanceof GatewayError ? error.code : 'request');
    return json({ error: 'Arti is unavailable. Try again later.' }, 503);
  }
} } } });
