type Round = { count: number; order: { id: string; place: number; avg: number }[] | null; live: { total: number; yes: number; but: number; no: number; unanswered: number } | null; shown: boolean; closed: boolean; organizer: boolean };
export interface AtlasStorage {
  canEdit(category: string, id: string): boolean;
  canSave(category: string, id: string, value: unknown): boolean;
  /** Why a save would be refused, or '' when it is allowed. */
  refusal(category: string, id: string, value: unknown): string;
  locked(category: string, id: string): boolean;
  isTest(category: string, id: string): boolean;
  signedIn(): boolean;
  /** Loads the atlas again, after a failed load. */
  reload(): void;
  group(id: string): { closed: boolean; shown: string | null; organizer: boolean; rounds: Record<string, { count: number }> };
  groupIds(): string[];
  round(group: string, round: string): Round;
  write(category: string, id: string, value: unknown): Promise<void>;
  showResult(group: string, round: string | null): Promise<void>;
  closeGroup(group: string, closed: boolean): Promise<void>;
  markTest(category: string, id: string, test: boolean): Promise<void>;
  linkEntry(category: string, id: string, email: string): Promise<void>;
  subscribe(onData: (data: Record<string, Record<string, unknown>>) => void, onError: () => void): () => void;
}
export function mountAtlas(storage: AtlasStorage, guide: (conversation: { mode?: 'guide' | 'ask'; context: string; messages: { role: 'user' | 'assistant'; content: string }[] }, options: { onText: (chunk: {text: string}) => void }) => Promise<{text: string}>, navigatePage: (path: string, hash: string) => void, insight: (request: unknown) => Promise<unknown>): () => void;
