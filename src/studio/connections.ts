// What is connected to what in one decision, as plain data for the experiment's map.
// Every line comes from a recorded answer or from what a revision kept. Nothing is guessed.
import { upper } from "@/experiment/measure";
import type { Graph } from "@/experiment/graph";
import { acceptance, CUTOFFS, priorities, share } from "./analytics";
import { latestRound, type Answers, type Decision } from "./types";

const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

export function connections(d: Decision, a: Answers): Graph {
  const now = latestRound(d)?.options ?? [];
  const graph: Graph = { nodes: [], edges: [] };
  const link = (from: string, to: string, says: readonly [string, string]) =>
    graph.edges.push({ id: `${from}>${to}`, from, to, says });

  for (const x of d.alternatives) {
    const asked = [...d.rounds].reverse().find((r) => r.options.includes(x.id));
    const live = asked && acceptance(a, asked.id, x.id);
    const answered = live && live.none < live.of;
    graph.nodes.push({
      id: x.id,
      kind:
        asked && !now.includes(x.id)
          ? "earlier"
          : x.from.length
            ? asked
              ? "morph"
              : "earlier"
            : "plan",
      title: `${x.letter}. ${x.name}`,
      text: [
        x.does,
        `Helps: ${x.helps}.`,
        `Costs: ${x.costs}.`,
        answered
          ? `${share(live.accepted, live.of)} could live with it in round ${asked.n}.`
          : "Nobody was asked whether they could live with it.",
      ],
    });
    for (const id of new Set(x.from.map((f) => f.id)))
      link(id, x.id, ["Gave a part to", "Made from"]);
  }
  for (const c of a.concerns) {
    const count = a.acceptance.filter((r) => r.concern === c.id).length;
    graph.nodes.push({
      id: c.id,
      kind: "concern",
      title: upper(c.text),
      text: [
        count ? `Given by ${people(count)}.` : "Raised between rounds.",
        d.replies[c.id] ? `Reply: ${d.replies[c.id]}` : "",
      ].filter(Boolean),
    });
    link(c.about, c.id, ["Concern about it", "About"]);
    for (const x of d.alternatives)
      if (x.answers.includes(c.id)) link(c.id, x.id, ["Led to", "Written to answer"]);
  }
  for (const p of priorities(d, a).filter((x) => x.kind === "shared")) {
    graph.nodes.push({
      id: p.statement.id,
      kind: "need",
      title: p.statement.text,
      text: [
        `Important to ${share(p.important, p.rated)} of the people who scored it, and to at least ${CUTOFFS.shared * 100}% of every group.`,
      ],
    });
    for (const g of p.groups)
      link(g.option, p.statement.id, [
        "Important to people who put it first",
        "Matters to people who first chose",
      ]);
  }
  return graph;
}
