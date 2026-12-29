export interface AtlasStorage {
  canEdit(category: string, id: string, facilitate?: boolean): boolean;
  canSave(category: string, id: string, value: unknown): boolean;
  locked(category: string, id: string): boolean;
  signedIn(): boolean;
  write(category: string, id: string, value: unknown): Promise<void>;
  subscribe(onData: (data: Record<string, Record<string, unknown>>) => void, onError: () => void): () => void;
}
export function mountAtlas(storage: AtlasStorage, guide: (prompt: string, options: { onText: (chunk: {text: string}) => void }) => Promise<{text: string}>, navigatePage: (path: string, hash: string) => void): () => void;
