// What is connected to what in the disagreement map, as plain data. The map and the list both draw this, so they can't differ.
import { chosen, coverage, origins, yourNeeds } from "./measure";
import type { State } from "./state";
import type { Scenario } from "./story";

export type Kind = "plan" | "person" | "concern" | "need" | "idea" | "morph" | "earlier";
export const KINDS: Record<Kind, string> = {
  plan: "Plan",
  person: "Person",
  concern: "Concern",
  need: "Shared need",
  idea: "New idea",
  morph: "Morph",
  earlier: "Earlier option",
};
/** `text` holds the details, one paragraph each. */
export type GraphNode = { id: string; kind: Kind; title: string; text: string[] };
/** `says` is how the link reads from each end. A quiet link is drawn only while one of its ends is chosen. */
export type GraphEdge = {
  id: string;
  from: string;
  to: string;
  says: readonly [string, string];
  quiet?: boolean;
};
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] };

const bare = (name: string) => {
  const t = name.replace(/^the /, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};
export const personLabel = (p: { name: string }) => bare(p.name);

export function buildGraph(s: Scenario, state: State): Graph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const link = (from: string, to: string, says: GraphEdge["says"], quiet = false) =>
    edges.push({ id: `${from}>${to}`, from, to, says, quiet });
  const last = state.rounds.at(-1);
  const latest = state.versions.at(-1);

  for (const p of s.plans)
    nodes.push({
      id: p.id,
      kind: last?.out === p.id ? "earlier" : "plan",
      title: p.name,
      text: [p.does, `Helps: ${p.helps}.`, `Costs: ${p.costs}.`],
    });
  for (const p of s.people) {
    nodes.push({ id: p.id, kind: "person", title: personLabel(p), text: [`“${p.says}”`] });
    const worry = `${p.id}-worry`;
    nodes.push({ id: worry, kind: "concern", title: p.worry.says, text: [`From ${p.name}.`] });
    link(p.order[0]!, p.id, ["First choice of", "Puts first"]);
    for (const n of p.needs) link(p.id, n, ["Needs", "Needed by"]);
    link(p.worry.plan, worry, ["Concern about it", "About"]);
    link(worry, p.worry.need, ["The need behind it", "Concern behind it"]);
  }
  const first = state.rounds[0]?.order[0];
  if (first) {
    nodes.push({ id: "you", kind: "person", title: "You", text: ["The one real person here."] });
    link(first, "you", ["First choice of", "Puts first"]);
    for (const n of yourNeeds(s, state.ratings))
      link("you", n.id, ["Found it important", "Needed by"]);
  }
  for (const n of s.needs)
    nodes.push({
      id: n.id,
      kind: "need",
      title: n.name,
      text: [
        `Plans with a part for it: ${s.plans
          .filter((p) => p.parts.some((x) => x.needs.includes(n.id)))
          .map((p) => p.name)
          .join(", ")}.`,
      ],
    });
  const { concern, idea } = state.own;
  if (first && concern.trim()) {
    nodes.push({ id: "own-concern", kind: "concern", title: concern.trim(), text: ["From you."] });
    link("you", "own-concern", ["Raised", "Raised by"]);
  }
  if (first && idea.trim()) {
    nodes.push({ id: "own", kind: "idea", title: idea.trim(), text: ["From you."] });
    link("you", "own", ["Suggested", "Suggested by"]);
  }
  const from = origins(s, idea);
  state.versions.forEach((v, i) => {
    const parts = chosen(from, v.parts);
    nodes.push({
      id: v.id,
      kind: v === latest ? "morph" : "earlier",
      title: v.name,
      text: [v.text],
    });
    if (v === latest)
      for (const c of coverage(s, parts))
        if (c.parts.length) link(c.need.id, v.id, ["Has a part in", "Needs with a part"]);
    for (const o of from)
      if (o.parts.some((p) => v.parts.includes(p.id)))
        // The visitor's own idea has no need attached, so its link to the Morph is always drawn.
        link(o.id, v.id, ["Gave a part to", "Parts from"], o.id !== "own");
    const next = state.versions[i + 1];
    if (next) link(v.id, next.id, ["Became", "Grew from"]);
  });
  return { nodes, edges };
}

/** What one node is linked to, grouped by how the link reads from its side. */
export function linksOf({ nodes, edges }: Graph, id: string): [string, GraphNode[]][] {
  const groups = new Map<string, GraphNode[]>();
  for (const e of edges) {
    if (e.from !== id && e.to !== id) continue;
    const says = e.says[e.from === id ? 0 : 1];
    const other = nodes.find((n) => n.id === (e.from === id ? e.to : e.from));
    if (other) groups.set(says, [...(groups.get(says) ?? []), other]);
  }
  return [...groups];
}
