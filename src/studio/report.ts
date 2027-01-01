// The decision report as plain data, and as a table for a spreadsheet. The report page and the exports all read this.
import { ANSWERS, groupLines } from "@/experiment/measure";
import {
  acceptance,
  acceptanceIn,
  canShow,
  currentConcerns,
  CUTOFFS,
  firstChoiceGroups,
  inFocus,
  MIN_TO_SHOW,
  participation,
  preferences,
  priorities,
  share,
  unanswered,
  whatWouldChange,
} from "./analytics";
import { UNAVAILABLE } from "./ranking-adapter";
import { altName, latestRound, type Answers, type Decision } from "./types";

const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** Everything the dashboard and report draw, worked out once from the answers. */
export function findings(d: Decision, a: Answers) {
  const focus = inFocus(d, a);
  const groups = firstChoiceGroups(d, a);
  return {
    ready: canShow(d, a),
    part: participation(d, a),
    rounds: d.rounds.map((round) => ({
      round,
      places: preferences(d, a, round.id),
      live: acceptanceIn(d, a, round.id),
    })),
    priorities: priorities(d, a),
    focus: focus && {
      ...focus,
      name: altName(d, focus.option),
      all: acceptance(a, focus.round, focus.option),
      byFirst: groups.map((g) => ({
        option: g.option,
        result: acceptance(a, focus.round, focus.option, g.people),
      })),
      /** In a very small group, a count by first choice points at one person (DR-06). */
      byFirstSafe: groups.every((g) => !g.people.size || g.people.size >= CUTOFFS.minGroup),
      needs: whatWouldChange(a, focus.round, focus.option),
    },
    concerns: currentConcerns(d, a),
    unanswered: unanswered(d, a),
  };
}
export type Findings = ReturnType<typeof findings>;

export function summary(d: Decision, f: Findings): string[] {
  const out: string[] = [];
  const { part, focus } = f;
  out.push(
    part.expected === null
      ? `${people(part.took)} took part in ${d.rounds.length === 1 ? "one round" : `${d.rounds.length} rounds`}.`
      : `${share(part.took, part.expected)} of the people expected took part, in ${d.rounds.length === 1 ? "one round" : `${d.rounds.length} rounds`}.`,
  );
  const first = f.rounds[0];
  if (first) out.push(groupLines(first.places, (id) => altName(d, id))[0] ?? "");
  if (focus) {
    const { all, name, byFirst } = focus;
    out.push(`${share(all.accepted, all.of)} said they support or can live with ${name}.`);
    if (!d.rounds[0]?.options.includes(focus.option))
      out.push(`${name} did not exist in round 1, so all of them first chose something else.`);
    else {
      const other = byFirst.filter((g) => g.option !== focus.option);
      const from = other.reduce((t, g) => t + g.result.accepted, 0);
      const of = other.reduce((t, g) => t + g.result.of, 0);
      if (of)
        out.push(`That includes ${share(from, of)} of the people who first chose something else.`);
    }
    out.push(
      `${people(all.counts.no)} said they cannot accept it, and ${people(all.none)} gave no answer. No answer is not counted as a yes.`,
    );
  }
  return out.filter(Boolean);
}

/** Next steps from fixed rules, never from a model. */
export function nextSteps(d: Decision, f: Findings): string[] {
  const out: string[] = [];
  const { focus, part } = f;
  if (f.unanswered.length)
    out.push(
      `Reply in writing to ${f.unanswered.length === 1 ? "the concern" : `the ${f.unanswered.length} concerns`} nobody has answered yet.`,
    );
  if (focus?.all.none)
    out.push(
      `Ask the ${people(focus.all.none)} who gave no answer about ${focus.name}. Their silence is not a yes.`,
    );
  if (part.missing)
    out.push(`Find out why ${people(part.missing)} of those expected did not take part.`);
  const split = f.priorities.filter((p) => p.kind === "different");
  if (split.length)
    out.push(
      `Talk about where groups differ most: “${split.map((p) => p.statement.text).join("” and “")}”`,
    );
  const top = focus?.needs.find((n) => n.concern);
  if (top && !d.outcome)
    out.push(
      `Consider a revision that answers this: “${top.concern!.text}” Then ask everyone again.`,
    );
  if (d.outcome?.followUp)
    out.push("Hold the follow-up, and report what was done and what was not.");
  return out;
}

export function limitations(d: Decision, f: Findings): string[] {
  const out = [
    d.source === "example"
      ? "Everything in this report is made up, to show what a report looks like."
      : "These are test answers, entered by whoever was trying this decision out. They are not a community’s answers.",
    "People chose whether to take part, so these counts describe them and nobody else.",
    UNAVAILABLE,
  ];
  if (f.part.took < 30)
    out.push("With this few people, one person’s answer can change what stands out.");
  if (f.priorities.length)
    out.push(
      `A shared priority is one that at least ${CUTOFFS.shared * 100}% of every group scored 4 or 5. That cut-off is a working guess, not a tested standard.`,
    );
  out.push(
    "Saying “I can live with this” records what someone said that day. It doesn’t predict what they will do.",
  );
  return out;
}

/** A cell that starts with one of these could run as a formula when a spreadsheet opens the file. */
const cell = (value: string | number) => {
  const raw = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};
/** Totals only. One row per person could show who said what in a small group (DR-06). */
export function csv(d: Decision, f: Findings): string {
  const rows: (string | number)[][] = [["Section", "Round", "Item", "Measure", "Count", "Out of"]];
  const name = (id: string) => altName(d, id);
  rows.push([
    "About",
    "",
    d.title,
    d.source === "example" ? "Made-up example" : "Test answers",
    "",
    "",
  ]);
  rows.push(["Participation", "", "Took part", "People", f.part.took, f.part.expected ?? ""]);
  if (f.ready) {
    for (const { round, places, live } of f.rounds) {
      for (const t of places)
        t.places.forEach((who, i) =>
          rows.push([
            "Ranking",
            round.n,
            name(t.id),
            `Place ${i + 1}`,
            who.length,
            t.places.flat().length,
          ]),
        );
      for (const r of live) {
        for (const [key, words] of ANSWERS)
          rows.push(["Could live with it", round.n, name(r.option), words, r.counts[key], r.of]);
        rows.push(["Could live with it", round.n, name(r.option), "No answer", r.none, r.of]);
      }
    }
    for (const p of f.priorities) {
      if (p.rated >= MIN_TO_SHOW)
        rows.push([
          "Priority",
          "",
          p.statement.text,
          "Important to everyone who scored it",
          p.important,
          p.rated,
        ]);
      for (const g of p.groups.filter((x) => x.rated >= CUTOFFS.minGroup))
        rows.push([
          "Priority",
          "",
          p.statement.text,
          `Important to people who first chose ${name(g.option)}`,
          g.important,
          g.rated,
        ]);
    }
    const round = latestRound(d)?.n ?? "";
    for (const n of f.focus?.needs ?? [])
      rows.push([
        "Concern",
        round,
        n.concern?.text ?? "No reason given",
        "People",
        n.people,
        f.focus!.all.of,
      ]);
  }
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
export const fileName = (d: Decision, kind: string) =>
  `${
    (d.title || "decision")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "decision"
  }-report.${kind}`;
