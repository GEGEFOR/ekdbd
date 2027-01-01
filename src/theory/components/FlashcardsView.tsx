import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Maximize2,
  RotateCcw,
} from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import {
  FLASHCARD_TYPE_LABELS,
  Flashcard,
  FlashcardType,
  isDueForReview,
  isNeedsAttention,
  previewNextInterval,
  REVIEW_RATING_LABELS,
  ReviewRating,
  StudyState,
} from '../study';
import { renderLatexToHtml } from './MathFormula';

export interface FlashcardsFilterPreset {
  mode?: 'all' | 'due' | 'hard' | 'favorites';
  topicId?: string;
  subtopicId?: string;
  cardIds?: string[];
  nonce?: number;
}

interface FlashcardsViewProps {
  kb: TheoryKnowledgeBase;
  cards: Flashcard[];
  studyState: StudyState;
  preset?: FlashcardsFilterPreset;
  onRateCard: (card: Flashcard, rating: ReviewRating) => void;
  onToggleFavoriteCard: (cardId: string) => void;
  onNavigateToTopic: (topicId: string, subtopicId: string, blockId?: string) => void;
  onOpenDiagramImage?: (title: string, imageUrl: string, bookPageNumber?: string) => void;
}

const ALL_TYPES: FlashcardType[] = [
  'definition',
  'reverse',
  'classification',
  'comparison',
  'sequence',
  'cloze',
  'diagram',
];

const RATING_BUTTON_STYLES: Record<ReviewRating, string> = {
  again:
    'border-[#D9B8B0] bg-[#FDF4F2] text-[#8F2D1E] hover:bg-[#F7E5E1]',
  hard:
    'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)] hover:bg-[#F5E6C8]',
  good:
    'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)] hover:bg-[#DFECE6]',
  easy:
    'border-[var(--color-ryoku)] bg-[var(--color-ryoku)] text-white hover:bg-[var(--color-ryoku-hover)]',
};

export function FlashcardsView({
  kb,
  cards,
  studyState,
  preset,
  onRateCard,
  onToggleFavoriteCard,
  onNavigateToTopic,
  onOpenDiagramImage,
}: FlashcardsViewProps) {
  const [mode, setMode] = useState<'all' | 'due' | 'hard' | 'favorites'>(preset?.mode ?? 'all');
  const [topicFilter, setTopicFilter] = useState<string>(preset?.topicId ?? '');
  const [subtopicFilter, setSubtopicFilter] = useState<string>(preset?.subtopicId ?? '');
  const [typeFilter, setTypeFilter] = useState<FlashcardType | ''>('');
  const [focusedIds, setFocusedIds] = useState<string[] | null>(preset?.cardIds ?? null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (!preset) return;
    setMode(preset.mode ?? 'all');
    setTopicFilter(preset.topicId ?? '');
    setSubtopicFilter(preset.subtopicId ?? '');
    setFocusedIds(preset.cardIds ?? null);
    setCurrentIndex(0);
    setRevealed(false);
    setShowHint(false);
  }, [preset]);

  const filteredCards = useMemo(() => {
    const now = new Date();
    const favSet = new Set(studyState.favoriteCardIds);
    const focusSet = focusedIds ? new Set(focusedIds) : null;

    return cards.filter((c) => {
      if (focusSet && !focusSet.has(c.id)) return false;
      if (topicFilter && c.topicId !== topicFilter) return false;
      if (subtopicFilter && c.subtopicId !== subtopicFilter) return false;
      if (typeFilter && c.type !== typeFilter) return false;

      const rev = studyState.reviews[c.id];
      if (mode === 'due') {
        return Boolean(rev && (isDueForReview(rev, now) || rev.lastRating === 'again'));
      }
      if (mode === 'hard') {
        return isNeedsAttention(rev);
      }
      if (mode === 'favorites') {
        return favSet.has(c.id);
      }
      return true;
    });
  }, [cards, focusedIds, topicFilter, subtopicFilter, typeFilter, mode, studyState.favoriteCardIds, studyState.reviews]);

  const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex] ?? null;
  const currentReview = currentCard ? studyState.reviews[currentCard.id] : undefined;
  const isFavorite = currentCard ? studyState.favoriteCardIds.includes(currentCard.id) : false;

  const latexHtml = useMemo(() => {
    if (!currentCard?.latex) return '';
    return renderLatexToHtml(currentCard.latex, true);
  }, [currentCard?.latex]);

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return;
    onRateCard(currentCard, rating);
    setRevealed(false);
    setShowHint(false);
    if (safeIndex + 1 < filteredCards.length) {
      setCurrentIndex(safeIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inInput || !currentCard) return;

      if (e.code === 'Space' && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('good');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const subtopicsForSelect = useMemo(() => {
    const topics = topicFilter ? kb.topics.filter((t) => t.id === topicFilter) : kb.topics;
    return topics.flatMap((t) =>
      t.subtopics.map((s) => ({ id: s.id, label: `${s.number} ${s.title}` }))
    );
  }, [kb.topics, topicFilter]);

  const countsByType = useMemo(() => {
    const map = new Map<FlashcardType, number>();
    for (const c of cards) map.set(c.type, (map.get(c.type) ?? 0) + 1);
    return map;
  }, [cards]);

  const clearFilters = () => {
    setMode('all');
    setTopicFilter('');
    setSubtopicFilter('');
    setTypeFilter('');
    setFocusedIds(null);
    setCurrentIndex(0);
    setRevealed(false);
    setShowHint(false);
  };

  return (
    <div className="animate-ryoku-enter mx-auto max-w-3xl space-y-6">
      <header className="space-y-4 border-b border-[var(--color-border)] pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Карточки для запоминания
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
              Все 7 типов карточек сформированы напрямую из определений, таблиц, списков,
              процессов и схем вашего конспекта.
            </p>
          </div>
          <div className="font-mono text-xs text-[var(--color-ink-muted)] tabular-nums whitespace-nowrap shrink-0">
            Найдено: {filteredCards.length} из {cards.length}
          </div>
        </div>

        {/* Режим выборки */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1"
            role="tablist"
            aria-label="Режим карточек"
          >
            {(
              [
                { id: 'all', label: 'Все' },
                { id: 'due', label: 'Ожидают' },
                { id: 'hard', label: 'Сложные' },
                { id: 'favorites', label: 'Избранное' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => {
                  setFocusedIds(null);
                  setMode(tab.id);
                  setCurrentIndex(0);
                  setRevealed(false);
                  setShowHint(false);
                }}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mode === tab.id
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(focusedIds || topicFilter || subtopicFilter || typeFilter || mode !== 'all') && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              Сбросить фильтры
            </button>
          )}
        </div>

        {/* Фильтры по главе, подтеме и типу */}
        <div className="grid gap-2 sm:grid-cols-3">
          <select
            value={topicFilter}
            onChange={(e) => {
              setFocusedIds(null);
              setTopicFilter(e.target.value);
              setSubtopicFilter('');
              setCurrentIndex(0);
              setRevealed(false);
            }}
            aria-label="Фильтр по главе"
            className="min-h-[40px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink)]"
          >
            <option value="">Все главы</option>
            {kb.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.number} {t.title}
              </option>
            ))}
          </select>

          <select
            value={subtopicFilter}
            onChange={(e) => {
              setFocusedIds(null);
              setSubtopicFilter(e.target.value);
              setCurrentIndex(0);
              setRevealed(false);
            }}
            aria-label="Фильтр по подтеме"
            className="min-h-[40px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink)]"
          >
            <option value="">Все подтемы</option>
            {subtopicsForSelect.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setFocusedIds(null);
              setTypeFilter(e.target.value as FlashcardType | '');
              setCurrentIndex(0);
              setRevealed(false);
            }}
            aria-label="Фильтр по типу карточки"
            className="min-h-[40px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink)]"
          >
            <option value="">Все типы (7)</option>
            {ALL_TYPES.map((type) => (
              <option key={type} value={type}>
                {FLASHCARD_TYPE_LABELS[type]} ({countsByType.get(type) ?? 0})
              </option>
            ))}
          </select>
        </div>
      </header>

      {!currentCard ? (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <RotateCcw className="mx-auto h-6 w-6 text-[var(--color-ink-muted)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--color-ink)]">
            По выбранному фильтру карточек пока нет
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
            {mode === 'due'
              ? 'Все начатые карточки повторены на сегодня.'
              : mode === 'hard'
              ? 'Пока нет карточек с оценками «Не вспомнил» или «С трудом».'
              : mode === 'favorites'
              ? 'Добавьте нужные карточки в избранное значком закладки.'
              : 'Попробуйте ослабить фильтры по теме или типу карточки.'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            Показать все карточки
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {/* Карточка */}
          <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                  <span className="font-medium text-[var(--color-ryoku)]">
                    {FLASHCARD_TYPE_LABELS[currentCard.type]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{currentCard.subtopicNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{currentCard.subtopicTitle}</span>
                  {currentCard.bookPageNumber && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">стр. {currentCard.bookPageNumber}</span>
                    </>
                  )}
                </div>
                <div className="mt-1 font-mono text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                  Карточка {safeIndex + 1} из {filteredCards.length}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavoriteCard(currentCard.id)}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                    isFavorite
                      ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Bookmark className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToTopic(
                      currentCard.topicId,
                      currentCard.subtopicId,
                      currentCard.blockId
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--color-border)] px-3 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>К теме</span>
                </button>
              </div>
            </div>

            {currentCard.needsReview && (
              <div className="mt-4 flex items-start gap-2 rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3.5 py-2.5 text-xs text-[var(--color-ink)]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-review)]" />
                <span>
                  Фрагмент источника отмечен на проверку: сверяйте формулировку с оригинальной страницей PDF.
                </span>
              </div>
            )}

            {/* Лицевая сторона */}
            <div className="mt-6">
              <div className="whitespace-pre-line font-serif text-lg leading-relaxed text-[var(--color-ink)] sm:text-xl">
                {currentCard.prompt}
              </div>

              {currentCard.imageUrl && (
                <div className="mt-5 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)]">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDiagramImage?.(
                        currentCard.imageAlt ?? currentCard.subtopicTitle,
                        currentCard.imageUrl!,
                        currentCard.bookPageNumber
                      )
                    }
                    className="group relative block w-full cursor-pointer"
                    aria-label="Увеличить схему"
                  >
                    <img
                      src={currentCard.imageUrl}
                      alt={currentCard.imageAlt ?? 'Схема из конспекта'}
                      className="mx-auto max-h-[300px] w-full object-contain bg-white p-2"
                    />
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-[#181C1A]/70 px-2 py-1 text-[11px] font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      <span>Увеличить</span>
                    </span>
                  </button>
                </div>
              )}

              {currentCard.hint && !revealed && (
                <div className="mt-4">
                  {showHint ? (
                    <p className="rounded-md bg-[var(--color-surface-muted)] px-3.5 py-2 text-xs text-[var(--color-ink-secondary)]">
                      Подсказка: {currentCard.hint}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] cursor-pointer"
                    >
                      Показать подсказку
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Оборотная сторона (ответ) */}
            {!revealed ? (
              <div className="mt-8 flex flex-col items-center gap-2 border-t border-[var(--color-border)] pt-6">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-md bg-[var(--color-ryoku)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] sm:w-auto cursor-pointer"
                >
                  Показать ответ
                </button>
                <span className="hidden text-[11px] text-[var(--color-ink-muted)] sm:inline">
                  Клавиша Space — перевернуть карточку
                </span>
              </div>
            ) : (
              <div className="mt-7 space-y-5 border-t border-[var(--color-border)] pt-6">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ryoku)]">
                    Ответ по конспекту
                  </div>

                  {latexHtml && (
                    <div
                      className="mt-3 overflow-x-auto rounded-md bg-[var(--color-canvas)] px-4 py-4 text-center"
                      dangerouslySetInnerHTML={{ __html: latexHtml }}
                    />
                  )}

                  {currentCard.answerItems && currentCard.answerItems.length > 0 ? (
                    <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--color-ink)]">
                      {currentCard.answerItems.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-0.5 font-mono text-xs text-[var(--color-ink-muted)] tabular-nums">
                            {i + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink)]">
                      {currentCard.answer}
                    </p>
                  )}
                </div>

                {/* Самооценка SM-2 */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                    <span>Оцените, насколько легко вспомнили ответ</span>
                    <span className="hidden sm:inline">Клавиши 1–4</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(['again', 'hard', 'good', 'easy'] as ReviewRating[]).map((rating, idx) => {
                      const nextLabel = previewNextInterval(
                        currentReview,
                        {
                          itemId: currentCard.id,
                          topicId: currentCard.topicId,
                          subtopicId: currentCard.subtopicId,
                        },
                        rating
                      );
                      return (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => handleRate(rating)}
                          className={`flex min-h-[56px] flex-col items-center justify-center rounded-md border px-2 py-2 text-center transition-colors cursor-pointer ${RATING_BUTTON_STYLES[rating]}`}
                        >
                          <span className="text-xs font-semibold leading-tight">
                            <span className="mr-1 hidden font-mono text-[10px] opacity-70 sm:inline">
                              {idx + 1}.
                            </span>
                            {REVIEW_RATING_LABELS[rating]}
                          </span>
                          <span className="mt-1 font-mono text-[11px] opacity-85 tabular-nums">
                            {nextLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* Навигация между карточками без оценки */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setRevealed(false);
                setShowHint(false);
                setCurrentIndex((prev) =>
                  prev > 0 ? prev - 1 : Math.max(0, filteredCards.length - 1)
                );
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Назад</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRevealed(false);
                setShowHint(false);
                setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <span>Пропустить</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
