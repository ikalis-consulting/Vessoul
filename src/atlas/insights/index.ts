// One call for everything: the order, the comparisons, the counts and the insights.
import { countAcceptance } from "./acceptanceAnalysis";
import { measureSpread } from "./agreementAnalysis";
import {
  findInsights,
  THRESHOLDS,
  type Facts,
  type Insight,
  type Thresholds,
} from "./insightRules";
import { comparePairs } from "./pairwiseAnalysis";
import { collectBallots, rankOptions } from "./rankingEngine";
import { leaveOneOut } from "./stabilityAnalysis";
import type { DecisionInput, Intake } from "./types";

export { METHOD_NOTE, METHODS } from "./rankingEngine";
export { THRESHOLDS } from "./insightRules";
export type { Insight, InsightKind, Thresholds } from "./insightRules";
export type { Answer, Ballot, DecisionInput, MethodId } from "./types";

export type Analysis = Facts & { intake: Intake; insights: Insight[] };

/** Works everything out from the rankings handed in. It saves nothing and asks no server. */
export function analyzeDecision(
  input: DecisionInput,
  label?: (id: string) => string,
  thresholds: Partial<Thresholds> = {},
): Analysis {
  const { options, method = "legacy" } = input;
  const intake = collectBallots(input.ballots, options);
  const { counted } = intake;
  const heard = new Set(counted.flatMap((b) => [b.participant, b.perspective]));
  const expected = [...new Set(input.expected ?? [])];
  const facts: Facts = {
    ballots: counted.length,
    ranking: rankOptions(counted, options, method),
    pairwise: comparePairs(counted, options),
    agreement: measureSpread(counted, options),
    stability: leaveOneOut(counted, options, method),
    acceptance: countAcceptance(counted, input.version),
    asked: input.version !== undefined,
    participation: { expected: expected.length, missing: expected.filter((x) => !heard.has(x)) },
  };
  return {
    ...facts,
    intake,
    insights: findInsights(facts, label, { ...THRESHOLDS, ...thresholds }),
  };
}
