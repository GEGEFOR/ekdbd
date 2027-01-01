import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookText,
  Check,
  Clock,
  Image as ImageIcon,
  Menu,
  Search,
} from 'lucide-react';
import {
  ContentBlock,
  DetailedViewMode,
  DiagramVersion,
  SourceLabel,
  TermReference,
  TheoryKnowledgeBase,
  TheoryStorageAdapter,
  VerificationStatus,
} from './types';
import { MERGED_KNOWLEDGE_BASE } from './data';
import { getSubtopicPageImages } from './data/helpers';
import { defaultStorageAdapter } from './storage';
import {
  computeKnowledgeBaseStats,
  findTopicAndSubtopic,
  getAdjacentSubtopics,
  getRelatedForSubtopic,
} from './relations';
import {
  buildGlobalSearchIndex,
  createMockAdapters,
  downloadJsonFile,
  exportKnowledgeBaseJson,
  RyokuIntegrationAdapters,
} from './integration';
import { SearchResult } from './search';
import { TopicSidebar } from './components/TopicSidebar';
import { BlockRenderer } from './components/BlockRenderer';
import { SupplementalSection } from './components/SupplementalSection';
import { RelatedTopicsPanel } from './components/RelatedTopicsPanel';
import { SearchPanel } from './components/SearchPanel';
import { DiagramLightbox } from './components/DiagramLightbox';
import { SourceTraceModal } from './components/SourceTraceModal';
import { SourcesQueueView } from './components/SourcesQueueView';
import { ExamPrepView } from './components/ExamPrepView';
import { HighlightedPdfScans } from './components/HighlightedPdfScans';
import { ReviewView } from './components/ReviewView';
import { FlashcardsFilterPreset, FlashcardsView } from './components/FlashcardsView';
import { PracticePreset, PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { BookReaderView } from './components/BookReaderView';
import { SubtopicVisualSummary } from './components/visual/SubtopicVisualSummary';
import { VisualExplanationModal } from './components/visual/VisualExplanationModal';
import { getVisualForBlock, getVisualsForSubtopic } from './visual';
import { loadPdfHighlights, PdfHighlightsMap, savePdfHighlights } from './highlights';
import {
  ActiveRecallItem,
  Flashcard,
  generateFlashcardsFromKB,
  isDueForReview,
  loadStudyState,
  QuizAttempt,
  ReviewRating,
  saveStudyState,
  scheduleReview,
  StudyState,
} from './study';

export type TheorySubView =
  | 'notes'
  | 'review'
  | 'flashcards'
  | 'practice'
  | 'exam'
  | 'progress'
  | 'sources'
  | 'book';

export interface TheoryModuleProps {
  /**
   * Подключаемый адаптер хранения для будущей интеграции с инфраструктурой Ryoku.
   * По умолчанию используется независимое хранилище localStorage.
   */
  storageAdapter?: TheoryStorageAdapter;
  /**
   * Начальные данные модуля (при отсутствии сохранённой версии в storageAdapter).
   */
  initialData?: TheoryKnowledgeBase;
  /**
   * Точки подключения к будущим общим сервисам платформы Ryoku
   * (прогресс, избранное, история, глобальный поиск, навигация, настройки).
   * В автономном режиме используются изолированные локальные mock-адаптеры.
   */
  adapters?: Partial<RyokuIntegrationAdapters>;
  /**
   * Показывать ли минимальную шапку автономного предпросмотра.
   * При встраивании в оболочку Ryoku можно передать false.
   */
  showStandaloneHeader?: boolean;
}

export function TheoryModule({
  storageAdapter = defaultStorageAdapter,
  initialData = MERGED_KNOWLEDGE_BASE,
  adapters,
  showStandaloneHeader = true,
}: TheoryModuleProps) {
  const [kb, setKb] = useState<TheoryKnowledgeBase>(() => storageAdapter.load() ?? initialData);

  const resolvedAdapters = useMemo<RyokuIntegrationAdapters>(() => {
    const fallback = createMockAdapters(kb.subject.id);
    return {
      userContext: adapters?.userContext ?? fallback.userContext,
      progressService: adapters?.progressService ?? fallback.progressService,
      searchService: adapters?.searchService ?? fallback.searchService,
      favoritesService: adapters?.favoritesService ?? fallback.favoritesService,
      historyService: adapters?.historyService ?? fallback.historyService,
      navigationContext: adapters?.navigationContext ?? fallback.navigationContext,
      settingsContext: adapters?.settingsContext ?? fallback.settingsContext,
      notificationService: adapters?.notificationService ?? fallback.notificationService,
    };
  }, [adapters, kb.subject.id]);

  const [subView, setSubView] = useState<TheorySubView>('notes');
  const [activeTopicId, setActiveTopicId] = useState<string>(kb.topics[0]?.id ?? '');
  const [activeSubtopicId, setActiveSubtopicId] = useState<string>(
    kb.topics[0]?.subtopics[0]?.id ?? ''
  );
  const [expandedTopicIds, setExpandedTopicIds] = useState<string[]>(
    kb.topics.map((t) => t.id)
  );
  const [continuousMode, setContinuousMode] = useState(false);
  const [readingMode, setReadingMode] = useState<'detailed' | 'concise' | 'scans'>('detailed');
  const [filterNeedsReview, setFilterNeedsReview] = useState(false);
  const [serifReading, setSerifReading] = useState<boolean>(
    resolvedAdapters.settingsContext.serifReading
  );
  const [completedSubtopicIds, setCompletedSubtopicIds] = useState<string[]>(() =>
    resolvedAdapters.progressService
      .getSubjectProgress(kb.subject.id)
      .filter((r) => r.status === 'completed')
      .map((r) => r.subtopicId)
  );
  const [favoriteSubtopicIds, setFavoriteSubtopicIds] = useState<string[]>(() =>
    resolvedAdapters.favoritesService.getFavorites(kb.subject.id).map((f) => f.subtopicId)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedBlockId, setHighlightedBlockId] = useState<string | null>(null);
  const [inspectingBlock, setInspectingBlock] = useState<ContentBlock | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    title: string;
    figureNumber: string;
    version: DiagramVersion;
  } | null>(null);
  const [visualBlockId, setVisualBlockId] = useState<string | null>(null);
  const [pdfHighlights, setPdfHighlights] = useState<PdfHighlightsMap>(() => loadPdfHighlights());
  const [studyState, setStudyState] = useState<StudyState>(() => loadStudyState());
  const [flashcardsPreset, setFlashcardsPreset] = useState<FlashcardsFilterPreset | undefined>(
    undefined
  );
  const [practicePreset, setPracticePreset] = useState<PracticePreset | undefined>(undefined);
  const [visitedSubtopicIds, setVisitedSubtopicIds] = useState<string[]>(() =>
    resolvedAdapters.progressService.getSubjectProgress(kb.subject.id).map((r) => r.subtopicId)
  );

  useEffect(() => {
    storageAdapter.save(kb);
  }, [kb, storageAdapter]);

  useEffect(() => {
    savePdfHighlights(pdfHighlights);
  }, [pdfHighlights]);

  useEffect(() => {
    saveStudyState(studyState);
  }, [studyState]);

  useEffect(() => {
    const entries = buildGlobalSearchIndex(kb, resolvedAdapters.navigationContext);
    resolvedAdapters.searchService.registerSubjectIndex(kb.subject.id, entries);
  }, [kb, resolvedAdapters.searchService, resolvedAdapters.navigationContext]);

  useEffect(() => {
    resolvedAdapters.settingsContext.setSerifReading?.(serifReading);
  }, [serifReading, resolvedAdapters.settingsContext]);

  useEffect(() => {
    if (!activeTopicId || !activeSubtopicId) return;
    resolvedAdapters.progressService.recordVisit(kb.subject.id, activeTopicId, activeSubtopicId);
    setVisitedSubtopicIds((prev) =>
      prev.includes(activeSubtopicId) ? prev : [...prev, activeSubtopicId]
    );
    const { subtopic } = findTopicAndSubtopic(kb, activeTopicId, activeSubtopicId);
    if (subtopic) {
      resolvedAdapters.historyService.pushEntry({
        subjectId: kb.subject.id,
        topicId: activeTopicId,
        subtopicId: activeSubtopicId,
        title: `${subtopic.number} ${subtopic.title}`,
      });
    }
  }, [kb, activeTopicId, activeSubtopicId, resolvedAdapters.progressService, resolvedAdapters.historyService]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!inInput && e.key === '/' && !searchOpen && !inspectingBlock && !lightboxState) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, inspectingBlock, lightboxState]);

  const stats = useMemo(() => computeKnowledgeBaseStats(kb), [kb]);
  const flashcards = useMemo(() => generateFlashcardsFromKB(kb), [kb]);
  const dueBadgeCount = useMemo(() => {
    const now = new Date();
    return flashcards.filter((c) => {
      const rev = studyState.reviews[c.id];
      return Boolean(rev && (isDueForReview(rev, now) || rev.lastRating === 'again'));
    }).length;
  }, [flashcards, studyState.reviews]);

  const { topic: activeTopic, subtopic: activeSubtopic } = useMemo(
    () => findTopicAndSubtopic(kb, activeTopicId, activeSubtopicId),
    [kb, activeTopicId, activeSubtopicId]
  );

  const isActiveCompleted = activeSubtopic ? completedSubtopicIds.includes(activeSubtopic.id) : false;
  const isActiveFavorite = activeSubtopic ? favoriteSubtopicIds.includes(activeSubtopic.id) : false;
  const isActiveInManualReview = activeSubtopic
    ? studyState.manualReviewSubtopicIds.includes(activeSubtopic.id)
    : false;

  const relatedItems = useMemo(() => {
    if (!activeTopic || !activeSubtopic) return [];
    return getRelatedForSubtopic(kb, activeTopic.id, activeSubtopic.id);
  }, [kb, activeTopic, activeSubtopic]);

  const adjacent = useMemo(() => {
    if (!activeTopic || !activeSubtopic) return {};
    return getAdjacentSubtopics(kb, activeTopic.id, activeSubtopic.id);
  }, [kb, activeTopic, activeSubtopic]);

  const visibleSupplements = useMemo(() => {
    if (!activeTopic) return [];
    return kb.supplements.filter((item) => {
      if (item.topicId !== activeTopic.id) return false;
      if (continuousMode) return true;
      return !item.subtopicId || item.subtopicId === activeSubtopic?.id;
    });
  }, [kb.supplements, activeTopic, activeSubtopic, continuousMode]);

  const handleToggleCompleted = () => {
    if (!activeTopic || !activeSubtopic) return;
    const next = !isActiveCompleted;
    resolvedAdapters.progressService.markSubtopicRead(
      kb.subject.id,
      activeTopic.id,
      activeSubtopic.id,
      next
    );
    setCompletedSubtopicIds((prev) =>
      next
        ? Array.from(new Set([...prev, activeSubtopic.id]))
        : prev.filter((id) => id !== activeSubtopic.id)
    );
  };

  const handleToggleFavorite = () => {
    if (!activeTopic || !activeSubtopic) return;
    const saved = resolvedAdapters.favoritesService.toggleFavorite({
      subjectId: kb.subject.id,
      topicId: activeTopic.id,
      subtopicId: activeSubtopic.id,
      title: `${activeSubtopic.number} ${activeSubtopic.title}`,
    });
    setFavoriteSubtopicIds((prev) =>
      saved
        ? Array.from(new Set([...prev, activeSubtopic.id]))
        : prev.filter((id) => id !== activeSubtopic.id)
    );
  };

  const handleExportJson = () => {
    downloadJsonFile(`${kb.subject.id}-knowledge-base.json`, exportKnowledgeBaseJson(kb));
    resolvedAdapters.notificationService.notify('Конспект экспортирован в JSON', 'success');
  };

  const handleExportSearchIndex = () => {
    const index = buildGlobalSearchIndex(kb, resolvedAdapters.navigationContext);
    downloadJsonFile(`${kb.subject.id}-search-index.json`, JSON.stringify(index, null, 2));
    resolvedAdapters.notificationService.notify('Поисковый индекс экспортирован', 'success');
  };

  const navigateTo = (topicId: string, subtopicId: string, blockId?: string) => {
    setSubView('notes');
    setActiveTopicId(topicId);
    setActiveSubtopicId(subtopicId);
    if (!expandedTopicIds.includes(topicId)) {
      setExpandedTopicIds((prev) => [...prev, topicId]);
    }
    if (blockId) {
      setHighlightedBlockId(blockId);
      setTimeout(() => {
        document.getElementById(blockId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      setTimeout(() => {
        setHighlightedBlockId((current) => (current === blockId ? null : current));
      }, 2800);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchResult = (result: SearchResult) => {
    setContinuousMode(false);
    navigateTo(result.topicId, result.subtopicId, result.blockId);
  };

  const handleTermClick = (ref: TermReference) => {
    navigateTo(ref.targetTopicId, ref.targetSubtopicId, ref.targetBlockId);
  };

  const handleDiagramVersionChange = (blockId: string, versionId: string) => {
    setKb((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      topics: prev.topics.map((topic) => ({
        ...topic,
        subtopics: topic.subtopics.map((sub) => ({
          ...sub,
          blocks: sub.blocks.map((block) =>
            block.id === blockId && block.type === 'diagram'
              ? { ...block, activeVersionId: versionId }
              : block
          ),
        })),
      })),
    }));
  };

  const handleOpenScanInLightbox = (title: string, imageUrl: string, bookPageNumber?: string) => {
    setLightboxState({
      title,
      figureNumber: bookPageNumber ? `Книга стр. ${bookPageNumber}` : 'Скан PDF',
      version: {
        id: `scan-${imageUrl}`,
        label: 'Оригинальная страница учебного пособия',
        sourceLabel: 'main_pdf',
        caption: title,
        nodes: [],
        edges: [],
        originalImageUrl: imageUrl,
      },
    });
  };

  const filterBlocksForMode = (blocks: ContentBlock[]): ContentBlock[] => {
    if (readingMode !== 'concise') return blocks;
    const essential = blocks.filter((b) => {
      if (b.type === 'definition' || b.type === 'formula' || b.type === 'diagram' || b.type === 'image' || b.type === 'process') {
        return true;
      }
      if (b.type === 'table' || b.type === 'comparative_table') return true;
      if (b.type === 'note' && (b.tone === 'review' || b.tone === 'warning')) return true;
      if (b.type === 'list') {
        const lowerTitle = (b.title ?? '').toLowerCase();
        if (lowerTitle.includes('контрольные вопросы') || lowerTitle.includes('список литературы')) {
          return false;
        }
        return true;
      }
      return false;
    });
    return essential.length > 0 ? essential : blocks;
  };

  const handleSaveBlockEdit = (
    blockId: string,
    payload: {
      editedText: string;
      status: VerificationStatus;
      sourceLabel: SourceLabel;
      summary: string;
    }
  ) => {
    const nowLabel = new Date().toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setKb((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      topics: prev.topics.map((topic) => ({
        ...topic,
        subtopics: topic.subtopics.map((sub) => ({
          ...sub,
          blocks: sub.blocks.map((block) => {
            if (block.id !== blockId) return block;
            const prevText =
              block.trace.editedText ??
              ('text' in block
                ? block.text
                : block.type === 'definition'
                ? block.definition
                : block.type === 'formula'
                ? block.description ?? block.latex
                : block.type === 'list'
                ? block.items.join('\n')
                : 'caption' in block
                ? block.caption
                : '');

            const newRevision = {
              id: `rev-${Date.now()}`,
              timestamp: nowLabel,
              author: 'Ручная правка',
              summary: payload.summary,
              previousText: prevText,
              newText: payload.editedText,
            };

            const nextTrace = {
              ...block.trace,
              editedText: payload.editedText,
              status: payload.status,
              sourceLabel: payload.sourceLabel,
              revisions: [newRevision, ...block.trace.revisions],
            };

            if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'note') {
              return { ...block, text: payload.editedText, trace: nextTrace };
            }
            if (block.type === 'definition') {
              return { ...block, definition: payload.editedText, trace: nextTrace };
            }
            if (block.type === 'formula') {
              return { ...block, description: payload.editedText, trace: nextTrace };
            }
            if (block.type === 'list') {
              return {
                ...block,
                items: payload.editedText
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
                trace: nextTrace,
              };
            }
            if (block.type === 'process') {
              return { ...block, description: payload.editedText, trace: nextTrace };
            }
            return { ...block, caption: payload.editedText, trace: nextTrace };
          }),
        })),
      })),
    }));
  };

  const handleJumpToFirstReview = () => {
    for (const topic of kb.topics) {
      for (const sub of topic.subtopics) {
        const flagged = sub.blocks.find(
          (b) => b.trace.status === 'needs_review' || b.trace.status === 'conflict'
        );
        if (flagged) {
          setContinuousMode(false);
          navigateTo(topic.id, sub.id, flagged.id);
          return;
        }
      }
    }
  };

  const handleSwitchSubView = (next: TheorySubView) => {
    setSubView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSetDetailedViewMode = (next: DetailedViewMode) => {
    setStudyState((prev) => ({
      ...prev,
      detailedViewMode: next,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleRateFlashcard = (card: Flashcard, rating: ReviewRating) => {
    setStudyState((prev) => {
      const nextReview = scheduleReview(
        prev.reviews[card.id],
        { itemId: card.id, topicId: card.topicId, subtopicId: card.subtopicId },
        rating
      );
      return {
        ...prev,
        reviews: { ...prev.reviews, [card.id]: nextReview },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleToggleFavoriteCard = (cardId: string) => {
    setStudyState((prev) => {
      const exists = prev.favoriteCardIds.includes(cardId);
      return {
        ...prev,
        favoriteCardIds: exists
          ? prev.favoriteCardIds.filter((id) => id !== cardId)
          : [...prev.favoriteCardIds, cardId],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleToggleManualSubtopic = (subtopicId: string) => {
    setStudyState((prev) => {
      const exists = prev.manualReviewSubtopicIds.includes(subtopicId);
      resolvedAdapters.notificationService.notify(
        exists ? 'Тема убрана из ручного повторения' : 'Тема добавлена в повторение',
        'info'
      );
      return {
        ...prev,
        manualReviewSubtopicIds: exists
          ? prev.manualReviewSubtopicIds.filter((id) => id !== subtopicId)
          : [...prev.manualReviewSubtopicIds, subtopicId],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleRecordActiveRecall = (item: ActiveRecallItem, rating: ReviewRating) => {
    const nowIso = new Date().toISOString();
    setStudyState((prev) => {
      const relatedCard = flashcards.find((c) => c.blockId === item.blockId);
      const nextReviews = { ...prev.reviews };
      if (relatedCard) {
        nextReviews[relatedCard.id] = scheduleReview(
          prev.reviews[relatedCard.id],
          {
            itemId: relatedCard.id,
            topicId: relatedCard.topicId,
            subtopicId: relatedCard.subtopicId,
          },
          rating
        );
      }
      return {
        ...prev,
        reviews: nextReviews,
        activeRecallResults: [
          ...prev.activeRecallResults.slice(-99),
          {
            itemId: item.id,
            subtopicId: item.subtopicId,
            topicId: item.topicId,
            rating,
            timestamp: nowIso,
          },
        ],
        updatedAt: nowIso,
      };
    });
  };

  const handleCompleteQuizAttempt = (attempt: QuizAttempt) => {
    setStudyState((prev) => {
      const mistakeSet = new Set(prev.mistakeKeys);
      for (const r of attempt.results) {
        if (r.correct) mistakeSet.delete(r.questionKey);
        else mistakeSet.add(r.questionKey);
      }
      return {
        ...prev,
        quizAttempts: [...prev.quizAttempts.slice(-49), attempt],
        mistakeKeys: Array.from(mistakeSet),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleOpenFlashcards = (filter: Omit<FlashcardsFilterPreset, 'nonce'>) => {
    setFlashcardsPreset({ ...filter, nonce: Date.now() });
    handleSwitchSubView('flashcards');
  };

  const handleOpenPractice = (preset: Omit<PracticePreset, 'nonce'>) => {
    setPracticePreset({ ...preset, nonce: Date.now() });
    handleSwitchSubView('practice');
  };

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      {showStandaloneHeader && (
        <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-5 sm:px-6 lg:px-8">
            <a
              href="#theory"
              onClick={(e) => {
                e.preventDefault();
                handleSwitchSubView('notes');
              }}
              className="font-serif text-lg font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 sm:text-xl"
            >
              Ryoku
            </a>

            <div className="relative min-w-0 flex-1">
              <nav
                className="flex min-w-0 items-center justify-start gap-4 overflow-x-auto no-scrollbar pr-4 sm:justify-center sm:gap-6 sm:pr-0"
                aria-label="Разделы предмета"
              >
                {(
                  [
                    { id: 'notes', label: 'Теория' },
                    { id: 'review', label: dueBadgeCount > 0 ? `Повторение (${dueBadgeCount})` : 'Повторение' },
                    { id: 'flashcards', label: 'Карточки' },
                    { id: 'practice', label: 'Проверка' },
                    { id: 'exam', label: 'Экзамен' },
                    { id: 'progress', label: 'Прогресс' },
                  ] as Array<{ id: TheorySubView; label: string }>
                ).map((item) => {
                  const active = subView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSwitchSubView(item.id)}
                      className={`relative flex min-h-[44px] items-center text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-sm ${
                        active
                          ? 'text-[var(--color-ryoku)]'
                          : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {item.label}
                      {active && (
                        <span
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--color-ryoku)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[var(--color-canvas)] to-transparent sm:hidden"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[var(--color-ryoku)] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5"
              aria-label="Открыть интеллектуальный поиск"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Поиск</span>
            </button>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {subView === 'sources' && (
          <SourcesQueueView
            sources={kb.sources}
            report={kb.report}
            reviewCount={stats.reviewCount}
            isStructureFinalized={kb.subject.isStructureFinalized}
            onJumpToReview={handleJumpToFirstReview}
            onExportJson={handleExportJson}
            onExportSearchIndex={handleExportSearchIndex}
          />
        )}

        {subView === 'review' && (
          <ReviewView
            kb={kb}
            cards={flashcards}
            studyState={studyState}
            onStartFlashcards={handleOpenFlashcards}
            onToggleManualSubtopic={handleToggleManualSubtopic}
            onNavigateToTopic={(topicId, subtopicId, blockId) => {
              setContinuousMode(false);
              navigateTo(topicId, subtopicId, blockId);
            }}
            onOpenQuizForSubtopic={(subtopicId) =>
              handleOpenPractice({ mode: 'quiz', scope: 'subtopic', subtopicId, autoStart: true })
            }
          />
        )}

        {subView === 'flashcards' && (
          <FlashcardsView
            kb={kb}
            cards={flashcards}
            studyState={studyState}
            preset={flashcardsPreset}
            onRateCard={handleRateFlashcard}
            onToggleFavoriteCard={handleToggleFavoriteCard}
            onNavigateToTopic={(topicId, subtopicId, blockId) => {
              setContinuousMode(false);
              navigateTo(topicId, subtopicId, blockId);
            }}
            onOpenDiagramImage={handleOpenScanInLightbox}
          />
        )}

        {subView === 'practice' && (
          <PracticeView
            kb={kb}
            studyState={studyState}
            preset={practicePreset}
            onRecordActiveRecall={handleRecordActiveRecall}
            onCompleteQuizAttempt={handleCompleteQuizAttempt}
            onNavigateToTopic={(topicId, subtopicId, blockId) => {
              setContinuousMode(false);
              navigateTo(topicId, subtopicId, blockId);
            }}
          />
        )}

        {subView === 'progress' && (
          <ProgressView
            kb={kb}
            cards={flashcards}
            studyState={studyState}
            completedSubtopicIds={completedSubtopicIds}
            visitedSubtopicIds={visitedSubtopicIds}
            onStartFlashcards={handleOpenFlashcards}
            onStartQuiz={(scope, subtopicId) =>
              handleOpenPractice({ mode: 'quiz', scope, subtopicId, autoStart: true })
            }
            onNavigateToTopic={(topicId, subtopicId) => {
              setContinuousMode(false);
              navigateTo(topicId, subtopicId);
            }}
            onOpenSources={() => handleSwitchSubView('sources')}
          />
        )}

        {subView === 'exam' && (
          <ExamPrepView
            questions={kb.examQuestions}
            onNavigateToTopic={(topicId, subtopicId) => {
              const targetSub =
                subtopicId ?? kb.topics.find((t) => t.id === topicId)?.subtopics[0]?.id;
              if (targetSub) navigateTo(topicId, targetSub);
            }}
            onOpenScan={(title, imageUrl) => handleOpenScanInLightbox(title, imageUrl)}
            onExpandVisualModal={(blockId) => setVisualBlockId(blockId)}
          />
        )}

        {subView === 'book' && (
          <BookReaderView
            kb={kb}
            highlightsMap={pdfHighlights}
            onChangeHighlights={setPdfHighlights}
            onOpenZoom={handleOpenScanInLightbox}
            onOpenSubtopic={(topicId, subtopicId) => {
              setContinuousMode(false);
              navigateTo(topicId, subtopicId);
            }}
            onExitBookMode={() => handleSwitchSubView('notes')}
          />
        )}

        {subView === 'notes' && (
          <>
            {!kb.subject.isStructureFinalized && (
              <div className="mb-6 flex flex-col gap-2 rounded-lg border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-review)] sm:mt-0" />
                  <p className="text-xs leading-snug text-[var(--color-ink)] sm:text-[13px]">
                    {kb.subject.activeNotice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchSubView('sources')}
                  className="self-start text-xs font-semibold text-[var(--color-review)] underline-offset-2 hover:underline whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
                >
                  Статус источников
                </button>
              </div>
            )}

            <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-medium text-[var(--color-ink)] cursor-pointer"
              >
                <Menu className="h-4 w-4" />
                <span>Темы и разделы</span>
              </button>

              <button
                type="button"
                onClick={() => setSerifReading((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink-secondary)] cursor-pointer"
                aria-label="Переключить шрифт чтения"
              >
                <BookText className="h-4 w-4" />
                <span>{serifReading ? 'С засечками' : 'Без засечек'}</span>
              </button>
            </div>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              <TopicSidebar
                topics={kb.topics}
                activeTopicId={activeTopicId}
                activeSubtopicId={activeSubtopicId}
                expandedTopicIds={expandedTopicIds}
                completedSubtopicIds={completedSubtopicIds}
                continuousMode={continuousMode}
                filterNeedsReview={filterNeedsReview}
                reviewCount={stats.reviewCount}
                mobileOpen={mobileMenuOpen}
                onCloseMobile={() => setMobileMenuOpen(false)}
                onToggleTopic={(topicId) =>
                  setExpandedTopicIds((prev) =>
                    prev.includes(topicId)
                      ? prev.filter((id) => id !== topicId)
                      : [...prev, topicId]
                  )
                }
                onSelectSubtopic={(topicId, subtopicId) => {
                  setContinuousMode(false);
                  navigateTo(topicId, subtopicId);
                }}
                onToggleContinuous={() => setContinuousMode((v) => !v)}
                onToggleReviewFilter={() => setFilterNeedsReview((v) => !v)}
                onOpenSearch={() => setSearchOpen(true)}
              />

              <div className="min-w-0 flex-1">
                {activeTopic && (continuousMode || activeSubtopic) && (
                  <div className="animate-ryoku-enter mx-auto max-w-[780px]">
                    <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                            <span>{activeTopic.number}</span>
                            {!continuousMode && activeSubtopic && (
                              <>
                                <span aria-hidden="true">/</span>
                                <span className="font-mono">{activeSubtopic.number}</span>
                              </>
                            )}
                            {activeTopic.isDemo && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-[var(--color-ryoku)]">
                                  Демонстрационная заготовка
                                </span>
                              </>
                            )}
                          </div>
                          <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-[30px] text-balance">
                            {continuousMode ? activeTopic.title : activeSubtopic?.title}
                          </h1>
                          {(continuousMode ? activeTopic.subtitle : activeSubtopic?.summary) && (
                            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                              {continuousMode ? activeTopic.subtitle : activeSubtopic?.summary}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSerifReading((v) => !v)}
                          className="hidden items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:text-[var(--color-ink)] lg:mt-6 lg:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
                          title="Переключить шрифт текста"
                        >
                          <BookText className="h-3.5 w-3.5" />
                          <span>{serifReading ? 'С засечками' : 'Без засечек'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1"
                          role="tablist"
                          aria-label="Формат отображения теории"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={readingMode === 'detailed'}
                            onClick={() => setReadingMode('detailed')}
                            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                              readingMode === 'detailed'
                                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                            }`}
                          >
                            Подробно
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={readingMode === 'concise'}
                            onClick={() => setReadingMode('concise')}
                            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                              readingMode === 'concise'
                                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                            }`}
                          >
                            Кратко
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={readingMode === 'scans'}
                            onClick={() => setReadingMode('scans')}
                            className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                              readingMode === 'scans'
                                ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                            }`}
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>Фото PDF</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSwitchSubView('book')}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ryoku)] transition-colors hover:border-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
                          title="Открыть все сканы учебника подряд как обычную книгу"
                        >
                          <BookText className="h-3.5 w-3.5" />
                          <span>Книга</span>
                        </button>

                        {!continuousMode && activeSubtopic && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleToggleCompleted}
                              aria-pressed={isActiveCompleted}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                isActiveCompleted
                                  ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{isActiveCompleted ? 'Прочитано' : 'Отметить прочитанным'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleToggleFavorite}
                              aria-pressed={isActiveFavorite}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                isActiveFavorite
                                  ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]'
                                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                              <span>{isActiveFavorite ? 'В избранном' : 'В избранное'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {readingMode === 'concise' && (
                      <div className="mt-5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/55 px-4 py-2.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                        Режим «Кратко» — ход мысли по шагам, ключевые определения, формулы, таблицы и вырезанные схемы.
                        Полный разбор доступен в «Подробно», оригинальные страницы учебника — во вкладке «Фото PDF».
                      </div>
                    )}

                    {readingMode === 'detailed' && !continuousMode && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                        <span className="text-xs text-[var(--color-ink-muted)]">
                          Внутри «Подробно»
                        </span>
                        <div
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-0.5"
                          role="tablist"
                          aria-label="Содержимое режима Подробно"
                        >
                          {(
                            [
                              { id: 'both', label: 'Всё вместе' },
                              { id: 'text', label: 'Пояснения' },
                              { id: 'scans', label: 'Скрины книги' },
                            ] as Array<{ id: DetailedViewMode; label: string }>
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              role="tab"
                              aria-selected={studyState.detailedViewMode === opt.id}
                              onClick={() => handleSetDetailedViewMode(opt.id)}
                              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                studyState.detailedViewMode === opt.id
                                  ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-7 space-y-6">
                      {(continuousMode ? activeTopic.subtopics : activeSubtopic ? [activeSubtopic] : []).map(
                        (sub) => {
                          const subPageScans = getSubtopicPageImages(sub.blocks);
                          const displayBlocks = filterBlocksForMode(sub.blocks);

                          return (
                            <section key={sub.id} className="space-y-6">
                              {continuousMode && (
                                <div className="border-t border-[var(--color-border)] pt-6 first:border-t-0 first:pt-0">
                                  <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                                    {sub.number}
                                  </p>
                                  <h2 className="mt-1 font-serif text-xl font-semibold text-[var(--color-ink)]">
                                    {sub.title}
                                  </h2>
                                  {sub.summary && (
                                    <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                                      {sub.summary}
                                    </p>
                                  )}
                                </div>
                              )}

                              {readingMode === 'scans' ? (
                                <HighlightedPdfScans
                                  subtopicLabel={`${sub.number} ${sub.title}`}
                                  scans={subPageScans}
                                  highlightsMap={pdfHighlights}
                                  onChangeHighlights={setPdfHighlights}
                                  onOpenZoom={handleOpenScanInLightbox}
                                  defaultShowAll
                                  heading="Оригинальные страницы учебника (Фото PDF)"
                                  description="Все страницы раздела из ваших PDF-файлов. Включите «Маркер», чтобы выделить нужные места — выделения синхронизируются с режимом «Подробно»."
                                />
                              ) : (
                                <>
                                  {readingMode === 'concise' && sub.keyFlow && sub.keyFlow.length > 0 && (
                                    <div className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] p-5">
                                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ryoku)]">
                                        Суть и ход мысли
                                      </h3>
                                      <ol className="mt-3 space-y-2.5">
                                        {sub.keyFlow.map((step, idx) => (
                                          <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--color-ink)]">
                                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-ryoku-soft)] font-mono text-[11px] font-semibold text-[var(--color-ryoku)]">
                                              {idx + 1}
                                            </span>
                                            <span>{step}</span>
                                          </li>
                                        ))}
                                      </ol>
                                    </div>
                                  )}
                                  {(readingMode !== 'detailed' ||
                                    continuousMode ||
                                    studyState.detailedViewMode !== 'scans') &&
                                    displayBlocks.map((block) => (
                                      <BlockRenderer
                                        key={block.id}
                                        block={block}
                                        isHighlighted={highlightedBlockId === block.id}
                                        serifReading={serifReading}
                                        onTermClick={handleTermClick}
                                        onInspectSource={(blk) => setInspectingBlock(blk)}
                                        onDiagramVersionChange={handleDiagramVersionChange}
                                        onOpenDiagramLightbox={(title, figureNumber, version) =>
                                          setLightboxState({ title, figureNumber, version })
                                        }
                                        onOpenVisualExplanation={(blockId) => setVisualBlockId(blockId)}
                                      />
                                    ))}

                                  {readingMode === 'detailed' &&
                                    !continuousMode &&
                                    studyState.detailedViewMode !== 'text' &&
                                    subPageScans.length > 0 && (
                                      <HighlightedPdfScans
                                        subtopicLabel={`${sub.number} ${sub.title}`}
                                        scans={subPageScans}
                                        highlightsMap={pdfHighlights}
                                        onChangeHighlights={setPdfHighlights}
                                        onOpenZoom={handleOpenScanInLightbox}
                                        defaultShowAll={studyState.detailedViewMode === 'scans'}
                                        heading="Скриншоты вашего PDF (с выделением)"
                                        description="Оригинальные страницы учебника прямо внутри режима «Подробно». Включите «Маркер», выберите цвет и выделите нужные фрагменты поверх скана."
                                      />
                                    )}

                                  <SubtopicVisualSummary
                                    subtopicNumber={sub.number}
                                    specs={getVisualsForSubtopic(sub.id)}
                                    onOpenVisual={(blockId) => setVisualBlockId(blockId)}
                                  />

                                  {!continuousMode && activeSubtopic && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                                      <span className="text-xs text-[var(--color-ink-muted)]">
                                        Закрепление раздела {sub.number}
                                      </span>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleToggleManualSubtopic(sub.id)}
                                          aria-pressed={isActiveInManualReview}
                                          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                            isActiveInManualReview
                                              ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                                              : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                                          }`}
                                        >
                                          {isActiveInManualReview
                                            ? 'В очереди повторения'
                                            : 'В повторение'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleOpenFlashcards({
                                              mode: 'all',
                                              subtopicId: sub.id,
                                            })
                                          }
                                          className="rounded-md border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
                                        >
                                          Карточки по теме
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleOpenPractice({
                                              mode: 'quiz',
                                              scope: 'subtopic',
                                              subtopicId: sub.id,
                                              autoStart: true,
                                            })
                                          }
                                          className="rounded-md bg-[var(--color-ryoku)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] whitespace-nowrap cursor-pointer"
                                        >
                                          Мини-тест по теме
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </section>
                          );
                        }
                      )}
                    </div>

                    <SupplementalSection items={visibleSupplements} />

                    <div className="mt-6 xl:hidden">
                      <RelatedTopicsPanel
                        relations={relatedItems}
                        onNavigate={(tId, sId, bId) => {
                          setContinuousMode(false);
                          navigateTo(tId, sId, bId);
                        }}
                      />
                    </div>

                    {!continuousMode && (adjacent.prev || adjacent.next) && (
                      <nav
                        className="mt-10 grid gap-3 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2"
                        aria-label="Последовательный переход между подтемами"
                      >
                        {adjacent.prev ? (
                          <button
                            type="button"
                            onClick={() => navigateTo(adjacent.prev!.topic.id, adjacent.prev!.subtopic.id)}
                            className="group flex flex-col items-start rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition-colors hover:border-[var(--color-ryoku)] cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                              <ArrowLeft className="h-3.5 w-3.5" />
                              <span>Предыдущий раздел</span>
                            </span>
                            <span className="mt-1 text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-ryoku)]">
                              {adjacent.prev.subtopic.number} · {adjacent.prev.subtopic.title}
                            </span>
                          </button>
                        ) : (
                          <div />
                        )}

                        {adjacent.next && (
                          <button
                            type="button"
                            onClick={() => navigateTo(adjacent.next!.topic.id, adjacent.next!.subtopic.id)}
                            className="group flex flex-col items-end rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-right transition-colors hover:border-[var(--color-ryoku)] cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)]">
                              <span>Следующий раздел</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                            <span className="mt-1 text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-ryoku)]">
                              {adjacent.next.subtopic.number} · {adjacent.next.subtopic.title}
                            </span>
                          </button>
                        )}
                      </nav>
                    )}
                  </div>
                )}
              </div>

              <aside className="hidden w-72 shrink-0 xl:block xl:sticky xl:top-20 xl:self-start">
                <div className="space-y-4">
                  <RelatedTopicsPanel
                    relations={relatedItems}
                    onNavigate={(tId, sId, bId) => {
                      setContinuousMode(false);
                      navigateTo(tId, sId, bId);
                    }}
                  />

                  <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <h3 className="text-sm font-semibold text-[var(--color-ink)]">Сводка базы</h3>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-[var(--color-ink-muted)]">Частей основного PDF</dt>
                        <dd className="font-mono font-medium tabular-nums text-[var(--color-ryoku)]">
                          {stats.mainPdfPartsReceived} / {stats.mainPdfPartsExpected}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[var(--color-ink-muted)]">Глав / подтем</dt>
                        <dd className="font-mono tabular-nums text-[var(--color-ink)]">
                          {stats.topicsCount} / {stats.subtopicsCount}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[var(--color-ink-muted)]">Прочитано</dt>
                        <dd className="font-mono tabular-nums text-[var(--color-ryoku)]">
                          {completedSubtopicIds.length} / {stats.subtopicsCount}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[var(--color-ink-muted)]">Схем / таблиц</dt>
                        <dd className="font-mono tabular-nums text-[var(--color-ink)]">
                          {stats.diagramsCount} / {stats.tablesCount}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[var(--color-ink-muted)]">Требует проверки</dt>
                        <dd className="font-mono tabular-nums text-[var(--color-review)]">
                          {stats.reviewCount}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-4 space-y-2">
                      <button
                        type="button"
                        onClick={() => handleSwitchSubView('book')}
                        className="w-full rounded-md bg-[var(--color-ryoku-soft)] border border-[var(--color-ryoku-line)] px-3 py-2 text-xs font-medium text-[var(--color-ryoku)] transition-colors hover:border-[var(--color-ryoku)] cursor-pointer"
                      >
                        Читать учебник как книгу
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchSubView('sources')}
                        className="w-full rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        Источники и отчёт
                      </button>
                    </div>
                  </section>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      <SearchPanel
        kb={kb}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSearchResult}
      />

      <DiagramLightbox
        title={lightboxState?.title ?? ''}
        figureNumber={lightboxState?.figureNumber ?? ''}
        version={lightboxState?.version ?? null}
        onClose={() => setLightboxState(null)}
      />

      <SourceTraceModal
        block={inspectingBlock}
        onClose={() => setInspectingBlock(null)}
        onSaveEdit={handleSaveBlockEdit}
      />

      <VisualExplanationModal
        spec={visualBlockId ? getVisualForBlock(visualBlockId) ?? null : null}
        subtopicSpecs={
          visualBlockId
            ? (() => {
                const sp = getVisualForBlock(visualBlockId);
                return sp ? getVisualsForSubtopic(sp.subtopicId) : [];
              })()
            : []
        }
        onSelectSpec={(blockId) => setVisualBlockId(blockId)}
        onRecordQuizAttempt={handleCompleteQuizAttempt}
        onClose={() => setVisualBlockId(null)}
      />
    </div>
  );
}
