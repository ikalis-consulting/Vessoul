// Calls the real server code directly, with only the database and the paid AI call replaced.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ARTI_LIMITS, ARTI_TEXT } from "@/atlas/arti-limits";

type Reply = { data: unknown; error: { code: string } | null };
const db = vi.hoisted(() => ({
  rpc: vi.fn(),
  tables: {} as Record<string, unknown>,
  filters: [] as unknown[][],
}));
const ai = vi.hoisted(() => ({ streamMessage: vi.fn() }));
vi.mock("@lovable.dev/ai-gateway", () => ({ ...ai, GatewayError: class extends Error {} }));
vi.mock("@/lib/atlas-join.server", () => ({
  currentParticipant: vi.fn(),
  participantByToken: vi.fn(),
}));
vi.mock("@/integrations/supabase/client.server", () => {
  const from = (table: string) => {
    const answer = () => Promise.resolve(db.tables[table] as Reply);
    const q: Record<string, unknown> = {};
    for (const k of ["select", "eq", "not", "or", "contains", "order"])
      q[k] = (...a: unknown[]) => (db.filters.push([table, k, ...a]), q);
    let page = 0;
    q["limit"] = answer;
    q["maybeSingle"] = answer;
    q["range"] = () => (page++ ? Promise.resolve({ data: [], error: null }) : answer());
    return q;
  };
  return { supabaseAdmin: { rpc: db.rpc, from } };
});

const { buildInsight, InsightError } = await import("@/lib/arti-insight.server");
const { maySave, rankedByOthers } = await import("@/lib/atlas.server");

const me = "00000000-0000-4000-8000-000000000001";
const request = {
  kind: "common" as const,
  question: { id: "pa-2", q: "What next?", place: "", fact: "" },
  options: ["a", "b", "c"].map((id) => ({ id, l: id, h: "", c: "", d: "" })),
  set: "a|b|c",
};
const ranking = { q: "pa-2", set: "a|b|c", order: ["a", "b", "c"], who: "", role: "", why: "" };
const says = (text: string) =>
  (async function* () {
    yield { type: "content_block_delta", delta: { type: "text_delta", text } };
  })();
/** What the counter answers. Every other database function says yes. */
const counter = (reply: Reply) =>
  db.rpc.mockImplementation((name: string) =>
    Promise.resolve(name === "arti_reserve" ? reply : { data: true, error: null }),
  );
const refunds = () => db.rpc.mock.calls.filter(([name]) => name === "arti_refund").length;

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.filters.length = 0;
  db.tables = {
    atlas_shown_rounds: { data: { round: "a|b|c" }, error: null },
    atlas_responses: { data: [{ data: ranking }, { data: ranking }], error: null },
    atlas_participants: { data: [], error: null },
  };
});

describe("the daily limit on common ground and Morphs", () => {
  it("counts one request for the person and one for the whole site, then answers", async () => {
    counter({ data: 0, error: null });
    ai.streamMessage.mockResolvedValue(says("{}"));
    expect((await buildInsight(request, me)).kind).toBe("common");
    const [, args] = db.rpc.mock.calls.find(([name]) => name === "arti_reserve")!;
    expect(args.p_keys).toEqual([`i:${me}`, "insight:all"]);
    expect(args.p_max).toEqual([ARTI_LIMITS.insightPerPerson, ARTI_LIMITS.insightTotal]);
    expect(refunds()).toBe(0);
  });
  it.each([
    ["the person’s own limit", 1, ARTI_TEXT.insightPersonal],
    ["the limit for everyone", 2, ARTI_TEXT.insightBusy],
  ])("stops at %s without calling the AI", async (_, hit, message) => {
    counter({ data: hit, error: null });
    await expect(buildInsight(request, me)).rejects.toMatchObject({ status: 429, message });
    expect(ai.streamMessage).not.toHaveBeenCalled();
  });
  it.each([
    ["returns an error", { data: null, error: { code: "XX000" } }],
    ["returns nothing", { data: null, error: null }],
  ])("refuses without calling the AI when the counter %s", async (_, reply) => {
    counter(reply);
    await expect(buildInsight(request, me)).rejects.toBeInstanceOf(InsightError);
    expect(ai.streamMessage).not.toHaveBeenCalled();
  });
  it("answers only someone taking part in the group", async () => {
    db.rpc.mockResolvedValue({ data: false, error: null });
    db.tables["atlas_responses"] = { data: [], error: null };
    await expect(buildInsight(request, me)).rejects.toMatchObject({ status: 403 });
    db.tables["atlas_responses"] = {
      data: [{ data: { ...ranking, set: "a|b|c|x1", order: ["a", "b", "c", "x1"] } }],
      error: null,
    };
    await expect(buildInsight(request, me)).rejects.toMatchObject({ status: 403 });
    expect(ai.streamMessage).not.toHaveBeenCalled();
  });
  it("gives the request back when the AI sent nothing", async () => {
    counter({ data: 0, error: null });
    ai.streamMessage.mockRejectedValue(new Error("down"));
    await expect(buildInsight(request, me)).rejects.toThrow("down");
    expect(refunds()).toBe(1);
  });
  it("still counts an answer that cannot be read, because it was paid for", async () => {
    counter({ data: 0, error: null });
    ai.streamMessage.mockResolvedValue(says("not json"));
    await expect(buildInsight(request, me)).rejects.toMatchObject({ status: 502 });
    expect(refunds()).toBe(0);
  });
  it("does not count a request that is refused before the AI is needed", async () => {
    counter({ data: 0, error: null });
    db.tables["atlas_shown_rounds"] = { data: null, error: null };
    await expect(buildInsight(request, me)).rejects.toMatchObject({ status: 400 });
    expect(db.rpc.mock.calls.some(([name]) => name === "arti_reserve")).toBe(false);
  });
});

describe("the save limit", () => {
  const who = { id: me, kind: "account" as const };
  it("passes the counter’s answer on", async () => {
    db.rpc.mockResolvedValueOnce({ data: true, error: null });
    expect(await maySave(who)).toBe(true);
    db.rpc.mockResolvedValueOnce({ data: false, error: null });
    expect(await maySave(who)).toBe(false);
  });
  it("refuses when the counter fails or says nothing", async () => {
    db.rpc.mockResolvedValueOnce({ data: null, error: { code: "XX000" } });
    await expect(maySave(who)).rejects.toThrow("Nothing was changed");
    db.rpc.mockResolvedValueOnce({ data: null, error: null });
    await expect(maySave(who)).rejects.toThrow("Nothing was changed");
  });
});

describe("finding who else ranked an entry", () => {
  it("leaves out the saver’s own rankings and keeps those with no owner", async () => {
    await rankedByOthers("options", "x1", me);
    expect(db.filters).toContainEqual(["atlas_responses", "contains", "data", { order: ["x1"] }]);
    expect(db.filters).toContainEqual([
      "atlas_responses",
      "or",
      `owner_id.is.null,owner_id.neq.${me}`,
    ]);
  });
  it("stops the save when it cannot check", async () => {
    db.tables["atlas_responses"] = { data: null, error: { code: "XX000" } };
    await expect(rankedByOthers("options", "x1", me)).rejects.toThrow("Could not check");
  });
});
