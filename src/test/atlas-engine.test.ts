import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryAtlas } from "./support/memory-atlas";
import { click, open, settle, text, type, unmount } from "./support/mount";
import { CAT, START } from "@/atlas/catalog.js";
import { optionOrder } from "@/atlas/option-order";

const BOARD = "rank:ME";
const opts = START["ME"]!;
const round = [...opts].sort().join("|");
/** One person's places on the Maine board, first to last. */
const places = (order: string[]) => Object.fromEntries(order.map((id, i) => [id, i + 1]));
const reversed = [...opts].reverse();

let atlas: MemoryAtlas;
beforeEach(() => {
  atlas = new MemoryAtlas();
  sessionStorage.clear();
});
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

describe("Orbit hero book selection", () => {
  it.each(["ME", "PA", "MA", "DC", "NJ", "U"])("opens %s without saving a ranking", async (book) => {
      await open(atlas, null, "/");
      click(`.hero [data-a="book"][data-v="${book}"]`);
      await settle();
      expect(document.querySelector(`#open.${book} #obook`)).not.toBeNull();
      expect(document.querySelector(`.hero [data-v="${book}"]`)?.getAttribute("aria-pressed")).toBe("true");
      expect(atlas.view(null).responses).toEqual([]);
  });

  it("keeps the chosen cover and motion clock through a data refresh", async () => {
    await open(atlas, null, "/");
    click('.hero [data-a="book"][data-v="PA"]');
    const started = document.querySelector(".hero-orbit")?.getAttribute("data-turn-at");
    expect(Number(started)).toBeGreaterThan(0);
    atlas.add("questions", "refresh", "other", { q: "A private refresh", f: "", o: ["A", "B", "C"] });
    await settle();
    expect(document.querySelector(".hero-orbit")?.getAttribute("data-turn-at")).toBe(started);
    expect(document.querySelector('.hero [data-v="PA"]')?.getAttribute("aria-pressed")).toBe("true");
  });

  it("includes every visible cover title and place in the book button's spoken name", async () => {
    await open(atlas, null, "/");
    for (const button of document.querySelectorAll<HTMLElement>(".hero-cover, .slot")) {
      const title = [...button.querySelectorAll("svg text")].map((e) => e.textContent?.trim()).join(" ");
      const place = button.querySelector(".hero-cover-place, .pl")?.textContent?.trim() ?? "";
      const label = button.getAttribute("aria-label") ?? "";
      expect(label, `${button.dataset["v"]} cover title`).toContain(title);
      expect(label, `${button.dataset["v"]} place`).toContain(place);
    }
  });
});

describe("Rank page with more than ten people", () => {
  beforeEach(() => {
    // Ten people rank one way. Twelve more, who joined later, rank the opposite way.
    for (let i = 0; i < 22; i++)
      atlas.add(
        "ranks",
        `r${i}`,
        `p${i}`,
        { list: "ME", who: `P${i}`, n: places(i < 10 ? opts : reversed) },
        i + 1,
      );
    atlas.group(BOARD).shown = [round];
  });

  it("works out the group's first choice from everyone, as the server does", async () => {
    const server = atlas.view("p0").groups[BOARD]!.rounds[round]!;
    expect(server.count).toBe(22);
    expect(server.order![0]!.id).toBe(reversed[0]);
    await open(atlas, "p0", "/rank#rank-me");
    expect(text("#standing")).toContain("22 people have finished");
    expect(text("#standing .tally")).toBe(CAT[reversed[0]!]!.t);
    expect(text("#main")).toContain("Showing 10 of 22 people. The result counts everyone.");
  });

  it("shows a late joiner their own column and counts their Live-With answer", async () => {
    await open(atlas, "p21", "/rank#rank-me");
    const box = '[data-w="r21:live"]';
    expect(document.querySelector<HTMLSelectElement>(box)?.disabled).toBe(false);
    type(box, "yes", "change");
    await settle();
    expect(atlas.view("p21").groups[BOARD]!.rounds[round]!.live!.yes).toBe(1);
  });
});

describe("Rank page after an option is removed from the board", () => {
  const kept = opts.slice(0, 3);
  beforeEach(() => {
    atlas.add("lists", "ME", "boss", { q: "", opts: kept, own: {} });
    atlas.add("ranks", "r1", "p1", { list: "ME", who: "Ana", n: places(opts) });
  });
  const counted = () =>
    atlas.view("p1").groups[BOARD]?.rounds[[...kept].sort().join("|")]?.count ?? 0;

  it("does not say an outdated ranking is done", async () => {
    await open(atlas, "p1", "/rank#rank-me");
    expect(counted()).toBe(0);
    expect(text('[data-st="r1"]')).not.toBe("Done");
  });

  it("counts the person again once they rank the new set", async () => {
    await open(atlas, "p1", "/rank#rank-me");
    for (const [i, id] of kept.entries()) type(`[data-n1="r1:${id}"]`, String(i + 1));
    await settle();
    expect(counted()).toBe(1);
  });
});

describe("Saves that fail", () => {
  const why = '[data-w="r1:why"]';
  beforeEach(() => atlas.add("ranks", "r1", "p1", { list: "ME", who: "Ana", n: places(opts) }));
  const saved = () => atlas.row("ranks", "r1")!.data as { why?: string; who?: string };

  it("never replaces a newer answer when Try again is pressed", async () => {
    await open(atlas, "p1", "/rank#rank-me");
    atlas.failNextWrites = 1;
    type(why, "first try", "change");
    await settle();
    type(why, "newer answer", "change");
    await settle();
    expect(saved().why).toBe("newer answer");
    document.querySelector<HTMLElement>('#status [data-a="retry"]')?.click();
    await settle();
    expect(saved().why).toBe("newer answer");
  });

  it("sends every failed change again, not only the last", async () => {
    await open(atlas, "p1", "/decision-room#me-1");
    atlas.add("responses", "a1", "p1", {
      q: "me-1",
      set: "a|b|c",
      order: ["a", "b", "c"],
      who: "Ana",
      role: "",
      why: "",
    });
    atlas.add("responses", "a2", "p1", {
      q: "me-2",
      set: "a|b|c",
      order: ["a", "b", "c"],
      who: "Ana",
      role: "",
      why: "",
    });
    await open(atlas, "p1", "/results");
    atlas.failNextWrites = 2;
    click('[data-a="del"][data-v="a1"]');
    click('[data-a="del"][data-v="a2"]');
    await settle();
    expect(atlas.raw.responses).toHaveLength(2);
    click('#status [data-a="retry"]');
    await settle();
    expect(atlas.raw.responses).toHaveLength(0);
    expect(text("#status")).toBe("");
  });
});

describe("Decision room", () => {
  const cards = () =>
    [...document.querySelectorAll<HTMLElement>(".op[data-a=pick]")].map((e) => e.dataset["v"]);

  it("keeps each person's option order after a reload (DR-10)", async () => {
    // A question with six options, so a fresh shuffle would almost never repeat by luck.
    for (const l of ["D", "E", "F"])
      atlas.add("options", `x${l}`, "boss", { q: "me-1", l, from: [] });
    await open(atlas, null, "/decision-room#me-1");
    const first = cards();
    expect(first).toHaveLength(6);
    for (let i = 0; i < 3; i++) {
      await open(atlas, null, "/decision-room#me-1");
      expect(cards()).toEqual(first);
    }
  });

  it("speaks who each option helps and what it costs, with its place, on the ranking buttons", async () => {
    await open(atlas, null, "/decision-room#me-1");
    const spoken = (e: Element) => e.getAttribute("aria-label") ?? e.textContent ?? "";
    for (const card of document.querySelectorAll(".op[data-a=pick]")) {
      expect(spoken(card)).toContain("Helps");
      expect(spoken(card)).toContain("Costs");
      expect(spoken(card)).toContain("not ranked");
    }
    click(".op[data-a=pick]");
    expect(spoken(document.querySelector(".op[data-a=pick][aria-pressed=true]")!)).toContain("ranked 1");
  });

  it("gives different people different orders", async () => {
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      sessionStorage.clear();
      await open(atlas, null, "/decision-room#me-1");
      seen.add(cards().join());
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe("A shared device", () => {
  it("leaves nothing of the last person for the next one after they sign out", async () => {
    await open(atlas, "p1", "/decision-room#me-1");
    for (const id of ["a", "b", "c"]) click(`.op[data-v="${id}"]`);
    type("#who", "Ana");
    click('[data-a="submit"]');
    await settle();
    expect(text("#rank")).toContain("Your ranking is in.");
    await open(atlas, null, "/decision-room#me-1", { reload: false });
    await open(atlas, "p2", "/decision-room#me-1", { reload: false });
    expect(text("#rank")).not.toContain("Your ranking is in.");
    expect(document.querySelectorAll(".op")).toHaveLength(3);
    expect(document.querySelector<HTMLInputElement>("#who")!.value).toBe("");
  });

  it("keeps a visitor's picks when they sign in", async () => {
    await open(atlas, null, "/decision-room#me-1");
    click('.op[data-v="b"]');
    await open(atlas, "p1", "/decision-room#me-1", { reload: false });
    expect(document.querySelector('.op[data-v="b"]')!.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("Option order", () => {
  it("puts each option first about equally often", () => {
    const ids = ["a", "b", "c", "d"];
    const first: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) {
      const top = optionOrder("me-1", ids, `person-${i}`)[0]!;
      first[top] = (first[top] ?? 0) + 1;
    }
    for (const id of ids) expect(Math.abs(first[id]! - 1000)).toBeLessThan(150);
  });
});

describe("Visitors and page actions", () => {
  it("shows a read-only option list and one Join button on Rank", async () => {
    await open(atlas, null, "/rank#rank-me");
    expect(document.querySelector("#grid")).toBeNull();
    expect(document.querySelectorAll("input[data-n1]")).toHaveLength(0);
    expect(document.querySelectorAll('[data-a="joinsave"]')).toHaveLength(1);
    expect(text("#main")).toContain(CAT[opts[0]!]!.d);
  });

  it("puts Join before the ranking steps in the Decision room", async () => {
    await open(atlas, null, "/decision-room#me-1");
    const rank = document.querySelector("#rank")!;
    const join = rank.querySelector('[data-a="joinsave"]');
    expect(join).not.toBeNull();
    expect(join!.compareDocumentPosition(rank.querySelector("h2")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("tells a visitor whose order is complete that it is not saved, and how to save one", async () => {
    await open(atlas, null, "/decision-room#me-1");
    for (const id of ["a", "b"]) click(`.op[data-v="${id}"]`);
    expect(text("#rank")).not.toContain("not saved");
    click('.op[data-v="c"]');
    expect(text("#rank")).toContain("This order is not saved.");
    expect(document.querySelectorAll('[data-a="joinsave"]')).toHaveLength(1);
  });

  it("offers Ask Arti on the bookshelf before a book is opened", async () => {
    await open(atlas, null, "/");
    expect(document.querySelector("#apbtn")).not.toBeNull();
  });
});

describe("Readable map drafts and loading status", () => {
  it("uses wrapping fields for a community question and its three options", async () => {
    await open(atlas, null, "/");
    click('.hero [data-a="book"][data-v="U"]');
    await settle();
    for (const id of ["f-q", "f-0", "f-1", "f-2"]) {
      expect(document.getElementById(id)?.tagName, id).toBe("TEXTAREA");
    }
  });

  it("keeps the short loading line separate from its longer reading note", async () => {
    const base = atlas.as(null);
    vi.spyOn(atlas, "as").mockReturnValue({ ...base, subscribe: () => () => {} });
    await open(atlas, null, "/");
    expect(document.querySelector("#status .status-loading")?.textContent).toBe("Loading saved answers.");
    expect(document.querySelector("#status .status-detail")?.textContent).toBe(" You can read the questions while you wait.");
  });
});

describe("Results", () => {
  it("says so when saved answers could not be loaded", async () => {
    atlas.failLoads = true;
    await open(atlas, null, "/results");
    expect(text("#main")).toContain("could not be loaded");
  });
  it("counts the rankings on both kinds of decision separately", async () => {
    atlas.add("ranks", "grid-1", "p1", { list: "ME", who: "Ana", n: places(opts) });
    atlas.group(BOARD);
    await open(atlas, null, "/results");
    expect(text(".sum")).toContain("0 in the Decision room · 1 on Rank");
  });
  it("says in words that no group has shared a result, and offers the made-up one", async () => {
    atlas.add("ranks", "grid-1", "p1", { list: "ME", who: "Ana", n: places(opts) });
    atlas.group(BOARD);
    await open(atlas, null, "/results");
    expect(text(".sum")).toContain("None yet");
    expect(text(".sum")).toContain("No group has shared a result.");
    click('.sum [data-a="go"][data-v="demo"]');
    expect(text("h1")).toContain("parking");
  });
  it("doesn’t say that no group has shared one when a board has", async () => {
    atlas.add("ranks", "grid-1", "p1", { list: "ME", who: "Ana", n: places(opts) });
    atlas.group(BOARD).shown = [round];
    await open(atlas, null, "/results");
    expect(text(".sum")).toContain("No decision here has a shared result.");
  });
});

describe("The 3-minute challenge", () => {
  const next = () => click('#demostep + .row [data-a="dm"]:last-child');
  const rank = (...ids: string[]) =>
    ids.forEach((id) => click(`[data-a="dmpick"][data-v="demo-${id}"]`));

  it("speaks who each made-up plan helps and what it costs on the ranking buttons", async () => {
    await open(atlas, null, "/example");
    for (const card of document.querySelectorAll("[data-a=dmpick]")) {
      const spoken = card.getAttribute("aria-label") ?? card.textContent ?? "";
      expect(spoken).toContain("Helps");
      expect(spoken).toContain("not ranked");
    }
  });

  it("keeps the others sealed until the visitor ranks, then shows whose ranking broke the tie", async () => {
    await open(atlas, null, "/example");
    expect(text("#demostep")).toContain("Ranking sealed");
    expect(text("#demostep")).not.toContain("I work late");
    rank("a", "c", "b");
    click('[data-a="dmseal"][data-v="mine"]');
    expect(text(".turn")).toContain("You broke a tie");
    expect(text(".turn")).toContain("“Free overnight parking” in front");
    next();
    expect(text("#demostep")).not.toContain("The whole table");
    click('[data-a="dmlive"][data-v="no"]');
    expect(text(".turn")).toContain("You ranked this plan first");
    expect(text("#demostep .tally")).toBe("3 of 5");
  });

  it("counts the visitor only inside the example, and saves nothing (SEC-08)", async () => {
    await open(atlas, "p1", "/example");
    rank("a", "b", "c");
    click('[data-a="dmseal"][data-v="mine"]');
    next();
    click('[data-a="dmlive"][data-v="yes"]');
    await settle();
    expect(text("#demostep .tally")).toBe("4 of 5");
    expect(Object.values(atlas.raw).flat()).toHaveLength(0);
  });

  it("never counts a visitor who would rather not say as a yes (DR-01)", async () => {
    await open(atlas, null, "/example");
    rank("b", "a", "c");
    click('[data-a="dmseal"][data-v="mine"]');
    next();
    click('[data-a="dmlive"][data-v="skip"]');
    expect(text("#demostep .tally")).toBe("3 of 5");
    expect(text("#demostep .lsum")).toContain("1 not answered");
  });

  it("opens on the ranking, and says what to tap next", async () => {
    await open(atlas, null, "/example");
    expect(text("#dsh")).toBe("Tap your first choice");
    expect(text("#demostep")).toContain("you’re one of them");
    expect(document.querySelector(".dmnav")).toBeNull();
    rank("b");
    expect(text("#dsh")).toBe("Tap your second choice");
    rank("a", "c");
    expect(text("#dsh")).toBe("That’s your order");
  });

  it("shows who got their first choice only after the visitor ranks", async () => {
    await open(atlas, null, "/example");
    expect(text("#demostep")).not.toContain("Wanted");
    rank("c", "b", "a");
    click('[data-a="dmseal"][data-v="mine"]');
    const seats = [...document.querySelectorAll(".seats li")].map((e) => e.textContent ?? "");
    expect(seats.filter((t) => t.includes("✓ Got it"))).toHaveLength(2);
    expect(seats[4]).toContain("YouFuture tenantWanted “New garage”Didn’t get it");
  });

  it("can be read without answering", async () => {
    await open(atlas, null, "/example");
    click('[data-a="dmseal"][data-v="watch"]');
    for (let i = 0; i < 4; i++) next();
    expect(text("#dsh")).toBe("6. Ask again");
  });
});

describe("a question someone wrote themselves", () => {
  const ROOM = "/decision-room#u-q1";
  const Q = { q: "Which evening?", o: ["Monday", "Tuesday", "Friday"], f: "" };
  beforeEach(() => {
    atlas.add("questions", "q1", "olive", Q);
    atlas.organize("room:u-q1", "olive");
    atlas.invite("room:u-q1", "ana");
  });
  const pickAll = () => ["a", "b", "c"].forEach((id) => click(`.op[data-v="${id}"]`));

  it("tells someone who was not invited, and does not take their ranking", async () => {
    for (const who of ["dee", null]) {
      await open(atlas, who, ROOM);
      // The question's words are never sent to them, so the page has nothing to rank.
      expect(text("main")).toContain("This question is invite only");
      expect(text("main")).not.toContain(Q.q);
      expect(document.querySelector('[data-a="submit"]')).toBeNull();
    }
  });
  it.each(["ana", "olive"])("takes a ranking from %s, who was invited or wrote it", async (who) => {
    await open(atlas, who, ROOM);
    expect(text("#rank")).not.toContain("invite only");
    pickAll();
    click('[data-a="submit"]');
    await settle();
    expect(atlas.raw.responses.map((r) => r.owner_id)).toEqual([who]);
  });
  it("opens ready to rank for the person who has just written it", async () => {
    await open(atlas, "eve", "/#u");
    await atlas.as("eve").write("questions", "q2", Q);
    await open(atlas, "eve", "/decision-room#u-q2");
    expect(text("#rank")).not.toContain("invite only");
  });
});

describe("building an option", () => {
  const say = (who: string) =>
    atlas.add("responses", `r-${who}`, who, {
      q: "me-1",
      set: "a|b|c",
      order: ["a", "b", "c"],
      who,
      role: "",
      why: "",
    });
  it("is offered to people who ranked, and explained to someone who did not", async () => {
    for (const who of ["ana", "ben", "cal"]) say(who);
    atlas.group("room:me-1").shown = ["a|b|c"];
    await open(atlas, "ana", "/decision-room#me-1");
    expect(document.querySelector('[data-a="addopt"]')).not.toBeNull();
    await open(atlas, "dee", "/decision-room#me-1");
    expect(document.querySelector('[data-a="addopt"]')).toBeNull();
    expect(text("#mix")).toContain("Only people taking part in this question can add an option.");
  });
});

describe("Aliases (DR-06)", () => {
  const ROOM = "room:me-1";
  const people = ["Ana", "Ben", "Cal"];
  beforeEach(() => {
    people.forEach((who, i) => {
      const live = { v: i ? "no" : "yes", for: "a>b>c", note: i ? `Condition ${i}` : "" };
      atlas.add("responses", `r${i}`, who, {
        q: "me-1",
        set: "a|b|c",
        order: ["a", "b", "c"],
        who,
        role: "",
        why: "",
        live,
      });
      atlas.add("ranks", `k${i}`, who, { list: "ME", who, n: places(opts) });
    });
    atlas.group(ROOM).shown = ["a|b|c"];
    atlas.group(BOARD).shown = [round];
    atlas.organize(ROOM, "Olive");
  });

  it("shows other people by alias on every page, and tells you yours", async () => {
    for (const path of ["/decision-room#me-1", "/results", "/rank#rank-me"]) {
      await open(atlas, "Ana", path);
      const page = document.querySelector("#main")!;
      const shown =
        page.textContent + [...page.querySelectorAll("input")].map((i) => i.value).join();
      expect(shown, path).toMatch(/Person \d/);
      expect(shown, path).not.toMatch(/Ben|Cal\b/);
      unmount();
    }
    await open(atlas, "Ana", "/decision-room#me-1");
    expect(text("#result")).toContain("You");
    expect(text("#result")).not.toContain("Ana");
    expect(text("#live")).toMatch(/You \(others see “Person \d”\)/);
    expect(text("#live")).toContain("the wording can still give someone away");
  });

  it("shows an organizer aliases everywhere, their own list included", async () => {
    await open(atlas, "Olive", "/decision-room#me-1");
    for (const who of people) expect(document.body.innerHTML).not.toMatch(new RegExp(`\\b${who}\\b`));
    expect(text("#org")).toMatch(/Person 1.*Person 2.*Person 3/s);
    expect(document.querySelector('[data-a="orgtest"]')!.getAttribute("aria-label")).toBe("Mark Person 1 as a test");
    expect(text("#org")).not.toContain("Condition");
    expect(text("#live")).toContain("Condition 1");
    expect(text("#live")).not.toMatch(/Ana|Ben|Cal\b/);
    click('[data-a="orgcopy"]');
    await settle();
    const copy = document.querySelector<HTMLTextAreaElement>("#orgout")!.value;
    expect(copy).toMatch(/Person \d/);
    expect(copy).not.toMatch(/Ana|Ben|Cal\b/);
  });
});


describe("Quick Rank acceptance uses the permitted server summary", () => {
  beforeEach(() => {
    for (let i = 0; i < 3; i++)
      atlas.add("responses", `quick-${i}`, `person-${i}`, {
        q: "me-1", set: "a|b|c", order: ["a", "b", "c"], who: `Person ${i}`,
        role: "", why: "",
        ...(i === 0 ? { live: { v: "yes", for: "a>b>c" } } :
            i === 1 ? { live: { v: "yes", for: "c>b>a" } } : {}),
      });
  });

  it("counts only answers to this result, not silence or an earlier result (DR-01, DR-04)", async () => {
    atlas.group("room:me-1").shown = ["a|b|c"];
    await open(atlas, "person-0", "/decision-room#me-1", { mode: "quick" });
    click('[data-a="qkgo"][data-v="4"]');
    expect(text(".qaccept")).toContain("1 of 3 can live with it");
    expect(text(".qaccept .lsum")).toContain("2 not answered");
    expect(atlas.view("person-0").groups["room:me-1"]!.rounds["a|b|c"]!.live!.yes).toBe(1);
  });

  it("does not display acceptance before the organizer reveals the result (DR-03)", async () => {
    await open(atlas, "person-0", "/decision-room#me-1", { mode: "quick" });
    click('[data-a="qkgo"][data-v="4"]');
    expect(document.querySelector(".qaccept")).toBeNull();
    expect(atlas.view("person-0").groups["room:me-1"]!.rounds["a|b|c"]!.live).toBeUndefined();
  });
});


describe("Quick Rank fictional question during a shared refresh", () => {
  it.each(["/decision-room#me-1", "/rank#rank-me"])("keeps the demonstration and order on %s through refresh, without real entries (SEC-08)", async (path) => {
    await open(atlas, null, path, { mode: "quick" });
    click('[data-a="qkdemo"]');
    click('[data-a="qkgo"][data-v="1"]');
    click('.qnum[data-v="demo-a"]');
    atlas.changed();
    await settle();
    expect(text("h1")).toBe("How should downtown handle parking?");
    expect(text('.qnum[data-v="demo-a"]')).toBe("1");
    expect(atlas.raw.responses).toHaveLength(0);
  });
});


describe('Decision Review in the Group Workspace', () => {
  beforeEach(() => {
    for(let i=0;i<3;i++)atlas.add('responses',`review-${i}`,`person-${i}`,{q:'me-1',set:'a|b|c',order:['a','b','c'],who:'Private name',role:'',why:'',live:{v:i?'yes':'no',for:'a>b>c',note:''}});
    atlas.organize('room:me-1','owner');atlas.group('room:me-1').shown=['a|b|c'];
    atlas.reviews.set('room:me-1',{organizer:true,closed:false,unrecorded:[],rounds:[{id:'snapshot',round:'a|b|c',current:true,at:'2027-01-01',wordingAtReveal:true,options:[{id:'a',label:'Recorded option',detail:''}],order:[{id:'a',place:1}],counts:{total:3,yes:2,but:0,no:1,unanswered:0},conditions:[{id:'condition',kind:'no',text:'',current:true,replies:[]}]}]});
  });
  it('lets an organizer answer a blank-reason No without revealing participant names',async()=>{
    await open(atlas,'owner','/decision-room#me-1');click('[data-a="reviewopen"]');await settle();
    expect(text('#decision-review')).toContain('No reason given');expect(text('#decision-review')).not.toContain('Private name');expect(document.querySelector('label[for="review-reply-condition"]')?.textContent).toBe('Written owner response to condition 1');
    click('[data-a="reviewlive"]');
    expect(document.activeElement).toBe(document.querySelector('#live h2'));
    type('#review-reply-condition','We will keep access open.');
    document.querySelector<HTMLFormElement>('[data-review-form]')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await settle();
    expect(text('#decision-review')).toContain('We will keep access open.');
  });
  it('keeps review away from visitors',async()=>{await open(atlas,null,'/decision-room#me-1');expect(document.querySelector('[data-a="reviewopen"]')).toBeNull()});
});
