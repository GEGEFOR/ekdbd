import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  RotateCcw,
  X,
} from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import {
  ActiveRecallItem,
  generateActiveRecallItems,
  generateMiniQuiz,
  gradeQuizQuestion,
  QUIZ_QUESTION_TYPE_LABELS,
  QuizAnswerResult,
  QuizAttempt,
  QuizQuestion,
  QuizScope,
  QuizUserAnswer,
  REVIEW_RATING_LABELS,
  ReviewRating,
  StudyState,
} from '../study';
import { renderLatexToHtml } from './MathFormula';

export interface PracticePreset {
  mode?: 'recall' | 'quiz';
  scope?: QuizScope;
  topicId?: string;
  subtopicId?: string;
  autoStart?: boolean;
  nonce?: number;
}

interface PracticeViewProps {
  kb: TheoryKnowledgeBase;
  studyState: StudyState;
  preset?: PracticePreset;
  onRecordActiveRecall: (item: ActiveRecallItem, rating: ReviewRating) => void;
  onCompleteQuizAttempt: (attempt: QuizAttempt) => void;
  onNavigateToTopic: (topicId: string, subtopicId: string, blockId?: string) => void;
}

export function PracticeView({
  kb,
  studyState,
  preset,
  onRecordActiveRecall,
  onCompleteQuizAttempt,
  onNavigateToTopic,
}: PracticeViewProps) {
  const [mode, setMode] = useState<'recall' | 'quiz'>(preset?.mode ?? 'quiz');

  // Active recall state
  const recallItems = useMemo(() => generateActiveRecallItems(kb), [kb]);
  const [recallTopicFilter, setRecallTopicFilter] = useState<string>('');
  const [recallIndex, setRecallIndex] = useState(0);
  const [recallDraft, setRecallDraft] = useState('');
  const [recallRevealed, setRecallRevealed] = useState(false);

  // Quiz setup state
  const [scope, setScope] = useState<QuizScope>(preset?.scope ?? 'all');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    preset?.topicId ?? kb.topics[0]?.id ?? ''
  );
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string>(
    preset?.subtopicId ?? kb.topics[0]?.subtopics[0]?.id ?? ''
  );
  const [selectedMultiTopics, setSelectedMultiTopics] = useState<string[]>(
    kb.topics.slice(0, 2).map((t) => t.id)
  );
  const [questionCount, setQuestionCount] = useState<number>(6);

  // Active quiz session state
  const [activeQuiz, setActiveQuiz] = useState<{
    scope: QuizScope;
    scopeLabel: string;
    questions: QuizQuestion[];
  } | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState<QuizUserAnswer | null>(null);
  const [currentResult, setCurrentResult] = useState<QuizAnswerResult | null>(null);
  const [sessionResults, setSessionResults] = useState<
    Array<{ question: QuizQuestion; result: QuizAnswerResult }>
  >([]);
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);

  const createInitialAnswer = (q: QuizQuestion): QuizUserAnswer => {
    switch (q.type) {
      case 'single':
        return { type: 'single', selectedIndex: null };
      case 'multiple':
        return { type: 'multiple', selectedIndices: [] };
      case 'matching':
        return { type: 'matching', assignments: {} };
      case 'sequence':
        return { type: 'sequence', orderedItems: [...(q.sequenceItems ?? [])] };
      case 'cloze':
        return { type: 'cloze', text: '' };
      case 'short':
        return { type: 'short', text: '' };
      case 'open':
        return { type: 'open', text: '', selfPassed: null };
    }
  };

  const launchQuiz = (override?: {
    scope: QuizScope;
    topicId?: string;
    subtopicId?: string;
  }) => {
    const useScope = override?.scope ?? scope;
    const useTopicId = override?.topicId ?? selectedTopicId;
    const useSubtopicId = override?.subtopicId ?? selectedSubtopicId;

    const generated = generateMiniQuiz(kb, studyState, {
      scope: useScope,
      topicId: useTopicId,
      subtopicId: useSubtopicId,
      topicIds: selectedMultiTopics,
      questionCount,
    });

    if (generated.questions.length === 0) {
      setActiveQuiz(null);
      setFinishedAttempt(null);
      return;
    }

    setMode('quiz');
    setFinishedAttempt(null);
    setSessionResults([]);
    setQIndex(0);
    setCurrentResult(null);
    setDraftAnswer(createInitialAnswer(generated.questions[0]));
    setActiveQuiz({
      scope: useScope,
      scopeLabel: generated.scopeLabel,
      questions: generated.questions,
    });
  };

  useEffect(() => {
    if (!preset) return;
    if (preset.mode) setMode(preset.mode);
    if (preset.scope) setScope(preset.scope);
    if (preset.topicId) setSelectedTopicId(preset.topicId);
    if (preset.subtopicId) setSelectedSubtopicId(preset.subtopicId);
    if (preset.autoStart && preset.scope) {
      launchQuiz({
        scope: preset.scope,
        topicId: preset.topicId,
        subtopicId: preset.subtopicId,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  const filteredRecall = useMemo(() => {
    if (!recallTopicFilter) return recallItems;
    return recallItems.filter((item) => item.topicId === recallTopicFilter);
  }, [recallItems, recallTopicFilter]);

  const safeRecallIdx =
    filteredRecall.length > 0 ? Math.min(recallIndex, filteredRecall.length - 1) : 0;
  const activeRecallItem = filteredRecall[safeRecallIdx] ?? null;

  const recallLatexHtml = useMemo(() => {
    if (!activeRecallItem?.latex) return '';
    return renderLatexToHtml(activeRecallItem.latex, true);
  }, [activeRecallItem?.latex]);

  const currentQuestion = activeQuiz?.questions[qIndex] ?? null;
  const quizLatexHtml = useMemo(() => {
    if (!currentQuestion?.latex) return '';
    return renderLatexToHtml(currentQuestion.latex, true);
  }, [currentQuestion?.latex]);

  const handleCheckAnswer = (forcedOpenPass?: boolean) => {
    if (!currentQuestion || !draftAnswer) return;
    const answerToGrade: QuizUserAnswer =
      currentQuestion.type === 'open' && draftAnswer.type === 'open' && forcedOpenPass !== undefined
        ? { ...draftAnswer, selfPassed: forcedOpenPass }
        : draftAnswer;

    const result = gradeQuizQuestion(currentQuestion, answerToGrade);
    setDraftAnswer(answerToGrade);
    setCurrentResult(result);
  };

  const handleNextQuestion = () => {
    if (!activeQuiz || !currentQuestion || !currentResult) return;
    const updatedResults = [...sessionResults, { question: currentQuestion, result: currentResult }];
    setSessionResults(updatedResults);

    if (qIndex + 1 < activeQuiz.questions.length) {
      const nextQ = activeQuiz.questions[qIndex + 1];
      setQIndex(qIndex + 1);
      setCurrentResult(null);
      setDraftAnswer(createInitialAnswer(nextQ));
    } else {
      const correctCount = updatedResults.filter((r) => r.result.correct).length;
      const attempt: QuizAttempt = {
        id: `quiz-${Date.now()}`,
        timestamp: new Date().toISOString(),
        scope: activeQuiz.scope,
        scopeLabel: activeQuiz.scopeLabel,
        totalQuestions: updatedResults.length,
        correctCount,
        incorrectKeys: updatedResults
          .filter((r) => !r.result.correct)
          .map((r) => r.question.key),
        subtopicIds: Array.from(new Set(updatedResults.map((r) => r.question.subtopicId))),
        results: updatedResults.map((r) => ({
          questionKey: r.question.key,
          topicId: r.question.topicId,
          subtopicId: r.question.subtopicId,
          blockId: r.question.blockId,
          type: r.question.type,
          prompt: r.question.prompt,
          correct: r.result.correct,
          expectedAnswerSummary: r.result.expectedAnswerSummary,
          userAnswerSummary: r.result.userAnswerSummary,
          explanation: r.question.explanation,
        })),
      };
      onCompleteQuizAttempt(attempt);
      setFinishedAttempt(attempt);
      setActiveQuiz(null);
      setCurrentResult(null);
      setDraftAnswer(null);
    }
  };

  const canSubmitCurrent = () => {
    if (!draftAnswer || !currentQuestion) return false;
    if (draftAnswer.type === 'single') return draftAnswer.selectedIndex !== null;
    if (draftAnswer.type === 'multiple') return draftAnswer.selectedIndices.length > 0;
    if (draftAnswer.type === 'matching') {
      return (currentQuestion.matchingPairs ?? []).every((p) => Boolean(draftAnswer.assignments[p.id]));
    }
    if (draftAnswer.type === 'sequence') return draftAnswer.orderedItems.length > 0;
    if (draftAnswer.type === 'cloze' || draftAnswer.type === 'short') {
      return draftAnswer.text.trim().length > 0;
    }
    return false;
  };

  const moveSequenceItem = (index: number, delta: -1 | 1) => {
    if (!draftAnswer || draftAnswer.type !== 'sequence') return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= draftAnswer.orderedItems.length) return;
    const arr = [...draftAnswer.orderedItems];
    [arr[index], arr[nextIdx]] = [arr[nextIdx], arr[index]];
    setDraftAnswer({ type: 'sequence', orderedItems: arr });
  };

  const recommendedSubtopicsFromAttempt = useMemo(() => {
    if (!finishedAttempt) return [];
    const seen = new Set<string>();
    const list: Array<{ topicId: string; subtopicId: string; label: string }> = [];
    for (const r of finishedAttempt.results) {
      if (r.correct || seen.has(r.subtopicId)) continue;
      seen.add(r.subtopicId);
      const topic = kb.topics.find((t) => t.id === r.topicId);
      const sub = topic?.subtopics.find((s) => s.id === r.subtopicId);
      if (sub) {
        list.push({ topicId: r.topicId, subtopicId: r.subtopicId, label: `${sub.number} ${sub.title}` });
      }
    }
    return list;
  }, [finishedAttempt, kb.topics]);

  return (
    <div className="animate-ryoku-enter mx-auto max-w-3xl space-y-6">
      <header className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            Проверка знаний
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
            Активное воспроизведение определений и мини-тесты с разбором ошибок по реальному конспекту.
          </p>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-md bg-[var(--color-surface-muted)] p-1 sm:self-auto"
          role="tablist"
          aria-label="Инструмент проверки"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'quiz'}
            onClick={() => setMode('quiz')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'quiz'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            Мини-тесты
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'recall'}
            onClick={() => setMode('recall')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'recall'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            Проверить себя
          </button>
        </div>
      </header>

      {/* ==================== РЕЖИМ: ПРОВЕРИТЬ СЕБЯ ==================== */}
      {mode === 'recall' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={recallTopicFilter}
              onChange={(e) => {
                setRecallTopicFilter(e.target.value);
                setRecallIndex(0);
                setRecallDraft('');
                setRecallRevealed(false);
              }}
              aria-label="Выберите главу для самопроверки"
              className="min-h-[40px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs text-[var(--color-ink)]"
            >
              <option value="">Все главы ({recallItems.length})</option>
              {kb.topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.number} {t.title}
                </option>
              ))}
            </select>
            <div className="font-mono text-xs text-[var(--color-ink-muted)] tabular-nums">
              {filteredRecall.length > 0 ? `${safeRecallIdx + 1} / ${filteredRecall.length}` : '0'}
            </div>
          </div>

          {activeRecallItem && (
            <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
                <div className="flex flex-wrap items-center gap-x-2">
                  <span className="font-medium text-[var(--color-ryoku)]">
                    {activeRecallItem.kindLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeRecallItem.subtopicNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeRecallItem.subtopicTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToTopic(
                      activeRecallItem.topicId,
                      activeRecallItem.subtopicId,
                      activeRecallItem.blockId
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>К теме</span>
                </button>
              </div>

              {activeRecallItem.needsReview && (
                <div className="flex items-start gap-2 rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3.5 py-2 text-xs text-[var(--color-ink)]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-review)]" />
                  <span>Исходный блок помечен на сверку со сканом PDF.</span>
                </div>
              )}

              <h2 className="font-serif text-lg leading-relaxed text-[var(--color-ink)] sm:text-xl">
                {activeRecallItem.prompt}
              </h2>

              <div>
                <label
                  htmlFor="recall-draft"
                  className="text-xs font-medium text-[var(--color-ink-muted)]"
                >
                  Сформулируйте ответ своими словами (по желанию)
                </label>
                <textarea
                  id="recall-draft"
                  rows={3}
                  value={recallDraft}
                  onChange={(e) => setRecallDraft(e.target.value)}
                  placeholder="Набросайте ключевую мысль, этапы или переменные перед тем, как открыть эталон…"
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ryoku)] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[var(--color-ink-muted)]">
                  Проверка выполняется самостоятельно по эталонному ответу из конспекта (автоматическая проверка с AI оставлена как необязательное расширение на следующий этап).
                </p>
              </div>

              {!recallRevealed ? (
                <button
                  type="button"
                  onClick={() => setRecallRevealed(true)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--color-ryoku)] px-5 text-sm font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
                >
                  Сравнить с конспектом
                </button>
              ) : (
                <div className="space-y-4 border-t border-[var(--color-border)] pt-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ryoku)]">
                      Эталонный ответ
                    </div>
                    {recallLatexHtml && (
                      <div
                        className="mt-3 overflow-x-auto rounded-md bg-[var(--color-canvas)] px-4 py-3 text-center"
                        dangerouslySetInnerHTML={{ __html: recallLatexHtml }}
                      />
                    )}
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink)]">
                      {activeRecallItem.referenceAnswer}
                    </p>
                  </div>

                  {activeRecallItem.keyPoints.length > 0 && (
                    <div className="rounded-md bg-[var(--color-canvas)] p-3.5">
                      <div className="text-xs font-medium text-[var(--color-ink-secondary)]">
                        Ключевые опорные пункты для самопроверки:
                      </div>
                      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--color-ink)]">
                        {activeRecallItem.keyPoints.map((kp, idx) => (
                          <li key={idx}>• {kp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <div className="text-xs text-[var(--color-ink-muted)]">
                      Насколько точно удалось воспроизвести материал?
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {(['again', 'hard', 'good', 'easy'] as ReviewRating[]).map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => {
                            onRecordActiveRecall(activeRecallItem, rating);
                            setRecallDraft('');
                            setRecallRevealed(false);
                            setRecallIndex((prev) => (prev + 1) % filteredRecall.length);
                          }}
                          className="min-h-[44px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)] hover:text-[var(--color-ryoku)] cursor-pointer"
                        >
                          {REVIEW_RATING_LABELS[rating]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      )}

      {/* ==================== РЕЖИМ: МИНИ-ТЕСТЫ ==================== */}
      {mode === 'quiz' && !activeQuiz && !finishedAttempt && (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Настроить мини-тест
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
              Поддерживаются 7 типов заданий: один/несколько ответов, соответствие, порядок этапов, пропуск, краткий и развёрнутый ответ.
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-[var(--color-ink-muted)]">Охват</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { id: 'all', title: 'По всем главам', desc: 'Смешанная проверка всего конспекта' },
                  { id: 'topic', title: 'По одной главе', desc: 'Выберите главу для закрепления' },
                  { id: 'subtopic', title: 'По конкретной подтеме', desc: 'Короткая проверка после чтения' },
                  { id: 'multi', title: 'По нескольким главам', desc: 'Соберите свою комбинацию тем' },
                  {
                    id: 'mistakes',
                    title: `Только ошибки (${studyState.mistakeKeys.length})`,
                    desc:
                      studyState.mistakeKeys.length > 0
                        ? 'Повтор вопросов, в которых были ошибки'
                        : 'Пока ошибок нет — список заполнится после тестов',
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.id === 'mistakes' && studyState.mistakeKeys.length === 0}
                  onClick={() => setScope(item.id)}
                  className={`flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                    scope === item.id
                      ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <span className="text-sm font-medium text-[var(--color-ink)]">{item.title}</span>
                  <span className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
                    {item.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {scope === 'topic' && (
            <div>
              <label htmlFor="quiz-topic" className="text-xs font-medium text-[var(--color-ink-muted)]">
                Глава
              </label>
              <select
                id="quiz-topic"
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
              >
                {kb.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.number} {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {scope === 'subtopic' && (
            <div>
              <label htmlFor="quiz-sub" className="text-xs font-medium text-[var(--color-ink-muted)]">
                Подтема
              </label>
              <select
                id="quiz-sub"
                value={selectedSubtopicId}
                onChange={(e) => setSelectedSubtopicId(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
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
            </div>
          )}

          {scope === 'multi' && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--color-ink-muted)]">Отметьте главы</div>
              <div className="space-y-1.5">
                {kb.topics.map((t) => {
                  const checked = selectedMultiTopics.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedMultiTopics((prev) =>
                            checked ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                          )
                        }
                        className="h-4 w-4 accent-[var(--color-ryoku)]"
                      />
                      <span>
                        {t.number} {t.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
            <div className="flex items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
              <span>Вопросов:</span>
              {[5, 8, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuestionCount(n)}
                  className={`min-h-[36px] min-w-[40px] rounded-md border font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                    questionCount === n
                      ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] font-semibold text-[var(--color-ryoku)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={
                (scope === 'multi' && selectedMultiTopics.length === 0) ||
                (scope === 'mistakes' && studyState.mistakeKeys.length === 0)
              }
              onClick={() => launchQuiz()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--color-ryoku)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] disabled:opacity-50 cursor-pointer"
            >
              <span>Начать мини-тест</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Активный вопрос мини-теста */}
      {mode === 'quiz' && activeQuiz && currentQuestion && draftAnswer && (
        <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
            <div className="text-xs text-[var(--color-ink-muted)]">
              <span className="font-medium text-[var(--color-ryoku)]">
                {QUIZ_QUESTION_TYPE_LABELS[currentQuestion.type]}
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono">{currentQuestion.subtopicNumber}</span>
              <span aria-hidden="true"> · </span>
              <span>{activeQuiz.scopeLabel}</span>
            </div>
            <div className="font-mono text-xs font-medium text-[var(--color-ink)] tabular-nums">
              Вопрос {qIndex + 1} из {activeQuiz.questions.length}
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
            <div
              className="h-full bg-[var(--color-ryoku)] transition-all duration-300"
              style={{
                width: `${((qIndex + (currentResult ? 1 : 0)) / activeQuiz.questions.length) * 100}%`,
              }}
            />
          </div>

          {currentQuestion.needsReview && (
            <div className="flex items-start gap-2 rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3.5 py-2 text-xs text-[var(--color-ink)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-review)]" />
              <span>Фрагмент источника отмечен на проверку — сверьтесь со сканом PDF при разборе.</span>
            </div>
          )}

          <h2 className="whitespace-pre-line font-serif text-lg leading-relaxed text-[var(--color-ink)] sm:text-xl">
            {currentQuestion.prompt}
          </h2>

          {/* SINGLE CHOICE */}
          {currentQuestion.type === 'single' && draftAnswer.type === 'single' && (
            <div className="space-y-2">
              {currentQuestion.options?.map((opt, idx) => {
                const selected = draftAnswer.selectedIndex === idx;
                const isCorrectOpt = idx === currentQuestion.correctOptionIndex;
                let style =
                  'border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-ryoku)]';
                if (currentResult) {
                  if (isCorrectOpt) {
                    style = 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ink)]';
                  } else if (selected && !isCorrectOpt) {
                    style = 'border-[#C99B90] bg-[#FDF4F2] text-[#8F2D1E]';
                  }
                } else if (selected) {
                  style = 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(currentResult)}
                    onClick={() => setDraftAnswer({ type: 'single', selectedIndex: idx })}
                    className={`flex min-h-[48px] w-full items-center gap-3 rounded-md border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="font-mono text-xs text-[var(--color-ink-muted)]">
                      {idx + 1}.
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* MULTIPLE CHOICE */}
          {currentQuestion.type === 'multiple' && draftAnswer.type === 'multiple' && (
            <div className="space-y-2">
              {currentQuestion.options?.map((opt, idx) => {
                const checked = draftAnswer.selectedIndices.includes(idx);
                return (
                  <label
                    key={idx}
                    className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-md border px-4 py-2.5 text-sm transition-colors ${
                      checked
                        ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)]'
                        : 'border-[var(--color-border)] bg-[var(--color-canvas)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={Boolean(currentResult)}
                      checked={checked}
                      onChange={() =>
                        setDraftAnswer({
                          type: 'multiple',
                          selectedIndices: checked
                            ? draftAnswer.selectedIndices.filter((i) => i !== idx)
                            : [...draftAnswer.selectedIndices, idx],
                        })
                      }
                      className="mt-0.5 h-4 w-4 accent-[var(--color-ryoku)]"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
          )}

          {/* MATCHING */}
          {currentQuestion.type === 'matching' && draftAnswer.type === 'matching' && (
            <div className="space-y-3">
              {currentQuestion.matchingPairs?.map((pair) => (
                <div
                  key={pair.id}
                  className="flex flex-col gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm font-medium text-[var(--color-ink)] sm:w-2/5">
                    {pair.left}
                  </span>
                  <select
                    disabled={Boolean(currentResult)}
                    value={draftAnswer.assignments[pair.id] ?? ''}
                    onChange={(e) =>
                      setDraftAnswer({
                        type: 'matching',
                        assignments: {
                          ...draftAnswer.assignments,
                          [pair.id]: e.target.value,
                        },
                      })
                    }
                    className="min-h-[40px] flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-ink)]"
                  >
                    <option value="">Выберите определение…</option>
                    {currentQuestion.matchingRightOptions?.map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* SEQUENCE */}
          {currentQuestion.type === 'sequence' && draftAnswer.type === 'sequence' && (
            <div className="space-y-2">
              {draftAnswer.orderedItems.map((step, idx) => (
                <div
                  key={`${step}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[var(--color-ryoku)] tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="text-sm text-[var(--color-ink)]">{step}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(currentResult) || idx === 0}
                      onClick={() => moveSequenceItem(idx, -1)}
                      aria-label="Переместить выше"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        Boolean(currentResult) || idx === draftAnswer.orderedItems.length - 1
                      }
                      onClick={() => moveSequenceItem(idx, 1)}
                      aria-label="Переместить ниже"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CLOZE */}
          {currentQuestion.type === 'cloze' && draftAnswer.type === 'cloze' && (
            <div className="space-y-3">
              {currentQuestion.clozeTemplate && (
                <p className="rounded-md bg-[var(--color-canvas)] p-4 text-sm leading-relaxed text-[var(--color-ink)]">
                  {currentQuestion.clozeTemplate}
                </p>
              )}
              <input
                type="text"
                disabled={Boolean(currentResult)}
                value={draftAnswer.text}
                onChange={(e) => setDraftAnswer({ type: 'cloze', text: e.target.value })}
                placeholder="Введите пропущенное слово или термин"
                className="min-h-[44px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
              />
            </div>
          )}

          {/* SHORT */}
          {currentQuestion.type === 'short' && draftAnswer.type === 'short' && (
            <input
              type="text"
              disabled={Boolean(currentResult)}
              value={draftAnswer.text}
              onChange={(e) => setDraftAnswer({ type: 'short', text: e.target.value })}
              placeholder="Введите название термина или аббревиатуру"
              className="min-h-[44px] w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
            />
          )}

          {/* OPEN */}
          {currentQuestion.type === 'open' && draftAnswer.type === 'open' && (
            <div className="space-y-3">
              <textarea
                rows={3}
                disabled={Boolean(currentResult)}
                value={draftAnswer.text}
                onChange={(e) =>
                  setDraftAnswer({ type: 'open', text: e.target.value, selfPassed: null })
                }
                placeholder="Запишите ответ кратко своими словами и сверьте с эталоном ниже…"
                className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
              />

              {!currentResult && (
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-[var(--color-ryoku)]">
                    Опорные пункты для самопроверки:
                  </div>
                  {quizLatexHtml && (
                    <div
                      className="overflow-x-auto rounded bg-white px-3 py-2 text-center"
                      dangerouslySetInnerHTML={{ __html: quizLatexHtml }}
                    />
                  )}
                  <ul className="space-y-1 text-xs leading-relaxed text-[var(--color-ink)]">
                    {currentQuestion.keyPoints?.map((kp, i) => (
                      <li key={i}>• {kp}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleCheckAnswer(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] px-3.5 text-xs font-medium text-[var(--color-ryoku)] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Ответил верно</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCheckAnswer(false)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#D9B8B0] bg-[#FDF4F2] px-3.5 text-xs font-medium text-[#8F2D1E] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Нужно повторить</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Результат текущего вопроса */}
          {currentResult && (
            <div
              className={`rounded-lg border p-4 space-y-2 ${
                currentResult.correct
                  ? 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70'
                  : 'border-[#D9B8B0] bg-[#FDF4F2]'
              }`}
            >
              <div
                className={`text-xs font-semibold ${
                  currentResult.correct ? 'text-[var(--color-ryoku)]' : 'text-[#8F2D1E]'
                }`}
              >
                {currentResult.correct ? 'Верно' : 'Есть ошибка'} — {currentResult.feedback}
              </div>
              {!currentResult.correct && (
                <div className="text-xs leading-relaxed text-[var(--color-ink)]">
                  <span className="font-medium">Ожидаемый ответ:</span>{' '}
                  {currentResult.expectedAnswerSummary}
                </div>
              )}
              <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                {currentQuestion.explanation}
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigateToTopic(
                    currentQuestion.topicId,
                    currentQuestion.subtopicId,
                    currentQuestion.blockId
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Открыть исходный фрагмент ({currentQuestion.subtopicNumber})</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
            <button
              type="button"
              onClick={() => {
                setActiveQuiz(null);
                setCurrentResult(null);
                setDraftAnswer(null);
              }}
              className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              Завершить тест
            </button>

            {!currentResult && currentQuestion.type !== 'open' && (
              <button
                type="button"
                disabled={!canSubmitCurrent()}
                onClick={() => handleCheckAnswer()}
                className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--color-ryoku)] px-5 text-sm font-medium text-white hover:bg-[var(--color-ryoku-hover)] disabled:opacity-45 cursor-pointer"
              >
                Проверить ответ
              </button>
            )}

            {currentResult && (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-5 text-sm font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
              >
                <span>
                  {qIndex + 1 < activeQuiz.questions.length ? 'Следующий вопрос' : 'Показать итоги'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </article>
      )}

      {/* Итоги мини-теста */}
      {mode === 'quiz' && finishedAttempt && (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
            <div>
              <div className="text-xs text-[var(--color-ink-muted)]">
                {finishedAttempt.scopeLabel}
              </div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-ink)]">
                Результат:{' '}
                <span className="font-mono tabular-nums text-[var(--color-ryoku)]">
                  {finishedAttempt.correctCount} / {finishedAttempt.totalQuestions}
                </span>
              </h2>
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                {finishedAttempt.correctCount === finishedAttempt.totalQuestions
                  ? 'Отлично — все вопросы пройдены без ошибок.'
                  : 'Ошибки автоматически сохранены в раздел «Работа над ошибками» и учтены в прогрессе.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {finishedAttempt.incorrectKeys.length > 0 && (
                <button
                  type="button"
                  onClick={() => launchQuiz({ scope: 'mistakes' })}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3.5 text-xs font-medium text-[var(--color-review)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Разобрать ошибки ({finishedAttempt.incorrectKeys.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFinishedAttempt(null)}
                className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-ryoku)] px-4 text-xs font-medium text-white cursor-pointer"
              >
                Новый тест
              </button>
            </div>
          </div>

          {recommendedSubtopicsFromAttempt.length > 0 && (
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <div className="text-xs font-semibold text-[var(--color-ink)]">
                Что стоит повторить по итогам теста:
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {recommendedSubtopicsFromAttempt.map((item) => (
                  <button
                    key={item.subtopicId}
                    type="button"
                    onClick={() => onNavigateToTopic(item.topicId, item.subtopicId)}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {finishedAttempt.results.map((res, i) => (
              <div
                key={`${res.questionKey}-${i}`}
                className="rounded-lg border border-[var(--color-border)] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      res.correct ? 'text-[var(--color-ryoku)]' : 'text-[#8F2D1E]'
                    }`}
                  >
                    {res.correct ? 'Верно' : 'Ошибка'} · {QUIZ_QUESTION_TYPE_LABELS[res.type]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateToTopic(res.topicId, res.subtopicId, res.blockId)}
                    className="text-[var(--color-ryoku)] hover:underline cursor-pointer"
                  >
                    К теме
                  </button>
                </div>
                <p className="text-sm font-medium text-[var(--color-ink)]">{res.prompt}</p>
                {!res.correct && (
                  <p className="text-xs text-[var(--color-ink-secondary)]">
                    Ваш ответ: {res.userAnswerSummary} · Правильно: {res.expectedAnswerSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
