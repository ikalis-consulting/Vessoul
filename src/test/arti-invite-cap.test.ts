// Everyone who joined through one invite link shares a daily total, so extra joins cannot multiply the cost.
import { describe, expect, it, vi } from "vitest";
import { ARTI_LIMITS, ARTI_TEXT } from "@/atlas/arti-limits";
import { ArtiError, artiMessage } from "@/atlas/guide";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
vi.mock("@/lib/atlas-join.server", () => ({ participantByToken: vi.fn() }));
vi.mock("@/lib/atlas.server", () => ({ viewerId: vi.fn() }));
const { inviteLimits, limitCode, fromThisSite } = await import("@/lib/arti-access.server");

describe("Arti's shared cap for one invite link", () => {
  it("counts two people from the same link against one shared counter", () => {
    const a = inviteLimits("p1", "link-1"), b = inviteLimits("p2", "link-1");
    expect(a.keys[0]).not.toBe(b.keys[0]);
    expect(a.keys[1]).toBe(b.keys[1]);
    expect(a.max).toEqual([ARTI_LIMITS.memberPerPerson, ARTI_LIMITS.inviteLinkTotal]);
  });

  it("gives another invite link its own counter", () => {
    expect(inviteLimits("p1", "link-1").keys[1]).not.toBe(inviteLimits("p3", "link-2").keys[1]);
  });

  it("tells the shared limit apart from the person's own", () => {
    expect(limitCode("member", 0)).toBe("ok");
    expect(limitCode("member", 1)).toBe("member");
    expect(limitCode("member", 2)).toBe("shared");
    expect(artiMessage(new ArtiError("shared"))).toBe(ARTI_TEXT.shared);
  });
});

describe("Arti requests from another website", () => {
  const ask = (headers: Record<string, string>) => fromThisSite(new Request("https://ikalis.site/api/arti", { method: "POST", headers }));
  it("accepts this site's own pages and callers that are not browsers", () => {
    expect(ask({ "sec-fetch-site": "same-origin" })).toBe(true);
    expect(ask({ origin: "https://ikalis.site" })).toBe(true);
    expect(ask({})).toBe(true);
  });
  it("refuses a page on another site, even a neighbouring address", () => {
    expect(ask({ "sec-fetch-site": "cross-site", origin: "https://ikalis.site" })).toBe(false);
    expect(ask({ "sec-fetch-site": "same-site" })).toBe(false);
    expect(ask({ origin: "https://example.com" })).toBe(false);
  });
});
