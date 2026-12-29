// Runs the real save function on the server side, with only the database replaced.
import { beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({ maySave: vi.fn(), rankedByOthers: vi.fn(), saved: vi.fn() }));
const mine = "00000000-0000-4000-8000-000000000001";
const option = { q: "pa-2", l: "Free parking", from: ["a"] };

vi.mock("@tanstack/react-start", () => {
  // Keeps each function's own check and handler, and leaves out the network between page and server.
  const make = (check: (x: unknown) => unknown = (x) => x) => ({
    middleware: () => make(check),
    inputValidator: (f: (x: unknown) => unknown) => make(f),
    handler: (run: (x: unknown) => unknown) => (x: { data: unknown }) =>
      run({ data: check(x?.data) }),
  });
  return { createServerFn: () => make(), createMiddleware: () => ({ server: () => ({}) }) };
});
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => undefined,
  setResponseHeader: () => {},
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => {
  const row = { data: { owner_id: mine, data: option }, error: null };
  const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve(row) };
  return { supabaseAdmin: { from: () => q, rpc: server.saved } };
});
vi.mock("@/lib/atlas.server", () => ({
  ATLAS_TABLES: { options: "atlas_options" },
  whoIs: () => Promise.resolve({ id: mine, kind: "account" }),
  groupState: () => Promise.resolve({ closed: false, shown: [] }),
  signalChange: () => Promise.resolve(),
  refusal: () => new Error("refused"),
  maySave: server.maySave,
  rankedByOthers: server.rankedByOthers,
}));

const { saveAtlasRecord } = await import("@/lib/atlas.functions");
const save = (l: string) =>
  saveAtlasRecord({ data: { collection: "options", id: "x1", value: { ...option, l } } });

beforeEach(() => {
  vi.clearAllMocks();
  server.maySave.mockResolvedValue(true);
  server.rankedByOthers.mockResolvedValue([]);
  server.saved.mockResolvedValue({ error: null });
});

describe("saving on the server", () => {
  it("saves a rewording while nobody else has ranked the option", async () => {
    await expect(save("Paid parking")).resolves.toEqual({ ok: true });
    expect(server.saved).toHaveBeenCalledOnce();
  });
  it("saves nothing when someone else has ranked the old words", async () => {
    server.rankedByOthers.mockResolvedValue([{ q: "pa-2", order: ["x1", "a", "b"] }]);
    await expect(save("Paid parking")).rejects.toThrow("already ranked");
    expect(server.saved).not.toHaveBeenCalled();
  });
  it("saves nothing when the save limit is reached or cannot be read", async () => {
    server.maySave.mockResolvedValue(false);
    await expect(save("Free parking")).rejects.toThrow("very quickly");
    server.maySave.mockRejectedValue(new Error("Saving is not available right now."));
    await expect(save("Free parking")).rejects.toThrow("not available");
    expect(server.saved).not.toHaveBeenCalled();
  });
});
