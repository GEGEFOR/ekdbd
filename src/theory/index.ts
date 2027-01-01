export { TheoryModule } from './TheoryModule';
export type { TheoryModuleProps, TheorySubView } from './TheoryModule';
export { createLocalStorageAdapter, defaultStorageAdapter } from './storage';
export { MERGED_KNOWLEDGE_BASE } from './data';
export { INITIAL_DEMO_KNOWLEDGE_BASE } from './demoData';
export { searchKnowledgeBase, normalizeText, stemRussian, tokenizeQuery } from './search';
export {
  computeKnowledgeBaseStats,
  getAdjacentSubtopics,
  getRelatedForSubtopic,
  RELATION_LABELS,
  SOURCE_LABEL_META,
  VERIFICATION_LABELS,
} from './relations';
export {
  buildGlobalSearchIndex,
  createMockAdapters,
  downloadJsonFile,
  exportKnowledgeBaseJson,
} from './integration';
export type {
  FavoriteRecord,
  FavoritesService,
  GlobalSearchContentType,
  GlobalSearchIndexEntry,
  GlobalSearchService,
  HistoryEntry,
  HistoryService,
  NavigationContext,
  NotificationService,
  ProgressService,
  RyokuIntegrationAdapters,
  SettingsContext,
  TopicProgressRecord,
  UserContext,
} from './integration';
export type * from './types';
