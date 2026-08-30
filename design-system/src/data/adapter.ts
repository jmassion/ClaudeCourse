// Swappable data-adapter interface (see docs/VISION.md Phase 3).
//
// Feature code should depend on this interface, never on a specific backend
// SDK. The Supabase implementation is the first (and for now, only) adapter;
// swapping backends later means writing a new adapter, not touching callers.

export interface DataAdapter {
  get<T>(collection: string, id: string): Promise<T | null>;
  list<T>(collection: string, query?: Record<string, unknown>): Promise<T[]>;
  put<T>(collection: string, id: string, value: T): Promise<void>;
  remove(collection: string, id: string): Promise<void>;
  subscribe<T>(collection: string, onChange: (value: T) => void): () => void;
}
