import { TheoryKnowledgeBase, TheoryStorageAdapter } from './types';

const STORAGE_KEY = 'ryoku.theory.knowledge_base.v2.5';

export function createLocalStorageAdapter(key: string = STORAGE_KEY): TheoryStorageAdapter {
  return {
    load(): TheoryKnowledgeBase | null {
      try {
        if (typeof window === 'undefined' || !window.localStorage) {
          return null;
        }
        const raw = window.localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as TheoryKnowledgeBase;
        if (!parsed || !Array.isArray(parsed.topics) || !Array.isArray(parsed.sources)) {
          return null;
        }
        return parsed;
      } catch {
        return null;
      }
    },
    save(data: TheoryKnowledgeBase): void {
      try {
        if (typeof window === 'undefined' || !window.localStorage) {
          return;
        }
        window.localStorage.setItem(key, JSON.stringify(data));
      } catch {
        // Ignore quota errors gracefully; host Ryoku backend adapter can replace this layer.
      }
    },
    clear(): void {
      try {
        if (typeof window === 'undefined' || !window.localStorage) {
          return;
        }
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage errors.
      }
    },
  };
}

export const defaultStorageAdapter = createLocalStorageAdapter();
