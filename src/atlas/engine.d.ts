import type { DecisionReview } from './review';
type Round = { count: number; order: { id: string; place: number; avg: number }[] | null; live: { total: number; yes: number; but: number; no: number; unanswered: number } | null; shown: boolean; closed: boolean; organizer: boolean; /** This reader is sent every entry in the round, not only totals. */ full: boolean };
export interface AtlasStorage {
  canEdit(category: string, id: string): boolean;
  canSave(category: string, id: string, value: unknown): boolean;
  /** Why a save would be refused, or '' when it is allowed. */
  refusal(category: string, id: string, value: unknown): string;
  locked(category: string, id: string): boolean;
  isTest(category: string, id: string): boolean;
  /** The number this person goes by in the group, or 0 before others can see the entry. */
  alias(category: string, id: string): number;
  /** The real name on an entry. Empty for everyone but the group's organizers. */
  name(category: string, id: string): string;
  /** True for a signed-in account and for a participant who joined by invite link. */
  signedIn(): boolean;
  /** False until the first answer from the server. */
  loaded(): boolean;
  /** True only for a signed-in account. Organizer tools, common ground and Morphs need one; asking Arti does not. */
  account(): boolean;
  me(): { kind: 'account' } | { kind: 'participant'; name: string; role: string; group: string } | null;
  /** Loads the atlas again, after a failed load. */
  reload(): void;
  group(id: string): { closed: boolean; shown: string[]; organizer: boolean; member: boolean; rounds: Record<string, { count: number }> };
  groupIds(): string[];
  round(group: string, round: string): Round;
  write(category: string, id: string, value: unknown): Promise<void>;
  showResult(group: string, round: string, shown: boolean): Promise<void>;
  createInvite(group: string): Promise<string>;
  invites(group: string): Promise<{ id: string; createdAt: string; active: boolean; joined: number }[]>;
  revokeInvite(id: string): Promise<void>;
  inviteGroup(token: string): Promise<string | null>;
  join(token: string, name: string, role: string): Promise<{ returnToken: string; group: string }>;
  /** A signed-in account takes its place in the group an invite link opens. */
  joinAccount(token: string): Promise<{ group: string }>;
  openReturn(token: string): Promise<{ group: string; name: string }>;
  replaceReturn(): Promise<string>;
  deleteMine(): Promise<number>;
  leave(): Promise<void>;
  closeGroup(group: string, closed: boolean): Promise<void>;
  loadReview(group: string): Promise<DecisionReview>;
  ownerResponse(group: string, answer: string, reply: string, revision: string): Promise<void>;
  markTest(category: string, id: string, test: boolean): Promise<void>;
  linkEntry(category: string, id: string, email: string): Promise<void>;
  /** Old entries an organizer says this person made, waiting for their answer. */
  offers(): { collection: string; id: string; who: string }[];
  answerOffer(category: string, id: string, accept: boolean): Promise<void>;
  subscribe(onData: (data: Record<string, Record<string, unknown>>) => void, onError: () => void): () => void;
}
export function mountAtlas(storage: AtlasStorage, guide: (conversation: { mode?: 'guide' | 'ask'; at: { page: string; book?: string; q?: string; board?: string; example?: boolean }; messages: { role: 'user' | 'assistant'; content: string }[] }, options: { onText: (chunk: {text: string}) => void }) => Promise<{text: string}>, navigatePage: (path: string, hash: string) => void, insight: (request: unknown) => Promise<unknown>): () => void;
