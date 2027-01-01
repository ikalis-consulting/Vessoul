// The shapes shared by the ranking and insights engine. Pure data: nothing here is saved or sent.

/** A person's own words about living with a result: yes, yes with a concern, or no. */
export type Answer = "yes" | "but" | "no";

export type Ballot = {
  /** Any stable key for one person. It is only compared, never shown. */
  participant: string;
  /** Every option once, favorite first. */
  order: readonly string[];
  /** When it was given. The latest of several rankings by one person counts. */
  at?: number;
  /** A ranking someone gave themselves is confirmed. One filled in on their behalf is a proxy and is never counted. */
  source?: "confirmed" | "proxy";
  /** The seat this person speaks for, such as "Renter". */
  perspective?: string;
  /** An explicit Live-With answer, and the exact result it was given for (DR-04). */
  acceptance?: { answer: Answer; version: string } | null;
};

export type MethodId = "legacy" | "borda";

export type DecisionInput = {
  options: readonly string[];
  ballots: readonly Ballot[];
  /** People or seats the group expects to hear from. Compared with `participant` and `perspective`. */
  expected?: readonly string[];
  /** The result people were asked about. Answers given for any other version are not counted. */
  version?: string;
  /** Which rule orders the options. The rule every real decision uses is `legacy`. */
  method?: MethodId;
};

export type Problem =
  "missing or unknown options" | "same option twice" | "replaced by a later ranking";

/** What came in, sorted into what counts and what does not. */
export type Intake = {
  counted: Ballot[];
  proxies: Ballot[];
  rejected: { ballot: Ballot; problem: Problem }[];
};

export type RankedOption = {
  id: string;
  /** 1 is first. Options that are level share a place. */
  place: number;
  tied: boolean;
  /** Borda points as a share of the most possible: 1 when everyone put it first, 0 when everyone put it last. */
  borda: number;
  averageRank: number;
};
export type Ranking = {
  method: MethodId;
  options: RankedOption[];
  winners: string[];
  /** Every group of options that share a place. */
  ties: string[][];
};
