import type { GroupView } from "./view";

export type ReviewSnapshot = {
  id: string;
  group_id: string;
  round_key: string;
  result_key: string;
  options: unknown;
  group_order: unknown;
  rankings_count: number;
  wording_recorded_at_reveal: boolean;
  current: boolean;
  recorded_at: string;
};
export type ReviewAnswer = {
  id: string;
  snapshot_id: string;
  answer_kind: string;
  condition_text: string;
  current: boolean;
};
export type OwnerReply = {
  review_answer_id: string;
  reply: string;
  proposed_revision: string;
  recorded_at: string;
};
export type ReviewRound = {
  id: string;
  round: string;
  current: boolean;
  at: string;
  wordingAtReveal: boolean;
  options: { id: string; label: string; detail: string }[];
  order: { id: string; place: number }[];
  counts: { total: number; yes: number; but: number; no: number; unanswered: number };
  conditions: {
    id: string;
    kind: string;
    text: string;
    current: boolean;
    replies: { text: string; revision: string; at: string }[];
  }[];
};
export type DecisionReview = {
  organizer: boolean;
  closed: boolean;
  rounds: ReviewRound[];
  unrecorded: { round: string; count: number }[];
};

const objects = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v)
    ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    : [];
/** Extends buildView, never replaces its per-round permission boundary. No source refs, names or participant timestamps leave here. */
export function buildDecisionReview(
  group: GroupView | undefined,
  snapshots: ReviewSnapshot[],
  answers: ReviewAnswer[],
  replies: OwnerReply[],
): DecisionReview {
  const out: DecisionReview = {
    organizer: !!group?.organizer,
    closed: !!group?.closed,
    rounds: [],
    unrecorded: [],
  };
  if (!group) return out;
  const allowed = (round: string) =>
    group.shown.includes(round) &&
    !!group.rounds[round]?.full &&
    (group.rounds[round]?.count ?? 0) >= 3;
  for (const s of snapshots) {
    if (!allowed(s.round_key)) continue;
    const aa = answers.filter((a) => a.snapshot_id === s.id),
      live = aa.filter((a) => a.current);
    const yes = live.filter((a) => a.answer_kind === "yes").length,
      but = live.filter((a) => a.answer_kind === "but").length,
      no = live.filter((a) => a.answer_kind === "no").length;
    out.rounds.push({
      id: s.id,
      round: s.round_key,
      current: s.current,
      at: s.recorded_at,
      wordingAtReveal: s.wording_recorded_at_reveal,
      options: objects(s.options).map((x) => ({
        id: String(x["id"] ?? ""),
        label: String(x["label"] ?? ""),
        detail: String(x["detail"] ?? ""),
      })),
      order: objects(s.group_order).map((x) => ({
        id: String(x["id"] ?? ""),
        place: Number(x["place"] ?? 0),
      })),
      counts: {
        total: s.rankings_count,
        yes,
        but,
        no,
        unanswered: Math.max(0, s.rankings_count - yes - but - no),
      },
      conditions: aa
        .filter((a) => a.answer_kind !== "yes")
        .map((a) => ({
          id: a.id,
          kind: a.answer_kind,
          text: a.condition_text,
          current: s.current && a.current,
          replies: replies
            .filter((r) => r.review_answer_id === a.id)
            .map((r) => ({ text: r.reply, revision: r.proposed_revision, at: r.recorded_at })),
        })),
    });
  }
  for (const [round, s] of Object.entries(group.rounds))
    if (allowed(round) && !out.rounds.some((r) => r.round === round))
      out.unrecorded.push({ round, count: s.count });
  return out;
}
/** Old versions/changed conditions and missing reasons never stand in for a written owner reply. */
export function unansweredConditions(review: DecisionReview): number {
  return review.rounds
    .filter((r) => r.current)
    .flatMap((r) => r.conditions)
    .filter((c) => c.current && !c.replies.some((r) => r.text.trim())).length;
}

/** An unrevealed/small round has no current group order to accept; closure must not require a fabricated result. */
export const reviewNeedsVerification = (shown: boolean, count: number): boolean =>
  shown && count >= 3;
