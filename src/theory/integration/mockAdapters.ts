import {
  FavoriteRecord,
  GlobalSearchIndexEntry,
  HistoryEntry,
  RyokuIntegrationAdapters,
  TopicProgressRecord,
} from './contracts';

/**
 * Изолированные локальные mock-адаптеры ТОЛЬКО для автономного предпросмотра.
 * При переносе модуля в основной проект Ryoku этот файл заменяется на реальные сервисы
 * платформы (или удаляется полностью).
 *
 * Все ключи изолированы под префиксом `ryoku.preview.*`.
 */

const PROGRESS_KEY = 'ryoku.preview.progress.v1';
const FAVORITES_KEY = 'ryoku.preview.favorites.v1';
const HISTORY_KEY = 'ryoku.preview.history.v1';
const SETTINGS_KEY = 'ryoku.preview.settings.v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in standalone preview.
  }
}

export function createMockAdapters(subjectId: string): RyokuIntegrationAdapters {
  const registeredIndex = new Map<string, GlobalSearchIndexEntry[]>();

  return {
    userContext: {
      userId: null,
      displayName: 'Автономный просмотр',
      role: 'guest',
      isAuthenticated: false,
    },

    progressService: {
      getSubjectProgress(targetSubjectId: string): TopicProgressRecord[] {
        const all = readJson<TopicProgressRecord[]>(PROGRESS_KEY, []);
        return all.filter((r) => r.subjectId === targetSubjectId);
      },

      markSubtopicRead(
        targetSubjectId: string,
        topicId: string,
        subtopicId: string,
        completed: boolean
      ): void {
        const all = readJson<TopicProgressRecord[]>(PROGRESS_KEY, []);
        const idx = all.findIndex(
          (r) =>
            r.subjectId === targetSubjectId &&
            r.topicId === topicId &&
            r.subtopicId === subtopicId
        );
        const now = new Date().toISOString();
        const nextRecord: TopicProgressRecord = {
          subjectId: targetSubjectId,
          topicId,
          subtopicId,
          status: completed ? 'completed' : 'in_progress',
          lastReadAt: now,
          readingProgressPercent: completed ? 100 : 25,
        };
        if (idx >= 0) {
          all[idx] = nextRecord;
        } else {
          all.push(nextRecord);
        }
        writeJson(PROGRESS_KEY, all);
      },

      recordVisit(targetSubjectId: string, topicId: string, subtopicId: string): void {
        const all = readJson<TopicProgressRecord[]>(PROGRESS_KEY, []);
        const existing = all.find(
          (r) =>
            r.subjectId === targetSubjectId &&
            r.topicId === topicId &&
            r.subtopicId === subtopicId
        );
        const now = new Date().toISOString();
        if (existing) {
          existing.lastReadAt = now;
        } else {
          all.push({
            subjectId: targetSubjectId,
            topicId,
            subtopicId,
            status: 'in_progress',
            lastReadAt: now,
            readingProgressPercent: 10,
          });
        }
        writeJson(PROGRESS_KEY, all);
      },
    },

    searchService: {
      registerSubjectIndex(targetSubjectId: string, entries: GlobalSearchIndexEntry[]): void {
        registeredIndex.set(targetSubjectId, entries);
      },
      clearSubjectIndex(targetSubjectId: string): void {
        registeredIndex.delete(targetSubjectId);
      },
    },

    favoritesService: {
      getFavorites(targetSubjectId: string): FavoriteRecord[] {
        const all = readJson<FavoriteRecord[]>(FAVORITES_KEY, []);
        return all.filter((f) => f.subjectId === targetSubjectId);
      },
      isFavorite(targetSubjectId: string, subtopicId: string): boolean {
        const all = readJson<FavoriteRecord[]>(FAVORITES_KEY, []);
        return all.some((f) => f.subjectId === targetSubjectId && f.subtopicId === subtopicId);
      },
      toggleFavorite(record: Omit<FavoriteRecord, 'savedAt'>): boolean {
        const all = readJson<FavoriteRecord[]>(FAVORITES_KEY, []);
        const idx = all.findIndex(
          (f) => f.subjectId === record.subjectId && f.subtopicId === record.subtopicId
        );
        if (idx >= 0) {
          all.splice(idx, 1);
          writeJson(FAVORITES_KEY, all);
          return false;
        }
        all.unshift({ ...record, savedAt: new Date().toISOString() });
        writeJson(FAVORITES_KEY, all);
        return true;
      },
    },

    historyService: {
      getRecent(targetSubjectId: string, limit = 10): HistoryEntry[] {
        const all = readJson<HistoryEntry[]>(HISTORY_KEY, []);
        return all.filter((h) => h.subjectId === targetSubjectId).slice(0, limit);
      },
      pushEntry(entry: Omit<HistoryEntry, 'visitedAt'>): void {
        const all = readJson<HistoryEntry[]>(HISTORY_KEY, []);
        const filtered = all.filter(
          (h) => !(h.subjectId === entry.subjectId && h.subtopicId === entry.subtopicId)
        );
        filtered.unshift({ ...entry, visitedAt: new Date().toISOString() });
        writeJson(HISTORY_KEY, filtered.slice(0, 30));
      },
    },

    navigationContext: {
      basePath: `/subjects/${subjectId}/theory`,
      buildRoute(topicId: string, subtopicId?: string, blockId?: string): string {
        const params = new URLSearchParams();
        params.set('topic', topicId);
        if (subtopicId) params.set('subtopic', subtopicId);
        if (blockId) params.set('block', blockId);
        return `/subjects/${subjectId}/theory?${params.toString()}`;
      },
    },

    settingsContext: {
      serifReading: readJson<{ serifReading?: boolean }>(SETTINGS_KEY, {}).serifReading ?? true,
      setSerifReading(value: boolean): void {
        writeJson(SETTINGS_KEY, { serifReading: value });
      },
      locale: 'ru',
    },

    notificationService: {
      notify(): void {
        // Standalone preview shows subtle inline state updates without global toast chrome.
      },
    },
  };
}
