import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  Flag,
  Link2,
  Loader2,
  Search,
  Square,
  X,
} from 'lucide-react';
import { ExamQuestion } from '../types';
import {
  getExamQuestionByNumber,
  getUniqueDuplicateGroups,
  OFFICIAL_EXAM_META,
  OFFICIAL_EXAM_QUESTIONS,
} from '../exam/questionsRegistry';
import { computeExamReadiness } from '../exam/selfCheck';
import {
  applyExamRating,
  createEmptyQuestionProgress,
  getExamMasteryStatus,
  loadExamPrepState,
  saveExamPrepState,
} from '../exam/storage';
import {
  EXAM_MASTERY_LABELS,
  EXAM_TOPIC_GROUP_LABELS,
  ExamMasteryStatus,
  ExamPrepState,
  ExamTopicGroup,
  OfficialExamQuestion,
  TrainingTicket,
} from '../exam/types';
import { copyExamQuestionsToClipboard } from '../export/copyHtml';
import { exportExamQuestionsToDocx } from '../export/exportDocx';
import { ExamAnswerReader } from './exam/ExamAnswerReader';
import { TrainingTicketView } from './exam/TrainingTicketView';

interface ExamPrepViewProps {
  /** Legacy curated questions prop preserved for backwards compatibility */
  questions?: ExamQuestion[];
  onNavigateToTopic: (topicId: string, subtopicId?: string) => void;
  onOpenScan?: (title: string, imageUrl: string) => void;
  onExpandVisualModal?: (blockId: string) => void;
}

type ExamSubTab = 'catalog' | 'ticket' | 'duplicates' | 'export';

const MASTERY_BADGE_STYLES: Record<ExamMasteryStatus, string> = {
  not_started: 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)]',
  review: 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]',
  practiced:
    'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]',
  confident: 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]',
};

export function ExamPrepView({
  onNavigateToTopic,
  onExpandVisualModal,
}: ExamPrepViewProps) {
  const [examState, setExamState] = useState<ExamPrepState>(() => loadExamPrepState());
  const [tab, setTab] = useState<ExamSubTab>('catalog');
  const [selectedQuestionNumber, setSelectedQuestionNumber] = useState<number | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<'all' | ExamTopicGroup>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | ExamMasteryStatus>('all');
  const [onlyDuplicates, setOnlyDuplicates] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyNeedsReview, setOnlyNeedsReview] = useState(false);

  // Multi-select export
  const [checkedNumbers, setCheckedNumbers] = useState<number[]>([]);
  const [exportDepth, setExportDepth] = useState<'full' | 'short'>('full');
  const [exportStatus, setExportStatus] = useState<{
    busy: boolean;
    msg: string | null;
    ok: boolean;
  }>({ busy: false, msg: null, ok: true });

  useEffect(() => {
    saveExamPrepState(examState);
  }, [examState]);

  const readiness = useMemo(() => computeExamReadiness(examState), [examState]);
  const duplicateGroups = useMemo(() => getUniqueDuplicateGroups(), []);

  const updateQuestionProgress = (
    num: number,
    updater: (prev: ReturnType<typeof createEmptyQuestionProgress>) => ReturnType<typeof createEmptyQuestionProgress>
  ) => {
    setExamState((prev) => {
      const existing = prev.progressByNumber[num] ?? createEmptyQuestionProgress(num);
      return {
        ...prev,
        progressByNumber: {
          ...prev.progressByNumber,
          [num]: updater(existing),
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  /**
   * Honest tracking: opening a question increments openedCount and lastOpenedAt ONLY.
   * It NEVER sets mastered/practiced status.
   */
  const handleOpenQuestion = (num: number) => {
    setSelectedQuestionNumber(num);
    setTab('catalog');
    updateQuestionProgress(num, (p) => ({
      ...p,
      openedCount: p.openedCount + 1,
      lastOpenedAt: new Date().toISOString(),
    }));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleBookmark = (num: number) => {
    updateQuestionProgress(num, (p) => ({ ...p, bookmarked: !p.bookmarked }));
  };

  const handleToggleNeedsReview = (num: number) => {
    updateQuestionProgress(num, (p) => ({ ...p, needsReview: !p.needsReview }));
  };

  const handleRate = (num: number, rating: 'again' | 'hard' | 'good' | 'easy') => {
    setExamState((prev) => {
      const nextProgress = applyExamRating(prev.progressByNumber[num], num, rating);
      return {
        ...prev,
        progressByNumber: {
          ...prev.progressByNumber,
          [num]: nextProgress,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleSaveSelfCheck = (num: number, score: number, note?: string) => {
    updateQuestionProgress(num, (p) => ({
      ...p,
      selfCheckCount: p.selfCheckCount + 1,
      lastSelfCheckScore: score,
      lastSelfCheckAt: new Date().toISOString(),
      note: note ?? p.note,
    }));
  };

  const handleSaveTicket = (ticket: TrainingTicket) => {
    setExamState((prev) => ({
      ...prev,
      trainingTickets: [ticket, ...prev.trainingTickets].slice(0, 20),
      updatedAt: new Date().toISOString(),
    }));
  };

  const toggleChecked = (num: number) => {
    setCheckedNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OFFICIAL_EXAM_QUESTIONS.filter((item) => {
      const progress = examState.progressByNumber[item.number];
      const mastery = getExamMasteryStatus(progress);

      if (topicFilter !== 'all' && item.topicGroup !== topicFilter) return false;
      if (masteryFilter !== 'all' && mastery !== masteryFilter) return false;
      if (onlyDuplicates && item.duplicateQuestionNumbers.length === 0) return false;
      if (onlyBookmarked && !progress?.bookmarked) return false;
      if (onlyNeedsReview && !progress?.needsReview) return false;

      if (q) {
        const hay = [
          String(item.number),
          item.question,
          item.answer.briefEssence,
          item.answer.examShortPitch,
          item.answer.selfCheckKeywords.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    examState.progressByNumber,
    searchQuery,
    topicFilter,
    masteryFilter,
    onlyDuplicates,
    onlyBookmarked,
    onlyNeedsReview,
  ]);

  const checkedQuestions = useMemo<OfficialExamQuestion[]>(
    () =>
      checkedNumbers
        .map((n) => getExamQuestionByNumber(n))
        .filter((q): q is OfficialExamQuestion => Boolean(q)),
    [checkedNumbers]
  );

  const runBatchCopy = async (list: OfficialExamQuestion[], title?: string) => {
    if (list.length === 0) return;
    setExportStatus({ busy: true, msg: null, ok: true });
    const res = await copyExamQuestionsToClipboard(list, exportDepth, title);
    setExportStatus({
      busy: false,
      msg: res.message,
      ok: res.status !== 'failed',
    });
    window.setTimeout(() => setExportStatus((p) => ({ ...p, msg: null })), 6000);
  };

  const runBatchDocx = async (list: OfficialExamQuestion[], title?: string, fileName?: string) => {
    if (list.length === 0) return;
    setExportStatus({ busy: true, msg: null, ok: true });
    try {
      const res = await exportExamQuestionsToDocx(list, exportDepth, { title, fileName });
      setExportStatus({
        busy: false,
        msg: `Скачан файл ${res.fileName} (${list.length} вопр., встроено схем: ${res.imagesIncluded})`,
        ok: true,
      });
    } catch {
      setExportStatus({
        busy: false,
        msg: 'Не удалось сформировать DOCX-файл. Попробуйте меньшую выборку.',
        ok: false,
      });
    }
    window.setTimeout(() => setExportStatus((p) => ({ ...p, msg: null })), 6000);
  };

  const selectedQuestion =
    selectedQuestionNumber !== null ? getExamQuestionByNumber(selectedQuestionNumber) : undefined;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    topicFilter !== 'all' ||
    masteryFilter !== 'all' ||
    onlyDuplicates ||
    onlyBookmarked ||
    onlyNeedsReview;

  const resetFilters = () => {
    setSearchQuery('');
    setTopicFilter('all');
    setMasteryFilter('all');
    setOnlyDuplicates(false);
    setOnlyBookmarked(false);
    setOnlyNeedsReview(false);
  };

  return (
    <div className="animate-ryoku-enter mx-auto max-w-5xl space-y-6">
      {/* Official Exam Document Header */}
      <header className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-ink-muted)]">
              <span className="font-semibold text-[var(--color-ryoku)]">
                Официальный список · {OFFICIAL_EXAM_META.totalQuestions} вопрос
              </span>
              <span aria-hidden="true">·</span>
              <span>{OFFICIAL_EXAM_META.cityYear}</span>
              <span aria-hidden="true">·</span>
              <span>{OFFICIAL_EXAM_META.course}</span>
            </div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-[28px] text-balance">
              Экзаменационные материалы: {OFFICIAL_EXAM_META.subject}
            </h1>
            <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {OFFICIAL_EXAM_META.institution} · {OFFICIAL_EXAM_META.department} · спец.{' '}
              {OFFICIAL_EXAM_META.specialty} · {OFFICIAL_EXAM_META.session}. Преподаватели:{' '}
              {OFFICIAL_EXAM_META.teachers.join(', ')}
            </p>
          </div>

          <a
            href={OFFICIAL_EXAM_META.sourcePdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Исходный PDF</span>
          </a>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-3 text-[11.5px] text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-1.5 text-[var(--color-review)]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              В официальном PDF приведён только перечень из 61 вопроса без деления на билеты —
              тренировочные билеты отмечены как неофициальные.
            </span>
          </span>
        </div>

        {/* Honest Readiness Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/70 px-3 py-2">
            <div className="text-[11px] text-[var(--color-ink-muted)]">Не начато</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-ink)]">
              {readiness.notStarted}
            </div>
          </div>
          <div className="rounded-md border border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)]/50 px-3 py-2">
            <div className="text-[11px] text-[var(--color-handwritten)]">В процессе</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-handwritten)]">
              {readiness.practiced}
            </div>
          </div>
          <div className="rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)]/55 px-3 py-2">
            <div className="text-[11px] text-[var(--color-review)]">Повторить</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-review)]">
              {readiness.review}
            </div>
          </div>
          <div className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/55 px-3 py-2">
            <div className="text-[11px] text-[var(--color-ryoku)]">Уверенно</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-ryoku)]">
              {readiness.confident}
            </div>
          </div>
          <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/70 px-3 py-2">
            <div className="text-[11px] text-[var(--color-ink-muted)]">Закладки</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-ink)]">
              {readiness.bookmarked}
            </div>
          </div>
          <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/70 px-3 py-2">
            <div className="text-[11px] text-[var(--color-ink-muted)]">Только открыто</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[var(--color-ink-secondary)]">
              {readiness.openedOnlyCount}
            </div>
          </div>
        </div>
      </header>

      {/* Sub-navigation Tabs */}
      <nav
        aria-label="Разделы экзаменационной подготовки"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3"
      >
        <div
          role="tablist"
          className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1"
        >
          {(
            [
              { id: 'catalog', label: 'Все 61 вопрос' },
              { id: 'ticket', label: 'Тренировочный билет' },
              { id: 'duplicates', label: `Повторы (${duplicateGroups.length})` },
              {
                id: 'export',
                label:
                  checkedNumbers.length > 0
                    ? `Выборка и экспорт (${checkedNumbers.length})`
                    : 'Выборка и экспорт',
              },
            ] as Array<{ id: ExamSubTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id);
                if (item.id !== 'catalog') setSelectedQuestionNumber(null);
              }}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="text-[11.5px] text-[var(--color-ink-muted)]">
          Уникальных тем: <strong className="text-[var(--color-ink)]">{readiness.uniqueTopicsCount}</strong>
          {readiness.averageSelfCheckScore !== null && (
            <>
              {' · '}Ср. самопроверка:{' '}
              <strong className="text-[var(--color-ryoku)]">
                {readiness.averageSelfCheckScore}%
              </strong>
            </>
          )}
        </div>
      </nav>

      {/* CATALOG TAB */}
      {tab === 'catalog' && (
        <>
          {selectedQuestion ? (
            (() => {
              const navList =
                filteredQuestions.some((q) => q.number === selectedQuestion.number)
                  ? filteredQuestions
                  : OFFICIAL_EXAM_QUESTIONS;
              const idx = navList.findIndex((q) => q.number === selectedQuestion.number);
              const prevQ = idx > 0 ? navList[idx - 1] : null;
              const nextQ = idx >= 0 && idx < navList.length - 1 ? navList[idx + 1] : null;
              return (
                <ExamAnswerReader
                  question={selectedQuestion}
                  progress={examState.progressByNumber[selectedQuestion.number]}
                  prevQuestion={prevQ}
                  nextQuestion={nextQ}
                  totalQuestionsCount={navList.length}
                  positionIndex={idx >= 0 ? idx + 1 : selectedQuestion.number}
                  onBack={() => setSelectedQuestionNumber(null)}
                  onOpenQuestion={handleOpenQuestion}
                  onNavigateToTopic={onNavigateToTopic}
                  onExpandVisualModal={onExpandVisualModal}
                  onToggleBookmark={handleToggleBookmark}
                  onToggleNeedsReview={handleToggleNeedsReview}
                  onRate={handleRate}
                  onSaveSelfCheck={handleSaveSelfCheck}
                />
              );
            })()
          ) : (
            <div className="space-y-4">
              {/* Search & Filter Bar */}
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1 min-w-0">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Поиск по номеру (13, 59), тексту, термину (DWDM, STM-1, Котельников)..."
                      className="w-full min-h-[38px] rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] pl-9 pr-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ryoku)] focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Фильтр по разделу"
                    value={topicFilter}
                    onChange={(e) => setTopicFilter(e.target.value as 'all' | ExamTopicGroup)}
                    className="min-h-[38px] rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
                  >
                    <option value="all">Все разделы</option>
                    {(Object.entries(EXAM_TOPIC_GROUP_LABELS) as Array<[ExamTopicGroup, string]>).map(
                      ([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      )
                    )}
                  </select>

                  <select
                    aria-label="Фильтр по статусу подготовки"
                    value={masteryFilter}
                    onChange={(e) =>
                      setMasteryFilter(e.target.value as 'all' | ExamMasteryStatus)
                    }
                    className="min-h-[38px] rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
                  >
                    <option value="all">Любой статус</option>
                    {(Object.entries(EXAM_MASTERY_LABELS) as Array<[ExamMasteryStatus, string]>).map(
                      ([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOnlyDuplicates((v) => !v)}
                      aria-pressed={onlyDuplicates}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        onlyDuplicates
                          ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Только дубликаты</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlyBookmarked((v) => !v)}
                      aria-pressed={onlyBookmarked}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        onlyBookmarked
                          ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Закладки</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlyNeedsReview((v) => !v)}
                      aria-pressed={onlyNeedsReview}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        onlyNeedsReview
                          ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>Нужно повторить</span>
                    </button>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Сбросить</span>
                      </button>
                    )}
                  </div>

                  <span className="text-xs text-[var(--color-ink-muted)]">
                    Показано: <strong className="text-[var(--color-ink)]">{filteredQuestions.length}</strong>{' '}
                    из {OFFICIAL_EXAM_QUESTIONS.length}
                  </span>
                </div>
              </div>

              {/* Sticky Batch Selection Bar */}
              {checkedNumbers.length > 0 && (
                <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] px-4 py-2.5 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
                    <Check className="h-4 w-4 text-[var(--color-ryoku)]" />
                    <span>Выбрано вопросов: {checkedNumbers.length}</span>
                    <button
                      type="button"
                      onClick={() => setCheckedNumbers([])}
                      className="text-[var(--color-ink-muted)] underline hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      Снять
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded bg-[var(--color-surface-muted)] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExportDepth('full')}
                        className={`rounded px-2 py-1 font-medium cursor-pointer ${
                          exportDepth === 'full' ? 'bg-[var(--color-surface)] text-[var(--color-ink)]' : 'text-[var(--color-ink-secondary)]'
                        }`}
                      >
                        Полные
                      </button>
                      <button
                        type="button"
                        onClick={() => setExportDepth('short')}
                        className={`rounded px-2 py-1 font-medium cursor-pointer ${
                          exportDepth === 'short' ? 'bg-[var(--color-surface)] text-[var(--color-ink)]' : 'text-[var(--color-ink-secondary)]'
                        }`}
                      >
                        Краткие
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={exportStatus.busy}
                      onClick={() =>
                        runBatchCopy(checkedQuestions, `Выбранные вопросы (${checkedNumbers.length})`)
                      }
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-2.5 text-xs font-medium text-[var(--color-ryoku)] cursor-pointer"
                    >
                      {exportStatus.busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>Скопировать</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportStatus.busy}
                      onClick={() =>
                        runBatchDocx(
                          checkedQuestions,
                          `Выбранные экзаменационные вопросы (${checkedNumbers.length})`,
                          `ryoku-exam-selected-${checkedNumbers.length}.docx`
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-2.5 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Скачать DOCX</span>
                    </button>
                  </div>
                </div>
              )}

              {exportStatus.msg && (
                <div
                  role="status"
                  className={`rounded-md border px-3 py-2 text-xs ${
                    exportStatus.ok
                      ? 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 text-[var(--color-ink)]'
                      : 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                  }`}
                >
                  {exportStatus.msg}
                </div>
              )}

              {/* Question List */}
              <div className="space-y-2.5">
                {filteredQuestions.map((item) => {
                  const p = examState.progressByNumber[item.number];
                  const mastery = getExamMasteryStatus(p);
                  const checked = checkedNumbers.includes(item.number);
                  return (
                    <article
                      key={item.id}
                      data-testid={`exam-q-card-${item.number}`}
                      className={`rounded-lg border bg-[var(--color-surface)] p-4 transition-colors ${
                        checked
                          ? 'border-[var(--color-ryoku)]'
                          : 'border-[var(--color-border)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleChecked(item.number)}
                          aria-label={`Выбрать вопрос №${item.number} для экспорта`}
                          aria-pressed={checked}
                          className="mt-0.5 shrink-0 text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] cursor-pointer"
                        >
                          {checked ? (
                            <CheckSquare className="h-4.5 w-4.5 text-[var(--color-ryoku)]" />
                          ) : (
                            <Square className="h-4.5 w-4.5" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px]">
                            <span className="font-mono font-semibold text-[var(--color-ryoku)]">
                              №{item.number}
                            </span>
                            <span className="text-[var(--color-ink-muted)]">
                              {EXAM_TOPIC_GROUP_LABELS[item.topicGroup]}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${MASTERY_BADGE_STYLES[mastery]}`}
                            >
                              {EXAM_MASTERY_LABELS[mastery]}
                            </span>
                            {p && p.openedCount > 0 && mastery === 'not_started' && (
                              <span className="text-[10.5px] text-[var(--color-ink-muted)]">
                                (просмотрен {p.openedCount}×)
                              </span>
                            )}
                            {item.sourceWordingNote && (
                              <span className="rounded border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--color-review)]">
                                Особенность формулировки PDF
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenQuestion(item.number)}
                            className="block text-left text-[15px] font-semibold leading-snug text-[var(--color-ink)] hover:text-[var(--color-ryoku)] cursor-pointer"
                          >
                            {item.number}. {item.question}
                          </button>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              {item.duplicateQuestionNumbers.length > 0 && (
                                <span className="inline-flex flex-wrap items-center gap-1 text-[var(--color-review)]">
                                  <Link2 className="h-3 w-3" />
                                  Повтор с
                                  {item.duplicateQuestionNumbers.map((dn) => (
                                    <button
                                      key={dn}
                                      type="button"
                                      onClick={() => handleOpenQuestion(dn)}
                                      className="font-mono font-semibold underline hover:text-[var(--color-ink)] cursor-pointer"
                                    >
                                      №{dn}
                                    </button>
                                  ))}
                                </span>
                              )}
                              {item.answer.visualRefs.length > 0 && (
                                <span className="text-[var(--color-ink-muted)]">
                                  · Схем inline: {item.answer.visualRefs.length}
                                </span>
                              )}
                              {item.answer.formulas.length > 0 && (
                                <span className="text-[var(--color-ink-muted)]">
                                  · Формул: {item.answer.formulas.length}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleBookmark(item.number)}
                                aria-label={p?.bookmarked ? 'Убрать из закладок' : 'Добавить в закладки'}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-md border cursor-pointer ${
                                  p?.bookmarked
                                    ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]'
                                    : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                                }`}
                              >
                                <Bookmark className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenQuestion(item.number)}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-2.5 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
                              >
                                <span>Открыть ответ</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}

                {filteredQuestions.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-ink-muted)]">
                    По текущим фильтрам вопросы не найдены.
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* TRAINING TICKET TAB */}
      {tab === 'ticket' && (
        <TrainingTicketView
          progressByNumber={examState.progressByNumber}
          onSaveTicket={handleSaveTicket}
          onOpenQuestion={handleOpenQuestion}
          onNavigateToTopic={onNavigateToTopic}
          onExpandVisualModal={onExpandVisualModal}
          onToggleBookmark={handleToggleBookmark}
          onToggleNeedsReview={handleToggleNeedsReview}
          onRate={handleRate}
          onSaveSelfCheck={handleSaveSelfCheck}
        />
      )}

      {/* DUPLICATES TAB */}
      {tab === 'duplicates' && (
        <section className="space-y-4">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            Ни один вопрос из официального PDF не был удалён или объединён. Ниже сгруппированы
            все повторяющиеся формулировки — на экзамене может выпасть любой из перечисленных номеров.
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {duplicateGroups.map((group) => (
              <div
                key={group.groupId}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {group.numbers.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleOpenQuestion(n)}
                      className="rounded border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-review)] hover:underline cursor-pointer"
                    >
                      №{n}
                    </button>
                  ))}
                </div>
                <p className="text-sm font-medium text-[var(--color-ink)]">{group.title}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EXPORT TAB */}
      {tab === 'export' && (
        <section className="space-y-4">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--color-ink)]">
                Копирование и выгрузка в Word (DOCX)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                Оба формата строятся из единого канонического порядка блоков: текст, формулы,
                таблицы и иллюстрации вставляются строго на своих местах без переноса картинок в конец.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label="Глубина выгружаемых ответов"
                className="inline-flex rounded-md bg-[var(--color-surface-muted)] p-1 text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={exportDepth === 'full'}
                  onClick={() => setExportDepth('full')}
                  className={`rounded px-3 py-1.5 font-medium cursor-pointer ${
                    exportDepth === 'full'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  Полный разбор (13 разделов)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={exportDepth === 'short'}
                  onClick={() => setExportDepth('short')}
                  className={`rounded px-3 py-1.5 font-medium cursor-pointer ${
                    exportDepth === 'short'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  Краткие ответы
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCheckedNumbers(OFFICIAL_EXAM_QUESTIONS.map((q) => q.number))
                }
                className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                Выбрать все 61
              </button>
              <button
                type="button"
                onClick={() => setCheckedNumbers([])}
                className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                Очистить выбор
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--color-border)] pt-4">
              <button
                type="button"
                disabled={checkedQuestions.length === 0 || exportStatus.busy}
                onClick={() =>
                  runBatchCopy(
                    checkedQuestions,
                    `Выборка вопросов (${checkedQuestions.length})`
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-4 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] disabled:opacity-50 cursor-pointer"
              >
                {exportStatus.busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>Скопировать ({checkedQuestions.length})</span>
              </button>

              <button
                type="button"
                disabled={checkedQuestions.length === 0 || exportStatus.busy}
                onClick={() =>
                  runBatchDocx(
                    checkedQuestions,
                    `Официальные экзаменационные вопросы (${checkedQuestions.length})`,
                    `ryoku-exam-${checkedQuestions.length}-questions.docx`
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-4 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Скачать DOCX ({checkedQuestions.length})</span>
              </button>

              <button
                type="button"
                disabled={exportStatus.busy}
                onClick={() =>
                  runBatchDocx(
                    OFFICIAL_EXAM_QUESTIONS,
                    `${OFFICIAL_EXAM_META.subject} — все 61 официальный вопрос`,
                    'ryoku-exam-all-61-questions.docx'
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Скачать DOCX со всеми 61 вопросами</span>
              </button>
            </div>

            {exportStatus.msg && (
              <div
                role="status"
                className={`rounded-md border px-3 py-2 text-xs leading-relaxed ${
                  exportStatus.ok
                    ? 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 text-[var(--color-ink)]'
                    : 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                }`}
              >
                {exportStatus.msg}
              </div>
            )}

            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="mb-2 text-xs font-medium text-[var(--color-ink-muted)]">
                Быстрый выбор номеров:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {OFFICIAL_EXAM_QUESTIONS.map((q) => {
                  const checked = checkedNumbers.includes(q.number);
                  return (
                    <button
                      key={q.number}
                      type="button"
                      onClick={() => toggleChecked(q.number)}
                      title={q.question}
                      aria-pressed={checked}
                      className={`h-8 min-w-[34px] rounded border px-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku)] text-white'
                          : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)]'
                      }`}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
