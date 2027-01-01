import type { DecisionReview } from '@/atlas/review';
// A shared atlas held in memory, for tests only. Several fictional people can use it at once.
// It decides what each person is sent and may save with the same functions the server uses
// (buildView and saveRefusal), so a test here exercises the real rules without a database.
import type { AtlasStorage } from "@/atlas/engine";
import { buildView, type AtlasView, type GroupRow, type RawAtlas, type RawRow } from "@/atlas/view";
import { alreadyRanked, governs, saveRefusal } from "@/atlas/ownership";
import { category, validatedRecord, type Category } from "@/atlas/records";

const KINDS = ["responses", "ranks", "options", "questions", "lists"] as const;

export class MemoryAtlas {
  raw: RawAtlas = { responses: [], ranks: [], options: [], questions: [], lists: [] };
  groups: GroupRow[] = [];
  organizers = new Map<string, Set<string>>();
  /** Groups each person's account was invited to. */
  invited = new Map<string, string[]>();
  /** Set to make the next saves fail the way a dropped connection does. */
  failNextWrites = 0;
  failLoads = false;
  reviews = new Map<string, DecisionReview>();
  private listeners = new Set<() => void>();

  organize(group: string, personId: string) {
    const set = this.organizers.get(personId) ?? new Set<string>();
    set.add(group);
    this.organizers.set(personId, set);
  }
  invite(group: string, personId: string) {
    this.invited.set(personId, [...(this.invited.get(personId) ?? []), group]);
  }
  add(
    kind: Category,
    id: string,
    owner: string | null,
    data: unknown,
    at = this.raw[kind].length + 1,
  ) {
    const value = { ...(validatedRecord(kind, data) as object), at };
    this.raw[kind].push({ id, owner_id: owner, data: value });
  }
  row(kind: Category, id: string): RawRow | undefined {
    return this.raw[kind].find((r) => r.id === id);
  }
  group(id: string): GroupRow {
    let g = this.groups.find((x) => x.id === id);
    if (!g) this.groups.push((g = { id, closed_at: null, shown: [] }));
    return g;
  }
  changed() {
    for (const f of this.listeners) f();
  }
  view(personId: string | null): AtlasView {
    const organizes = (personId && this.organizers.get(personId)) || new Set<string>();
    return buildView(
      this.raw,
      this.groups,
      personId,
      organizes,
      personId ? this.invited.get(personId) : null,
    );
  }

  /** The storage one person's page would use. Pass null for a visitor. */
  as(personId: string | null): AtlasStorage {
    let view = this.view(personId);
    const known = (c: string, id: string) => view[category(c)].find((r) => r.id === id);
    const refusal = (c: string, id: string, value: unknown) => {
      const kind = category(c);
      const row = this.row(kind, id);
      const group = governs(kind, id, value ?? row?.data);
      const g = this.groups.find((x) => x.id === group);
      const place = group ? this.view(personId).groups[group] : undefined;
      const added = this.raw.options.filter(
        (r) => kind === "options" && r.id !== id && governs("options", r.id, r.data) === group,
      ).length;
      const own = this.raw[kind].filter((r) => r.owner_id === personId);
      const owner = row?.owner_id === personId ? "me" : row?.owner_id ? "other" : "none";
      return saveRefusal(
        kind,
        !!personId,
        row && row.data !== null ? { owner, data: row.data } : null,
        value,
        {
          closed: !!g?.closed_at,
          shown: g?.shown ?? [],
          already: alreadyRanked(kind, id, value, own),
          organizer: !!place?.organizer,
          member: !!place?.member,
          added,
        },
      );
    };
    const notUsed = () => Promise.reject(new Error("Not part of the test atlas"));
    return {
      canEdit: (c, id) =>
        !!personId &&
        (c === "lists" ? !!view.groups[`rank:${id}`]?.organizer : (known(c, id)?.mine ?? true)),
      canSave: (c, id, v) => refusal(c, id, v) === null,
      refusal: (c, id, v) => refusal(c, id, v) ?? "",
      locked: (c, id) => !!known(c, id)?.locked,
      isTest: (c, id) => !!known(c, id)?.test,
      alias: (c, id) => known(c, id)?.alias ?? 0,
      name: (c, id) => known(c, id)?.name ?? "",
      signedIn: () => !!personId,
      loaded: () => true,
      account: () => !!personId,
      me: () => (personId ? { kind: "account" } : null),
      reload: () => this.changed(),
      group: (id) =>
        view.groups[id] ?? {
          closed: false,
          shown: [],
          organizer: false,
          member: false,
          rounds: {},
        },
      groupIds: () => Object.keys(view.groups),
      round: (id, round) => {
        const g = view.groups[id];
        const s = g?.rounds[round];
        return {
          count: s?.count ?? 0,
          order: s?.order ?? null,
          live: s?.live ?? null,
          shown: !!g?.shown.includes(round),
          closed: !!g?.closed,
          organizer: !!g?.organizer,
          full: !!s?.full,
        };
      },
      write: async (c, id, value) => {
        if (this.failNextWrites > 0) {
          this.failNextWrites--;
          throw new Error("Failed to fetch");
        }
        const kind = category(c);
        const clean = validatedRecord(kind, value);
        const why = refusal(c, id, clean);
        if (why) throw new Error(why);
        const row = this.row(kind, id);
        if (clean === null) this.raw[kind] = this.raw[kind].filter((r) => r.id !== id);
        else if (row) row.data = clean;
        else {
          this.raw[kind].push({ id, owner_id: personId, data: clean });
          // The database makes whoever writes a question its organizer.
          if (kind === "questions" && personId) this.organize(`room:u-${id}`, personId);
        }
        this.changed();
      },
      showResult: async (group, round, shown) => {
        const g = this.group(group);
        g.shown = shown ? [...new Set([...g.shown, round])] : g.shown.filter((r) => r !== round);
        this.changed();
      },
      loadReview: async group => { if(!view.groups[group]?.member) throw new Error('Only people taking part can read this review'); return this.reviews.get(group) ?? {organizer:!!view.groups[group]?.organizer,closed:false,rounds:[],unrecorded:[]}; },
      ownerResponse: async (group,answer,reply,revision) => {
        if(!view.groups[group]?.organizer)throw new Error('Only an organizer of this group can do this');
        const condition=this.reviews.get(group)?.rounds.flatMap(r=>r.conditions).find(c=>c.id===answer);
        if(!condition?.current||!reply.trim())throw new Error('Write a response before saving');
        condition.replies.push({text:reply,revision,at:'2027-01-01'});this.changed();
      },
      closeGroup: async (group, closed) => {
        this.group(group).closed_at = closed ? "2026-01-01" : null;
        this.changed();
      },
      markTest: async (c, id, test) => {
        const row = this.row(category(c), id);
        if (row) row.is_test = test;
        this.changed();
      },
      offers: () => [],
      answerOffer: notUsed,
      linkEntry: notUsed,
      createInvite: notUsed,
      invites: async () => [],
      revokeInvite: notUsed,
      inviteGroup: async () => null,
      join: notUsed,
      joinAccount: notUsed,
      openReturn: notUsed,
      replaceReturn: notUsed,
      deleteMine: notUsed,
      leave: async () => {},
      subscribe: (onData, onError) => {
        const send = () =>
          setTimeout(() => {
            if (this.failLoads) return onError();
            view = this.view(personId);
            onData(
              Object.fromEntries(
                KINDS.map((k) => [k, Object.fromEntries(view[k].map((r) => [r.id, r.data]))]),
              ),
            );
          }, 0);
        this.listeners.add(send);
        send();
        return () => void this.listeners.delete(send);
      },
    };
  }
}
