// Runs the real save function on the server side, with only the database replaced.
import { beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({
  maySave: vi.fn(),
  rankedByOthers: vi.fn(),
  saved: vi.fn(),
  standing: vi.fn(),
  rankedIn: vi.fn(),
  addedOptions: vi.fn(),
  row: { value: null as unknown },
}));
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
  const q = {
    select: () => q,
    eq: () => q,
    order: () => q,
    limit: () => Promise.resolve({ data: [], error: null }),
    maybeSingle: () => Promise.resolve({ data: server.row.value, error: null }),
  };
  return { supabaseAdmin: { from: () => q, rpc: server.saved } };
});
vi.mock("@/lib/atlas.server", () => ({
  ATLAS_TABLES: { options: "atlas_options", responses: "atlas_responses", lists: "atlas_lists" },
  whoIs: () => Promise.resolve({ id: mine, kind: "account" }),
  groupState: () => Promise.resolve({ closed: false, shown: [] }),
  signalChange: () => Promise.resolve(),
  refusal: () => new Error("refused"),
  maySave: server.maySave,
  rankedByOthers: server.rankedByOthers,
  standing: server.standing,
  rankedIn: server.rankedIn,
  addedOptions: server.addedOptions,
}));

const { saveAtlasRecord } = await import("@/lib/atlas.functions");
const save = (l: string) =>
  saveAtlasRecord({ data: { collection: "options", id: "x1", value: { ...option, l } } });

beforeEach(() => {
  vi.clearAllMocks();
  server.maySave.mockResolvedValue(true);
  server.rankedByOthers.mockResolvedValue([]);
  server.saved.mockResolvedValue({ error: null });
  server.standing.mockResolvedValue({ organizer: false, invited: false });
  server.rankedIn.mockResolvedValue(true);
  server.addedOptions.mockResolvedValue(["x1"]);
  server.row.value = { owner_id: mine, data: option };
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

describe("who the server lets take part", () => {
  const send = (collection: string, id: string, value: unknown) =>
    saveAtlasRecord({ data: { collection, id, value } } as never);
  const ranking = {
    q: "u-q1",
    set: "a|b|c",
    order: ["a", "b", "c"],
    who: "Ana",
    role: "",
    why: "",
  };
  beforeEach(() => {
    server.row.value = null;
  });

  it("keeps a question someone wrote to its organizer and the people they invited", async () => {
    await expect(send("responses", "r1", ranking)).rejects.toThrow("invite only");
    expect(server.saved).not.toHaveBeenCalled();
    server.standing.mockResolvedValue({ organizer: false, invited: true });
    await expect(send("responses", "r1", ranking)).resolves.toEqual({ ok: true });
  });
  it("saves nothing when it cannot check who takes part", async () => {
    server.standing.mockRejectedValue(new Error("Could not check who takes part in this group."));
    await expect(send("responses", "r1", ranking)).rejects.toThrow("Could not check");
    expect(server.saved).not.toHaveBeenCalled();
  });
  it("refuses a ranking of options the question does not have", async () => {
    const made = { ...ranking, q: "pa-2", set: "z1|z2|z3", order: ["z1", "z2", "z3"] };
    await expect(send("responses", "r1", made)).rejects.toThrow("options changed");
    expect(server.saved).not.toHaveBeenCalled();
  });
  it("takes a new option only from someone taking part, up to six in all", async () => {
    server.rankedIn.mockResolvedValue(false);
    await expect(send("options", "x9", option)).rejects.toThrow("taking part");
    server.rankedIn.mockResolvedValue(true);
    server.addedOptions.mockResolvedValue(["x1", "x2", "x3"]);
    await expect(send("options", "x9", option)).rejects.toThrow("Six options");
    server.addedOptions.mockResolvedValue(["x1", "x2"]);
    await expect(send("options", "x9", option)).resolves.toEqual({ ok: true });
  });
  it("takes a board's settings only from its organizer", async () => {
    const board = { q: "Which first?", opts: ["s-2", "s-3", "s-6"], own: {} };
    await expect(send("lists", "ME", board)).rejects.toThrow("Only an organizer");
    server.standing.mockResolvedValue({ organizer: true, invited: false });
    await expect(send("lists", "ME", board)).resolves.toEqual({ ok: true });
  });
});
