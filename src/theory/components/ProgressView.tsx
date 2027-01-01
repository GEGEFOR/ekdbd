import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import { computeStudySummary, Flashcard, StudyState } from '../study';

interface ProgressViewProps {
  kb: TheoryKnowledgeBase;
  cards: Flashcard[];
  studyState: StudyState;
  completedSubtopicIds: string[];
  visitedSubtopicIds: string[];
  onStartFlashcards: (filter: {
    mode?: 'all' | 'due' | 'hard' | 'favorites';
    subtopicId?: string;
    cardIds?: string[];
  }) => void;
  onStartQuiz: (scope: 'mistakes' | 'subtopic' | 'all', subtopicId?: string) => void;
  onNavigateToTopic: (topicId: string, subtopicId: string) => void;
  onOpenSources: () => void;
}

export function ProgressView({
  kb,
  cards,
  studyState,
  completedSubtopicIds,
  visitedSubtopicIds,
  onStartFlashcards,
  onStartQuiz,
  onNavigateToTopic,
  onOpenSources,
}: ProgressViewProps) {
  const summary = useMemo(
    () =>
      computeStudySummary(
        kb,
        cards,
        studyState,
        completedSubtopicIds,
        visitedSubtopicIds
      ),
    [kb, cards, studyState, completedSubtopicIds, visitedSubtopicIds]
  );

  return (
    <div className="animate-ryoku-enter mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            Прогресс и пробелы
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            Статистика строится исключительно по вашим реальным ответам в карточках, самопроверках и мини-тестах.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSources}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Источники и отчёт</span>
        </button>
      </header>

      {/* Ключевые метрики */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" aria-label="Сводка прогресса">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Прочитано подтем</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
            {summary.completedSubtopics}
            <span className="text-sm font-normal text-[var(--color-ink-muted)]">
              {' '}
              / {summary.totalSubtopics}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
            в процессе: {summary.inProgressSubtopics} · не открыто: {summary.unopenedSubtopics}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Закреплено карточек</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ryoku)]">
            {summary.masteredCards}
            <span className="text-sm font-normal text-[var(--color-ink-muted)]">
              {' '}
              / {summary.totalCards}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
            в избранном: {summary.favoriteCards}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Повторить сегодня</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-review)]">
            {summary.dueCards + summary.attentionCards}
          </div>
          <div className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
            ошибок открыто: {summary.openMistakesCount}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="text-xs text-[var(--color-ink-muted)]">Точность мини-тестов</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-ink)]">
            {summary.quizAccuracyPercent !== null ? `${summary.quizAccuracyPercent}%` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-[var(--color-ink-muted)]">
            пройдено тестов: {summary.quizAttemptsCount}
          </div>
        </div>
      </section>

      {!summary.hasSufficientData && (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center sm:p-8">
          <Layers className="mx-auto h-7 w-7 text-[var(--color-ink-muted)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--color-ink)]">
            Недостаточно данных для оценки знаний
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Мы не показываем искусственный процент готовности и не отмечаем неоткрытые темы как
            слабые. Пройдите несколько карточек или короткий мини-тест, чтобы увидеть реальные пробелы.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onStartFlashcards({ mode: 'all' })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--color-ryoku)] px-4 text-sm font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
            >
              <span>Перейти к карточкам</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onStartQuiz('all')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
            >
              <span>Пройти мини-тест</span>
            </button>
          </div>
        </section>
      )}

      {/* Мои пробелы / Требует внимания */}
      {summary.weakSpots.length > 0 && (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-review)]" />
              <div>
                <h2 className="text-base font-semibold text-[var(--color-ink)]">
                  Требует внимания ({summary.weakSpots.length})
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
                  Темы с реальными ошибками в мини-тестах, оценками «Не вспомнил» / «С трудом» или просроченным повторением.
                </p>
              </div>
            </div>
            {summary.openMistakesCount > 0 && (
              <button
                type="button"
                onClick={() => onStartQuiz('mistakes')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-review)] hover:underline whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Разобрать все ошибки ({summary.openMistakesCount})</span>
              </button>
            )}
          </div>

          <ul className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
            {summary.weakSpots.map((spot) => (
              <li
                key={spot.subtopicId}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[var(--color-ink-muted)]">
                    {spot.topicTitle} · <span className="font-mono">{spot.subtopicNumber}</span>
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-[var(--color-ink)]">
                    {spot.subtopicTitle}
                  </div>
                  <div className="mt-1 text-xs text-[var(--color-review)]">
                    {spot.reasons.join(' · ')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {spot.recommendedCardIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onStartFlashcards({ cardIds: spot.recommendedCardIds })
                      }
                      className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
                    >
                      Карточки
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartQuiz('subtopic', spot.subtopicId)}
                    className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    Мини-тест
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToTopic(spot.topicId, spot.subtopicId)}
                    className="px-2 py-1.5 text-xs font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
                  >
                    Конспект
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Сильные стороны */}
      {summary.strongestSubtopics.length > 0 && (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--color-ryoku)]" />
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Хорошо усвоенные темы
            </h2>
          </div>
          <ul className="mt-3 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
            {summary.strongestSubtopics.map((item) => (
              <li key={item.subtopicId} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-medium text-[var(--color-ink)]">{item.label}</div>
                  <div className="text-xs text-[var(--color-ink-muted)]">{item.scoreLabel}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToTopic(item.topicId, item.subtopicId)}
                  className="text-xs font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
                >
                  Открыть
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* История последних мини-тестов */}
      {studyState.quizAttempts.length > 0 && (
        <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">
            История проверок
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-ink-muted)]">
                  <th className="py-2 pr-4 font-medium">Дата</th>
                  <th className="py-2 pr-4 font-medium">Охват</th>
                  <th className="py-2 font-medium text-right">Результат</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {studyState.quizAttempts
                  .slice(-8)
                  .reverse()
                  .map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="py-2.5 pr-4 font-mono tabular-nums text-[var(--color-ink-muted)] whitespace-nowrap">
                        {new Date(attempt.timestamp).toLocaleDateString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 pr-4 text-[var(--color-ink)]">{attempt.scopeLabel}</td>
                      <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--color-ryoku)] whitespace-nowrap">
                        {attempt.correctCount} / {attempt.totalQuestions}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
