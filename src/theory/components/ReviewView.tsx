import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import {
  classifyReviewBucket,
  FLASHCARD_TYPE_LABELS,
  Flashcard,
  formatRelativeDueRu,
  REVIEW_RATING_LABELS,
  StudyState,
} from '../study';

interface ReviewViewProps {
  kb: TheoryKnowledgeBase;
  cards: Flashcard[];
  studyState: StudyState;
  onStartFlashcards: (filter: {
    mode?: 'all' | 'due' | 'hard' | 'favorites';
    subtopicId?: string;
    cardIds?: string[];
  }) => void;
  onToggleManualSubtopic: (subtopicId: string) => void;
  onNavigateToTopic: (topicId: string, subtopicId: string, blockId?: string) => void;
  onOpenQuizForSubtopic: (subtopicId: string) => void;
}

export function ReviewView({
  kb,
  cards,
  studyState,
  onStartFlashcards,
  onToggleManualSubtopic,
  onNavigateToTopic,
  onOpenQuizForSubtopic,
}: ReviewViewProps) {
  const [selectedSubToAdd, setSelectedSubToAdd] = useState<string>(
    kb.topics[0]?.subtopics[0]?.id ?? ''
  );

  const subtopicLookup = useMemo(() => {
    const map = new Map<string, { topicId: string; topicTitle: string; number: string; title: string }>();
    for (const topic of kb.topics) {
      for (const sub of topic.subtopics) {
        map.set(sub.id, {
          topicId: topic.id,
          topicTitle: `${topic.number} ${topic.title}`,
          number: sub.number,
          title: sub.title,
        });
      }
    }
    return map;
  }, [kb.topics]);

  const buckets = useMemo(() => {
    const now = new Date();
    const due: Flashcard[] = [];
    const attention: Flashcard[] = [];
    const upcoming: Flashcard[] = [];
    const mastered: Flashcard[] = [];

    for (const card of cards) {
      const bucket = classifyReviewBucket(studyState.reviews[card.id], now);
      if (bucket === 'due') due.push(card);
      else if (bucket === 'attention') attention.push(card);
      else if (bucket === 'upcoming') upcoming.push(card);
      else if (bucket === 'mastered') mastered.push(card);
    }

    // Sort upcoming by soonest review
    upcoming.sort((a, b) => {
      const ta = new Date(studyState.reviews[a.id]?.nextReviewAt ?? 0).getTime();
      const tb = new Date(studyState.reviews[b.id]?.nextReviewAt ?? 0).getTime();
      return ta - tb;
    });

    return { due, attention, upcoming, mastered };
  }, [cards, studyState.reviews]);

  const totalReviewed =
    buckets.due.length +
    buckets.attention.length +
    buckets.upcoming.length +
    buckets.mastered.length;

  const manualList = useMemo(
    () =>
      studyState.manualReviewSubtopicIds
        .map((id) => ({ id, info: subtopicLookup.get(id) }))
        .filter((x): x is { id: string; info: NonNullable<typeof x.info> } => Boolean(x.info)),
    [studyState.manualReviewSubtopicIds, subtopicLookup]
  );

  const cardsCountBySubtopic = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cards) {
      map.set(c.subtopicId, (map.get(c.subtopicId) ?? 0) + 1);
    }
    return map;
  }, [cards]);

  const handleAddManual = () => {
    if (!selectedSubToAdd) return;
    if (!studyState.manualReviewSubtopicIds.includes(selectedSubToAdd)) {
      onToggleManualSubtopic(selectedSubToAdd);
    }
  };

  return (
    <div className="animate-ryoku-enter mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            Умное повторение
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Очередь формируется по алгоритму интервального повторения (SM-2) на основе ваших
            реальных ответов. Простое открытие страницы не засчитывается как знание темы.
          </p>
        </div>

        {(buckets.due.length > 0 || buckets.attention.length > 0) && (
          <button
            type="button"
            onClick={() => onStartFlashcards({ mode: 'due' })}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[var(--color-ryoku)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>
              Начать ({buckets.due.length + buckets.attention.length})
            </span>
          </button>
        )}
      </header>

      <section
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        aria-label="Сводка очередей повторения"
      >
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Повторить сегодня</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ryoku)]">
            {buckets.due.length}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Требует внимания</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-review)]">
            {buckets.attention.length}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Скоро потребуется</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
            {buckets.upcoming.length}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Закреплено</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ryoku)]">
            {buckets.mastered.length}
          </div>
        </div>
      </section>

      {totalReviewed === 0 && manualList.length === 0 && (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center sm:p-8">
          <Layers className="mx-auto h-7 w-7 text-[var(--color-ink-muted)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--color-ink)]">
            Очередь повторения пока пуста
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Пройдите первые карточки из {cards.length} доступных или добавьте нужную подтему
            вручную ниже — после самооценки алгоритм рассчитает следующий интервал.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onStartFlashcards({ mode: 'all' })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--color-ryoku)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
            >
              <span>Открыть карточки</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Вручную добавленные подтемы */}
      <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Темы в ручном плане повторения
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
              Добавьте сюда любую подтему из конспекта, чтобы регулярно к ней возвращаться.
            </p>
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <select
              value={selectedSubToAdd}
              onChange={(e) => setSelectedSubToAdd(e.target.value)}
              aria-label="Выберите подтему для добавления в повторение"
              className="min-h-[44px] min-w-0 flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-xs text-[var(--color-ink)] sm:min-w-[260px]"
            >
              {kb.topics.map((topic) => (
                <optgroup key={topic.id} label={`${topic.number} ${topic.title}`}>
                  {topic.subtopics.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.number} {sub.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddManual}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] px-3 text-xs font-medium text-[var(--color-ryoku)] transition-colors hover:bg-[var(--color-ryoku)] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Добавить</span>
            </button>
          </div>
        </div>

        {manualList.length > 0 && (
          <ul className="mt-4 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
            {manualList.map(({ id, info }) => {
              const count = cardsCountBySubtopic.get(id) ?? 0;
              return (
                <li
                  key={id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--color-ink-muted)]">
                      {info.topicTitle} · <span className="font-mono">{info.number}</span>
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[var(--color-ink)]">
                      {info.title}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {count > 0 && (
                      <button
                        type="button"
                        onClick={() => onStartFlashcards({ mode: 'all', subtopicId: id })}
                        className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
                      >
                        Карточки ({count})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenQuizForSubtopic(id)}
                      className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      Мини-тест
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToTopic(info.topicId, id)}
                      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
                    >
                      Конспект
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleManualSubtopic(id)}
                      aria-label={`Убрать ${info.title} из повторения`}
                      className="rounded-md p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Списки по 4 корзинам */}
      {totalReviewed > 0 && (
        <div className="space-y-6">
          <BucketSection
            title="Повторить сегодня"
            subtitle="Карточки, у которых подошёл срок следующего интервала."
            icon={<Clock className="h-4 w-4 text-[var(--color-ryoku)]" />}
            cards={buckets.due}
            studyState={studyState}
            actionLabel="Повторить сейчас"
            onAction={() => onStartFlashcards({ mode: 'due' })}
            onNavigate={onNavigateToTopic}
            onOpenCard={(card) => onStartFlashcards({ cardIds: [card.id] })}
          />

          <BucketSection
            title="Требует внимания"
            subtitle="Понятия с ошибками или оценками «Не вспомнил»."
            icon={<AlertCircle className="h-4 w-4 text-[var(--color-review)]" />}
            cards={buckets.attention}
            studyState={studyState}
            actionLabel="Проработать сложные"
            onAction={() => onStartFlashcards({ mode: 'hard' })}
            onNavigate={onNavigateToTopic}
            onOpenCard={(card) => onStartFlashcards({ cardIds: [card.id] })}
          />

          <BucketSection
            title="Скоро потребуется повторить"
            subtitle="Ближайшие запланированные карточки."
            icon={<RotateCcw className="h-4 w-4 text-[var(--color-ink-muted)]" />}
            cards={buckets.upcoming.slice(0, 8)}
            studyState={studyState}
            onNavigate={onNavigateToTopic}
            onOpenCard={(card) => onStartFlashcards({ cardIds: [card.id] })}
          />

          <BucketSection
            title="Закреплено"
            subtitle="Карточки с двумя и более уверенными повторениями и интервалом от 4 дней."
            icon={<CheckCircle2 className="h-4 w-4 text-[var(--color-ryoku)]" />}
            cards={buckets.mastered.slice(0, 8)}
            studyState={studyState}
            onNavigate={onNavigateToTopic}
            onOpenCard={(card) => onStartFlashcards({ cardIds: [card.id] })}
          />
        </div>
      )}
    </div>
  );
}

interface BucketSectionProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  cards: Flashcard[];
  studyState: StudyState;
  actionLabel?: string;
  onAction?: () => void;
  onNavigate: (topicId: string, subtopicId: string, blockId?: string) => void;
  onOpenCard: (card: Flashcard) => void;
}

function BucketSection({
  title,
  subtitle,
  icon,
  cards,
  studyState,
  actionLabel,
  onAction,
  onNavigate,
  onOpenCard,
}: BucketSectionProps) {
  if (cards.length === 0) return null;

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 shrink-0">{icon}</div>
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              {title} <span className="font-mono text-sm font-normal text-[var(--color-ink-muted)] tabular-nums">({cards.length})</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">{subtitle}</p>
          </div>
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs font-medium text-[var(--color-ryoku)] hover:underline whitespace-nowrap cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <ul className="mt-4 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
        {cards.map((card) => {
          const rev = studyState.reviews[card.id];
          return (
            <li key={card.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                  <span className="font-mono">{card.subtopicNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{FLASHCARD_TYPE_LABELS[card.type]}</span>
                  {rev?.lastRating && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{REVIEW_RATING_LABELS[rev.lastRating]}</span>
                    </>
                  )}
                  {rev && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatRelativeDueRu(rev.nextReviewAt)}</span>
                    </>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--color-ink)]">
                  {card.prompt.replace(/\n/g, ' ')}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenCard(card)}
                  className="text-xs font-medium text-[var(--color-ryoku)] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Повторить
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(card.topicId, card.subtopicId, card.blockId)}
                  className="text-xs text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
                >
                  К теме
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
