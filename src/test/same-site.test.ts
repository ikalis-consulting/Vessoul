import { describe, it, expect } from "vitest";
import { crossSite } from "@/lib/same-site";

const from = (headers: Record<string, string>) => new Request("https://ikalis.site/api/arti", { method: "POST", headers });

describe("requests from another website", () => {
  it("refuses a request a browser marks as started by another site", () => {
    expect(crossSite(from({ "sec-fetch-site": "cross-site" }))).toBe(true);
    expect(crossSite(from({ "sec-fetch-site": "same-site" }))).toBe(true);
    expect(crossSite(from({ origin: "https://elsewhere.example", host: "ikalis.site" }))).toBe(true);
  });
  it("lets the atlas's own page through", () => {
    expect(crossSite(from({ "sec-fetch-site": "same-origin", origin: "https://ikalis.site" }))).toBe(false);
    expect(crossSite(from({ origin: "https://ikalis.site", host: "ikalis.site" }))).toBe(false);
    expect(crossSite(from({}))).toBe(false);
  });
});
