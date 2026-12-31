// Every number that limits Arti lives here. The server enforces them; the page only reads them to show hints.
export const ARTI_LIMITS = {
  /** Questions a day for one guest, counted per anonymous session. */
  guestPerSession: 5,
  /** Questions a day for all guests on one network address. */
  guestPerAddress: 40,
  /** Questions a day across all guests. */
  guestTotal: 200,
  /** Questions a day for each signed-in or invited person. */
  memberPerPerson: 30,
  /** Questions a day shared by everyone who joined through one invite link, on top of each person's own limit. */
  inviteLinkTotal: 100,
  /** Find common ground and Create a Morph, together: how many a day for each signed-in person. */
  insightPerPerson: 10,
  /** The same two tools, a day across everyone. */
  insightTotal: 200,
  /** Longest question, in characters. */
  questionChars: 500,
  /** Longest answer, in tokens. */
  answerTokens: 300,
  /** The counters start again at midnight in this time zone. */
  resetZone: 'America/New_York',
  /** A hashed network address is deleted within this many hours. */
  addressKeptHours: 48,
  /** Purge one hour before the retention deadline; the database runs the cleanup hourly. */
  addressPurgeHours: 47,
} as const;
/** Today's date where the counters reset, as YYYY-MM-DD. */
export function artiDay(now: Date = new Date()): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: ARTI_LIMITS.resetZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map((x) => [x.type, x.value]));
  return `${p['year']}-${p['month']}-${p['day']}`;
}
export const ARTI_TEXT = {
  near: "Please don't share private information. You're chatting with AI.",
  personal: "You've used today's free questions. Sign in to keep going.",
  busy: 'Arti is busy today. Please try again tomorrow, or sign in.',
  member: 'You’ve used today’s questions. They start again at midnight Eastern time.',
  shared: 'Your group has used today’s shared questions for this invite link. They start again at midnight Eastern time, or sign in to keep asking.',
  insightPersonal: 'You’ve used today’s common ground and Morph requests. They start again at midnight Eastern time.',
  insightBusy: 'Arti has reached today’s limit for common ground and Morphs. Please try again tomorrow.',
  hidden: "The organizer hasn't shown that result yet.",
  signin: 'Sign in at the top of the page, or open your invite link, to ask Arti.',
} as const;
