/**
 * Контракты будущей интеграции предметного модуля «Теория» в основную платформу Ryoku.
 *
 * Здесь описаны ТОЛЬКО точки подключения (интерфейсы). Реализация авторизации,
 * общей БД, глобального поиска и профилей пользователей выполняется основной платформой Ryoku.
 */

export interface UserContext {
  userId: string | null;
  displayName?: string;
  role?: 'student' | 'editor' | 'admin' | 'guest';
  isAuthenticated: boolean;
}

export interface TopicProgressRecord {
  subjectId: string;
  topicId: string;
  subtopicId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  lastReadAt: string;
  readingProgressPercent?: number;
  reviewFlagsCount?: number;
}

export interface ProgressService {
  getSubjectProgress(subjectId: string): TopicProgressRecord[];
  markSubtopicRead(
    subjectId: string,
    topicId: string,
    subtopicId: string,
    completed: boolean
  ): void;
  recordVisit(subjectId: string, topicId: string, subtopicId: string): void;
}

export type GlobalSearchContentType =
  | 'topic'
  | 'subtopic'
  | 'definition'
  | 'formula'
  | 'diagram'
  | 'table'
  | 'process'
  | 'paragraph'
  | 'list'
  | 'note'
  | 'exam_question';

export interface GlobalSearchIndexEntry {
  subjectId: string;
  topicId: string;
  subtopicId?: string;
  blockId?: string;
  title: string;
  keywords: string[];
  snippet: string;
  contentType: GlobalSearchContentType;
  route: string;
  bookPageNumber?: string;
  status?: 'verified' | 'auto_ocr' | 'needs_review' | 'conflict';
}

export interface GlobalSearchService {
  registerSubjectIndex(subjectId: string, entries: GlobalSearchIndexEntry[]): void;
  clearSubjectIndex?(subjectId: string): void;
}

export interface FavoriteRecord {
  subjectId: string;
  topicId: string;
  subtopicId: string;
  title: string;
  savedAt: string;
}

export interface FavoritesService {
  getFavorites(subjectId: string): FavoriteRecord[];
  isFavorite(subjectId: string, subtopicId: string): boolean;
  toggleFavorite(record: Omit<FavoriteRecord, 'savedAt'>): boolean;
}

export interface HistoryEntry {
  subjectId: string;
  topicId: string;
  subtopicId: string;
  title: string;
  visitedAt: string;
}

export interface HistoryService {
  getRecent(subjectId: string, limit?: number): HistoryEntry[];
  pushEntry(entry: Omit<HistoryEntry, 'visitedAt'>): void;
}

export interface NavigationContext {
  basePath: string;
  buildRoute(topicId: string, subtopicId?: string, blockId?: string): string;
  navigate?(route: string): void;
}

export interface SettingsContext {
  serifReading: boolean;
  setSerifReading?(value: boolean): void;
  locale: 'ru';
}

export interface NotificationService {
  notify(message: string, tone?: 'info' | 'success' | 'warning'): void;
}

export interface StudyAiCheckRequest {
  question: string;
  referenceAnswer: string;
  userAnswer: string;
  keyPoints: string[];
}

export interface StudyAiCheckResult {
  score: number;
  feedback: string;
  coveredPoints: string[];
  missingPoints: string[];
}

export interface StudyAiGeneratedCard {
  prompt: string;
  answer: string;
  hint?: string;
  type: 'definition' | 'reverse' | 'classification' | 'comparison' | 'sequence' | 'cloze' | 'diagram';
  sourceBlockId: string;
}

/**
 * Опциональный контракт для будущего подключения AI-проверки свободных ответов
 * и генерации карточек. В Этапе 1 приложение работает полностью автономно без AI.
 */
export interface StudyAiAdapter {
  isAvailable(): boolean;
  gradeFreeAnswer(request: StudyAiCheckRequest): Promise<StudyAiCheckResult>;
  suggestFlashcards(context: {
    topicId: string;
    subtopicId: string;
    sourceText: string;
    blockIds: string[];
  }): Promise<StudyAiGeneratedCard[]>;
}

export interface RyokuIntegrationAdapters {
  userContext: UserContext;
  progressService: ProgressService;
  searchService: GlobalSearchService;
  favoritesService: FavoritesService;
  historyService: HistoryService;
  navigationContext: NavigationContext;
  settingsContext: SettingsContext;
  notificationService: NotificationService;
  studyAiAdapter?: StudyAiAdapter;
}

