import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DecisionReviewView } from "@/components/DecisionReviewView";
import {
  buildDecisionReview,
  unansweredConditions,
  reviewNeedsVerification,
  type ReviewSnapshot,
  type ReviewAnswer,
} from "@/atlas/review";
import type { GroupView } from "@/atlas/view";
const group: GroupView = {
  closed: false,
  organizer: true,
  member: true,
  shown: ["a|b|c"],
  rounds: { "a|b|c": { count: 3, full: true } },
};
const snapshot: ReviewSnapshot = {
  id: "snapshot",
  group_id: "room:test",
  round_key: "a|b|c",
  result_key: "a>b>c",
  options: [{ id: "a", label: "Original words", detail: "" }],
  group_order: [{ id: "a", place: 1 }],
  rankings_count: 3,
  wording_recorded_at_reveal: true,
  current: true,
  recorded_at: "2027-01-01",
};
const answer: ReviewAnswer = {
  id: "condition",
  snapshot_id: "snapshot",
  answer_kind: "no",
  condition_text: "",
  current: true,
};
describe("Decision Review permission and exact-version rules", () => {
  it.each([
    [false, 3, false],
    [true, 2, false],
    [true, 3, true],
  ] as const)(
    "only a revealed group order needs closure verification (%s, %s)",
    (shown, count, needed) => {
      expect(reviewNeedsVerification(shown, count)).toBe(needed);
    },
  );
  it("requires a written reply even when a No has no reason", () => {
    const v = buildDecisionReview(group, [snapshot], [answer], []);
    expect(unansweredConditions(v)).toBe(1);
    expect(v.rounds[0]?.conditions[0]?.text).toBe("");
  });
  it("counts waiting conditions in words that fit the number", () => {
    const page = (answers: ReviewAnswer[]) =>
      renderToStaticMarkup(
        DecisionReviewView({
          question: "",
          data: buildDecisionReview(group, [snapshot], answers, []),
          error: "",
          loading: false,
          saving: "",
          drafts: {},
        }),
      );
    expect(page([answer])).toContain("1 current condition awaits a written owner response.");
    expect(page([answer, { ...answer, id: "other" }])).toContain("2 current conditions await a");
  });
  it("a written owner reply permits closure without forcing a Yes", () => {
    const v = buildDecisionReview(
      group,
      [snapshot],
      [answer],
      [
        {
          review_answer_id: "condition",
          reply: "We will review access before proceeding.",
          proposed_revision: "",
          recorded_at: "2027-01-01",
        },
      ],
    );
    expect(unansweredConditions(v)).toBe(0);
    expect(v.rounds[0]?.counts.no).toBe(1);
    expect(v.rounds[0]?.counts.unanswered).toBe(2);
  });
  it("a reply to an earlier condition does not answer a changed condition", () => {
    const v = buildDecisionReview(
      group,
      [snapshot],
      [
        { ...answer, current: false },
        { ...answer, id: "changed", condition_text: "Keep access open" },
      ],
      [
        {
          review_answer_id: "condition",
          reply: "Earlier reply",
          proposed_revision: "",
          recorded_at: "2027-01-01",
        },
      ],
    );
    expect(unansweredConditions(v)).toBe(1);
    expect(v.rounds[0]?.conditions).toHaveLength(2);
  });
  it("does not transfer replies between versions", () => {
    const v = buildDecisionReview(
      group,
      [
        { ...snapshot, current: false },
        { ...snapshot, id: "new" },
      ],
      [answer, { ...answer, id: "new-condition", snapshot_id: "new" }],
      [
        {
          review_answer_id: "condition",
          reply: "Earlier reply",
          proposed_revision: "",
          recorded_at: "2027-01-01",
        },
      ],
    );
    expect(unansweredConditions(v)).toBe(1);
  });
  it.each([
    { ...group, shown: [] },
    { ...group, organizer: false, member: false, rounds: { "a|b|c": { count: 3 } } },
    { ...group, rounds: { "a|b|c": { count: 2, full: true } } },
  ])("never exposes hidden or unauthorized history", (g) => {
    expect(buildDecisionReview(g, [snapshot], [answer], []).rounds).toEqual([]);
  });
  it("does not expose source identities or participant timestamps", () => {
    const v = buildDecisionReview(
      group,
      [snapshot],
      [
        {
          ...answer,
          source_response_id: "secret-source",
          owner_id: "secret-owner",
          recorded_at: "secret-time",
        } as ReviewAnswer,
      ],
      [],
    );
    expect(JSON.stringify(v)).not.toContain("secret-");
  });
  it("marks missing older wording rather than substituting current words", () => {
    const v = buildDecisionReview(group, [], [], []);
    expect(v.unrecorded).toEqual([{ round: "a|b|c", count: 3 }]);
  });
});
