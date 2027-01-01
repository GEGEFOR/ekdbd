import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Columns2,
  HelpCircle,
  Image as ImageIcon,
  PlayCircle,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import { QuizAttempt } from '../../study/types';
import {
  VISUAL_QUIZ_KIND_LABELS,
  VisualExplanationSpec,
} from '../../visual/types';
import { AnimatedDiagramPlayer } from './AnimatedDiagramPlayer';
import { InteractiveFormulaLab } from './InteractiveFormulaLab';
import { PanZoomScanViewer } from './PanZoomScanViewer';

interface VisualExplanationModalProps {
  spec: VisualExplanationSpec | null;
  subtopicSpecs: VisualExplanationSpec[];
  onSelectSpec: (blockId: string) => void;
  onRecordQuizAttempt?: (attempt: QuizAttempt) => void;
  onClose: () => void;
}

type ModalTab = 'interactive' | 'compare' | 'formula' | 'original';

export function VisualExplanationModal({
  spec,
  subtopicSpecs,
  onSelectSpec,
  onRecordQuizAttempt,
  onClose,
}: VisualExplanationModalProps) {
  const hasInteractive = Boolean(spec && spec.nodes.length > 0);
  const hasFormula = Boolean(spec?.formulaLabId);

  const defaultTab: ModalTab = hasInteractive
    ? 'interactive'
    : hasFormula
    ? 'formula'
    : 'original';

  const [activeTab, setActiveTab] = useState<ModalTab>(defaultTab);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [deepGuideOpen, setDeepGuideOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    if (!spec) return;
    setActiveTab(
      spec.nodes.length > 0 ? 'interactive' : spec.formulaLabId ? 'formula' : 'original'
    );
    setSelectedNodeId(null);
    setDeepGuideOpen(false);
    setQuizOpen(false);
    setAnswers({});
    setQuizSubmitted(false);
  }, [spec?.id]);

  useEffect(() => {
    if (!spec) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [spec, onClose]);

  const selectedNode = useMemo(
    () => spec?.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [spec, selectedNodeId]
  );

  if (!spec) return null;

  const tabs: Array<{ id: ModalTab; label: string; icon: typeof PlayCircle }> = [];
  if (hasInteractive) {
    tabs.push({ id: 'interactive', label: 'Интерактивная реконструкция', icon: PlayCircle });
    tabs.push({ id: 'compare', label: 'Сравнение', icon: Columns2 });
  }
  if (hasFormula) {
    tabs.push({ id: 'formula', label: 'Формула и график', icon: SlidersHorizontal });
  }
  tabs.push({ id: 'original', label: 'Оригинал PDF', icon: ImageIcon });

  const quizQuestions = spec.quiz ?? [];
  const allAnswered =
    quizQuestions.length > 0 && quizQuestions.every((q) => typeof answers[q.id] === 'number');

  const handleCheckQuiz = () => {
    if (!allAnswered || quizQuestions.length === 0) return;
    setQuizSubmitted(true);
    if (onRecordQuizAttempt) {
      const results = quizQuestions.map((q) => {
        const chosenIdx = answers[q.id];
        const correct = chosenIdx === q.correctIndex;
        return {
          questionKey: `vis:${spec.id}:${q.id}`,
          topicId: spec.topicId,
          subtopicId: spec.subtopicId,
          blockId: spec.blockId,
          type: 'single' as const,
          prompt: q.prompt,
          correct,
          expectedAnswerSummary: q.options[q.correctIndex],
          userAnswerSummary: q.options[chosenIdx] ?? '—',
          explanation: q.explanation,
        };
      });
      const correctCount = results.filter((r) => r.correct).length;
      const attempt: QuizAttempt = {
        id: `vis-quiz-${spec.id}-${Date.now()}`,
        timestamp: new Date().toISOString(),
        scope: 'subtopic',
        scopeLabel: `Схема: ${spec.figureLabel}`,
        totalQuestions: results.length,
        correctCount,
        incorrectKeys: results.filter((r) => !r.correct).map((r) => r.questionKey),
        subtopicIds: [spec.subtopicId],
        results,
      };
      onRecordQuizAttempt(attempt);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1E2421]/68 p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="visual-modal-title"
    >
      <div
        className={`my-auto w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-canvas)] shadow-2xl overflow-hidden ${
          activeTab === 'compare' ? 'max-w-7xl' : 'max-w-5xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--color-ryoku)]">
              Наглядные пояснения · {spec.figureLabel}
            </div>
            <h2
              id="visual-modal-title"
              className="mt-0.5 text-base sm:text-lg font-semibold leading-snug text-[var(--color-ink)]"
            >
              {spec.title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
              {spec.shortSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть наглядные пояснения"
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Subtopic switcher */}
        {subtopicSpecs.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 px-4 py-2 sm:px-6">
            <span className="shrink-0 text-[11px] font-medium text-[var(--color-ink-muted)] mr-1">
              В этой теме:
            </span>
            {subtopicSpecs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSpec(item.blockId)}
                className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  item.id === spec.id
                    ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                {item.figureLabel}
              </button>
            ))}
          </div>
        )}

        {/* Strict ARIA tablist */}
        <div
          role="tablist"
          aria-label="Режимы наглядного разбора"
          className="flex gap-1 overflow-x-auto border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 pt-2 sm:px-6"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] sm:min-h-[38px] shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-[var(--color-ryoku)] text-[var(--color-ryoku)]'
                    : 'border-transparent text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="space-y-4 p-4 sm:p-6">
          {activeTab === 'interactive' && hasInteractive && (
            <AnimatedDiagramPlayer
              spec={spec}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          )}

          {activeTab === 'compare' && hasInteractive && (
            <div className="grid gap-4 lg:grid-cols-2 items-start">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--color-ink-secondary)]">
                  Оригинал из PDF (без изменений)
                </div>
                <PanZoomScanViewer
                  imageUrl={spec.originalImageUrl}
                  title={spec.title}
                  sourceFile={spec.sourceFile}
                  pdfPage={spec.pdfPage}
                  bookPage={spec.bookPage}
                  highlightRegion={selectedNode?.scanRegion ?? null}
                  hotspots={spec.hotspots}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={setSelectedNodeId}
                  uncertaintyNote={spec.uncertaintyNote}
                  compact
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--color-ryoku)]">
                  Интерактивная реконструкция
                </div>
                <AnimatedDiagramPlayer
                  spec={spec}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={setSelectedNodeId}
                  compact
                />
              </div>
            </div>
          )}

          {activeTab === 'formula' && spec.formulaLabId && (
            <InteractiveFormulaLab labId={spec.formulaLabId} />
          )}

          {activeTab === 'original' && (
            <PanZoomScanViewer
              imageUrl={spec.originalImageUrl}
              title={spec.title}
              sourceFile={spec.sourceFile}
              pdfPage={spec.pdfPage}
              bookPage={spec.bookPage}
              highlightRegion={selectedNode?.scanRegion ?? null}
              hotspots={spec.hotspots}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              uncertaintyNote={spec.uncertaintyNote}
            />
          )}

          {/* 9-section Deep Educational Guide */}
          {spec.deepGuide && (
            <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
              <button
                type="button"
                onClick={() => setDeepGuideOpen((v) => !v)}
                aria-expanded={deepGuideOpen}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs sm:text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[var(--color-ryoku)]" />
                  <span>Подробный учебный разбор (9 разделов)</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--color-ink-muted)] transition-transform ${
                    deepGuideOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {deepGuideOpen && (
                <div className="grid gap-4 border-t border-[var(--color-border)] px-4 py-4 text-xs leading-relaxed sm:grid-cols-2">
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">1. Что изображено</h4>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">{spec.deepGuide.whatIsShown}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">2. Зачем это нужно</h4>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">{spec.deepGuide.whyNeeded}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">3. Из чего состоит</h4>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[var(--color-ink-secondary)]">
                      {spec.deepGuide.componentsSummary.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">4. Как всё связано</h4>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">{spec.deepGuide.howConnected}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">5. Как это работает</h4>
                    <ul className="mt-1 space-y-1 text-[var(--color-ink-secondary)]">
                      {spec.deepGuide.howItWorks.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">6. Если изменить условия</h4>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[var(--color-ink-secondary)]">
                      {spec.deepGuide.whatIfChanged.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">7. Важные мелочи</h4>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[var(--color-ink-secondary)]">
                      {spec.deepGuide.detailsToNotice.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[var(--color-ink)]">8. Что запомнить</h4>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[var(--color-ink-secondary)]">
                      {spec.deepGuide.keyTakeaways.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/50 p-3 sm:col-span-2">
                    <h4 className="font-semibold text-[var(--color-ryoku)]">9. Как объяснить на экзамене</h4>
                    <p className="mt-1 text-[var(--color-ink)]">{spec.deepGuide.examPitch}</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Comprehension micro-quiz */}
          {quizQuestions.length > 0 && (
            <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
              <button
                type="button"
                onClick={() => setQuizOpen((v) => !v)}
                aria-expanded={quizOpen}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs sm:text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[var(--color-ryoku)]" />
                  <span>Проверка понимания ({quizQuestions.length})</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--color-ink-muted)] transition-transform ${
                    quizOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {quizOpen && (
                <div className="space-y-4 border-t border-[var(--color-border)] px-4 py-4">
                  {quizQuestions.map((q, qIdx) => {
                    const picked = answers[q.id];
                    const isRight = quizSubmitted && picked === q.correctIndex;
                    const isWrong = quizSubmitted && picked !== q.correctIndex;
                    return (
                      <div key={q.id} className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[var(--color-ink)]">
                            {qIdx + 1}. {q.prompt}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                            {VISUAL_QUIZ_KIND_LABELS[q.kind]}
                          </span>
                        </div>
                        <div className="grid gap-1.5">
                          {q.options.map((opt, optIdx) => {
                            const selected = picked === optIdx;
                            let cls =
                              'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)]';
                            if (quizSubmitted) {
                              if (optIdx === q.correctIndex) {
                                cls = 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ink)]';
                              } else if (selected) {
                                cls = 'border-red-400 bg-red-50 text-red-900';
                              }
                            } else if (selected) {
                              cls = 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)]/70 text-[var(--color-ink)]';
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && optIdx === q.correctIndex && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-ryoku)]" />
                                )}
                                {quizSubmitted && selected && optIdx !== q.correctIndex && (
                                  <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-secondary)]">
                            <p className={isRight ? 'text-[var(--color-ryoku)]' : isWrong ? 'text-red-800' : ''}>
                              {q.explanation}
                            </p>
                            {q.relatedNodeId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedNodeId(q.relatedNodeId ?? null);
                                  if (hasInteractive && activeTab !== 'compare') {
                                    setActiveTab('interactive');
                                  }
                                }}
                                className="font-medium text-[var(--color-ryoku)] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                              >
                                Показать на схеме
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        disabled={!allAnswered}
                        onClick={handleCheckQuiz}
                        className="rounded-md bg-[var(--color-ryoku)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Проверить и сохранить результат
                      </button>
                    ) : (
                      <>
                        <span className="text-xs font-medium text-[var(--color-ryoku)]">
                          Результат сохранён в раздел «Прогресс».
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAnswers({});
                            setQuizSubmitted(false);
                          }}
                          className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
                        >
                          Пройти снова
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[11.5px] text-[var(--color-ink-muted)] sm:px-6">
          <div className="min-w-0">
            <span>
              Источник: <span className="font-mono text-[var(--color-ink-secondary)]">{spec.sourceFile}</span>
              {' · '}PDF стр. {spec.pdfPage} · книга стр. {spec.bookPage}
            </span>
            {spec.simplificationNote && (
              <p className="mt-0.5 text-[var(--color-ink-secondary)]">
                {spec.simplificationNote}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            Закрыть
          </button>
        </footer>
      </div>
    </div>
  );
}
