import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Flag,
  Lightbulb,
  Link2,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
} from 'lucide-react';
import { getExpandedNotesForQuestion, NotesBridgeItem } from '../../exam/notesBridge';
import { buildCanonicalAnswerBlocks } from '../../exam/questionsRegistry';
import { extractKeyNumbers } from '../../exam/richText';
import { evaluateSelfCheckResponse } from '../../exam/selfCheck';
import { getExamMasteryStatus } from '../../exam/storage';
import {
  EXAM_MASTERY_LABELS,
  EXAM_SOURCE_TAG_META,
  EXAM_TOPIC_GROUP_LABELS,
  ExamQuestionProgress,
  OfficialExamQuestion,
  SelfCheckEvaluation,
} from '../../exam/types';
import { copyExamQuestionsToClipboard } from '../../export/copyHtml';
import { exportExamQuestionsToDocx } from '../../export/exportDocx';
import { ALL_VISUAL_SPECS } from '../../visual';
import { renderLatexToHtml } from '../MathFormula';
import { InlineVisualPanel } from '../visual/InlineVisualPanel';
import { RichText } from './RichText';

const VISUAL_BY_ID = new Map(ALL_VISUAL_SPECS.map((s) => [s.id, s]));

type ReaderDepth = 'full_notes' | 'full' | 'short';

interface ExamAnswerReaderProps {
  question: OfficialExamQuestion;
  progress?: ExamQuestionProgress;
  prevQuestion?: OfficialExamQuestion | null;
  nextQuestion?: OfficialExamQuestion | null;
  totalQuestionsCount?: number;
  positionIndex?: number;
  onBack?: () => void;
  onOpenQuestion: (number: number) => void;
  onNavigateToTopic: (topicId: string, subtopicId?: string) => void;
  onExpandVisualModal?: (blockId: string) => void;
  onToggleBookmark: (num: number) => void;
  onToggleNeedsReview: (num: number) => void;
  onRate: (num: number, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onSaveSelfCheck: (num: number, score: number, note?: string) => void;
  defaultDepth?: ReaderDepth;
  hideBackButton?: boolean;
}

const INTERACTIVE_TAP_SELECTOR =
  'button, a, input, textarea, select, svg, table, [role="tab"], [data-testid^="inline-visual-"], [data-no-edge-tap="true"]';

function renderNotesItem(item: NotesBridgeItem) {
  const meta = EXAM_SOURCE_TAG_META[item.tag];
  const citationLine = (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--color-ink-muted)]">
      <span className={`rounded border px-1.5 py-[1px] font-medium ${meta.className}`}>
        {meta.shortLabel}
      </span>
      <span>{item.citation}</span>
    </span>
  );

  if (item.kind === 'heading') {
    return (
      <div
        key={item.id}
        className="mt-4 first:mt-0 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-border)]/80 pb-1"
      >
        <h5 className="text-[13px] font-semibold text-[var(--color-ink)]">{item.text}</h5>
        {citationLine}
      </div>
    );
  }

  if (item.kind === 'paragraph') {
    return (
      <div key={item.id} className="space-y-1">
        <p className="text-[14px] leading-relaxed text-[var(--color-ink)]">
          <RichText text={item.text ?? ''} />
        </p>
        <div>{citationLine}</div>
      </div>
    );
  }

  if (item.kind === 'list') {
    const Tag = item.ordered ? 'ol' : 'ul';
    return (
      <div key={item.id} className="space-y-1.5">
        {item.title && (
          <div className="text-xs font-semibold text-[var(--color-ink)]">
            <RichText text={item.title} compact />
          </div>
        )}
        <Tag
          className={`space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[var(--color-ink)] ${
            item.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {(item.items ?? []).map((li, i) => (
            <li key={i}>
              <RichText text={li} />
            </li>
          ))}
        </Tag>
        <div>{citationLine}</div>
      </div>
    );
  }

  if (item.kind === 'definition') {
    return (
      <div
        key={item.id}
        className="rounded-md border-l-3 border-l-[var(--color-ryoku)] border border-[var(--color-border)] bg-[var(--color-canvas)]/80 p-3 space-y-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--color-ryoku)]">{item.title}</span>
          {citationLine}
        </div>
        <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)]">
          <RichText text={item.text ?? ''} />
        </p>
      </div>
    );
  }

  if (item.kind === 'note') {
    const toneCls =
      item.tone === 'warning' || item.tone === 'review'
        ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)]/55'
        : item.tone === 'exception'
        ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)]/55'
        : 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/45';
    const titleCls =
      item.tone === 'warning' || item.tone === 'review'
        ? 'text-[var(--color-review)]'
        : item.tone === 'exception'
        ? 'text-[var(--color-handwritten)]'
        : 'text-[var(--color-ryoku)]';
    return (
      <div key={item.id} className={`rounded-md border p-3 space-y-1.5 ${toneCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1 text-xs font-semibold ${titleCls}`}>
            {(item.tone === 'warning' || item.tone === 'review') && (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{item.title ?? 'Примечание из конспекта'}</span>
          </span>
          {citationLine}
        </div>
        <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)]">
          <RichText text={item.text ?? ''} />
        </p>
      </div>
    );
  }

  if (item.kind === 'process') {
    return (
      <div
        key={item.id}
        className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/70 p-3 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--color-ink)]">
            {item.title ?? 'Последовательность процесса'}
          </span>
          {citationLine}
        </div>
        {item.text && (
          <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <RichText text={item.text} compact />
          </p>
        )}
        <ol className="grid gap-2 sm:grid-cols-2">
          {(item.steps ?? []).map((st) => (
            <li
              key={st.number}
              className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-xs leading-relaxed"
            >
              <div className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-ryoku-soft)] font-mono text-[11px] font-semibold text-[var(--color-ryoku)]">
                  {st.number}
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-semibold text-[var(--color-ink)]">{st.title}</div>
                  <div className="text-[var(--color-ink-secondary)]">
                    <RichText text={st.description} compact />
                  </div>
                  {st.note && (
                    <div className="pt-0.5 text-[11px] text-[var(--color-ryoku)]">
                      <RichText text={st.note} compact />
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (item.kind === 'formula') {
    return (
      <div
        key={item.id}
        className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-canvas)] p-3 space-y-1.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--color-ink)]">{item.title}</span>
          {citationLine}
        </div>
        {item.latex && (
          <div
            className="overflow-x-auto py-1 text-center"
            dangerouslySetInnerHTML={{ __html: renderLatexToHtml(item.latex, true) }}
          />
        )}
        {item.text && (
          <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <RichText text={item.text} compact />
          </p>
        )}
        {item.variables && item.variables.length > 0 && (
          <ul className="grid gap-1 border-t border-[var(--color-border)] pt-2 text-[11.5px] sm:grid-cols-2">
            {item.variables.map((v, vi) => (
              <li key={vi} className="text-[var(--color-ink-secondary)]">
                <strong className="font-mono text-[var(--color-ink)]">{v.symbol}</strong> — {v.meaning}
                {v.unit ? ` (${v.unit})` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (item.kind === 'table' && item.headers && item.rows) {
    return (
      <figure key={item.id} className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <figcaption className="text-xs font-semibold text-[var(--color-ink)]">{item.title}</figcaption>
          {citationLine}
        </div>
        <div className="overflow-x-auto rounded-md border border-[var(--color-border)]">
          <table className="w-full min-w-[440px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[var(--color-surface-muted)]">
                {item.headers.map((h, hi) => (
                  <th
                    key={hi}
                    className="border-b border-[var(--color-border)] px-3 py-2 font-semibold text-[var(--color-ink)]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {item.rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 1 ? 'bg-[var(--color-canvas)]/60' : 'bg-white'}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`border-b border-[var(--color-border)] px-3 py-2 align-top leading-relaxed text-[var(--color-ink-secondary)] ${
                        ci === 0 ? 'font-medium text-[var(--color-ink)]' : ''
                      }`}
                    >
                      <RichText text={cell} compact />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    );
  }

  if (item.kind === 'supplement') {
    return (
      <div
        key={item.id}
        className="rounded-md border border-[#E7D3A2] bg-[#FFFBEB]/80 p-3.5 space-y-1.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C5A16]">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" />
            <span>{item.title ?? 'Пояснение и аналогия'}</span>
          </span>
          {citationLine}
        </div>
        <p className="text-[13.5px] leading-relaxed text-[var(--color-ink)] whitespace-pre-line">
          <RichText text={item.text ?? ''} />
        </p>
      </div>
    );
  }

  return null;
}

export function ExamAnswerReader({
  question,
  progress,
  prevQuestion = null,
  nextQuestion = null,
  totalQuestionsCount,
  positionIndex,
  onBack,
  onOpenQuestion,
  onNavigateToTopic,
  onExpandVisualModal,
  onToggleBookmark,
  onToggleNeedsReview,
  onRate,
  onSaveSelfCheck,
  defaultDepth = 'full_notes',
  hideBackButton = false,
}: ExamAnswerReaderProps) {
  const [depth, setDepth] = useState<ReaderDepth>(defaultDepth);
  const [copyStatus, setCopyStatus] = useState<{ busy: boolean; msg: string | null; ok: boolean }>({
    busy: false,
    msg: null,
    ok: true,
  });
  const [docxStatus, setDocxStatus] = useState<{ busy: boolean; msg: string | null }>({
    busy: false,
    msg: null,
  });
  const [switchToast, setSwitchToast] = useState<string | null>(null);
  const switchToastTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; side: 'left' | 'right' } | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);

  // Self-check state
  const [selfText, setSelfText] = useState(progress?.note ?? '');
  const [evaluation, setEvaluation] = useState<SelfCheckEvaluation | null>(null);
  const [listening, setListening] = useState(false);

  // Reset per-question interactive state cleanly when switching prev/next
  useEffect(() => {
    setSelfText(progress?.note ?? '');
    setEvaluation(null);
    setListening(false);
    lastTapRef.current = null;
  }, [question.number, progress?.note]);

  useEffect(() => {
    return () => {
      if (switchToastTimerRef.current !== null) {
        window.clearTimeout(switchToastTimerRef.current);
      }
    };
  }, []);

  const exportDepth: 'full' | 'short' = depth === 'short' ? 'short' : 'full';
  const blocks = useMemo(
    () => buildCanonicalAnswerBlocks(question, exportDepth),
    [question, exportDepth]
  );
  const expandedNotes = useMemo(() => getExpandedNotesForQuestion(question), [question]);
  const keyNumbers = useMemo(() => {
    const a = question.answer;
    return extractKeyNumbers(
      [
        a.briefEssence,
        ...a.definitions.map((d) => d.definition),
        ...a.workingPrinciple,
        ...a.formulas.map((f) => `${f.explanation} ${f.example ?? ''}`),
        ...a.technicalFeatures,
        a.examShortPitch,
      ],
      8
    );
  }, [question]);

  const mastery = getExamMasteryStatus(progress);
  const primaryMeta = EXAM_SOURCE_TAG_META[question.answer.primaryTag];

  const triggerQuestionSwitch = (target: OfficialExamQuestion, directionLabel: string) => {
    onOpenQuestion(target.number);
    setSwitchToast(directionLabel);
    if (switchToastTimerRef.current !== null) {
      window.clearTimeout(switchToastTimerRef.current);
    }
    switchToastTimerRef.current = window.setTimeout(() => {
      setSwitchToast(null);
      switchToastTimerRef.current = null;
    }, 1400);
  };

  // Mobile-only double-tap edge switcher: left 30% = previous, right 30% = next
  const handleArticleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;
    if (!prevQuestion && !nextQuestion) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest(INTERACTIVE_TAP_SELECTOR)) return;

    const rect = articleRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;

    const xRatio = (e.clientX - rect.left) / rect.width;
    const side: 'left' | 'right' | null =
      xRatio <= 0.32 ? 'left' : xRatio >= 0.68 ? 'right' : null;
    if (!side) {
      lastTapRef.current = null;
      return;
    }

    const now = Date.now();
    const prevTap = lastTapRef.current;
    if (prevTap && prevTap.side === side && now - prevTap.time <= 380) {
      lastTapRef.current = null;
      if (side === 'left' && prevQuestion) {
        window.getSelection?.()?.removeAllRanges();
        triggerQuestionSwitch(prevQuestion, `← Вопрос №${prevQuestion.number}`);
      } else if (side === 'right' && nextQuestion) {
        window.getSelection?.()?.removeAllRanges();
        triggerQuestionSwitch(nextQuestion, `Вопрос №${nextQuestion.number} →`);
      }
      return;
    }

    lastTapRef.current = { time: now, side };
  };

  const handleCopy = async () => {
    setCopyStatus({ busy: true, msg: null, ok: true });
    const res = await copyExamQuestionsToClipboard([question], exportDepth);
    setCopyStatus({
      busy: false,
      msg: res.message,
      ok: res.status !== 'failed',
    });
    window.setTimeout(() => setCopyStatus((prev) => ({ ...prev, msg: null })), 6000);
  };

  const handleDownloadDocx = async () => {
    setDocxStatus({ busy: true, msg: null });
    try {
      const res = await exportExamQuestionsToDocx([question], exportDepth);
      setDocxStatus({
        busy: false,
        msg: `Сохранено: ${res.fileName}${
          res.imagesIncluded > 0 ? ` (встроено схем: ${res.imagesIncluded})` : ''
        }`,
      });
    } catch {
      setDocxStatus({ busy: false, msg: 'Не удалось сформировать DOCX-файл.' });
    }
    window.setTimeout(() => setDocxStatus((prev) => ({ ...prev, msg: null })), 5000);
  };

  const handleRunSelfCheck = () => {
    const res = evaluateSelfCheckResponse(selfText, question);
    setEvaluation(res);
    onSaveSelfCheck(question.number, res.scorePercent, selfText);
  };

  const handleVoiceToggle = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SpeechRec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setCopyStatus({
        busy: false,
        msg: 'Голосовой ввод не поддерживается в этом браузере — введите ответ с клавиатуры.',
        ok: false,
      });
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'ru-RU';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const lastIdx = event.results.length - 1;
      const chunk = event.results[lastIdx]?.[0]?.transcript ?? '';
      if (chunk) setSelfText((prev) => (prev ? `${prev} ${chunk}` : chunk));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const hasNav = Boolean(prevQuestion || nextQuestion);
  const totalNotesItems = expandedNotes.reduce((sum, s) => sum + s.items.length, 0);

  return (
    <article ref={articleRef} onClick={handleArticleClick} className="space-y-5 pb-4">
      {/* Top action & meta bar */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {!hideBackButton && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>К списку</span>
              </button>
            )}
            <span className="font-mono text-xs font-semibold text-[var(--color-ryoku)]">
              Вопрос №{question.number}
            </span>
            <span className="text-xs text-[var(--color-ink-muted)]">·</span>
            <span className="text-xs text-[var(--color-ink-secondary)]">
              {EXAM_TOPIC_GROUP_LABELS[question.topicGroup]}
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-[11px] font-medium ${primaryMeta.className}`}
            >
              {primaryMeta.label}
            </span>
            <span className="text-[11px] font-medium text-[var(--color-ink-muted)]">
              Статус: <strong className="text-[var(--color-ink)]">{EXAM_MASTERY_LABELS[mastery]}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {hasNav && (
              <div className="mr-1 inline-flex items-center gap-1">
                <button
                  type="button"
                  data-testid="exam-reader-prev"
                  disabled={!prevQuestion}
                  onClick={() => prevQuestion && onOpenQuestion(prevQuestion.number)}
                  title={prevQuestion ? `Предыдущий: №${prevQuestion.number}` : 'Это первый вопрос'}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="font-mono">{prevQuestion ? `№${prevQuestion.number}` : '—'}</span>
                </button>
                <button
                  type="button"
                  data-testid="exam-reader-next"
                  disabled={!nextQuestion}
                  onClick={() => nextQuestion && onOpenQuestion(nextQuestion.number)}
                  title={nextQuestion ? `Следующий: №${nextQuestion.number}` : 'Это последний вопрос'}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <span className="font-mono">{nextQuestion ? `№${nextQuestion.number}` : '—'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleBookmark(question.number)}
              aria-pressed={Boolean(progress?.bookmarked)}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
                progress?.bookmarked
                  ? 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{progress?.bookmarked ? 'В закладках' : 'В закладки'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleNeedsReview(question.number)}
              aria-pressed={Boolean(progress?.needsReview)}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
                progress?.needsReview
                  ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Повторить</span>
            </button>
          </div>
        </div>

        <h2 className="mt-3 font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
          {question.number}. {question.question}
        </h2>

        {hasNav && (
          <p className="mt-1.5 text-[11px] text-[var(--color-ink-muted)] md:hidden">
            На телефоне: двойной тап по левому или правому краю листает вопросы
          </p>
        )}

        {/* Duplicate / related cross-links */}
        {(question.duplicateQuestionNumbers.length > 0 || question.relatedQuestionNumbers.length > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-3 text-xs">
            {question.duplicateQuestionNumbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-medium text-[var(--color-review)]">
                  <Link2 className="h-3.5 w-3.5" />
                  Дубликат в PDF:
                </span>
                {question.duplicateQuestionNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onOpenQuestion(n)}
                    className="rounded border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-review)] hover:underline cursor-pointer"
                  >
                    №{n}
                  </button>
                ))}
              </div>
            )}
            {question.relatedQuestionNumbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[var(--color-ink-muted)]">Связанные:</span>
                {question.relatedQuestionNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onOpenQuestion(n)}
                    className="rounded border border-[var(--color-border)] bg-[var(--color-canvas)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
                  >
                    №{n}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick-scan key numbers strip */}
        {keyNumbers.length > 0 && (
          <div
            data-testid="exam-key-numbers"
            className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--color-border)] pt-3"
          >
            <span className="mr-1 text-[11px] font-semibold text-[var(--color-ink-muted)]">
              Ключевые цифры и ориентиры:
            </span>
            {keyNumbers.map((num, ni) => (
              <span
                key={ni}
                className="rounded border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-ryoku)]"
              >
                {num}
              </span>
            ))}
          </div>
        )}

        {/* Controls row: 3-way depth + copy + DOCX + theory link */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--color-border)] pt-3.5">
          <div
            role="tablist"
            aria-label="Подробность ответа"
            className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={depth === 'full_notes'}
              onClick={() => setDepth('full_notes')}
              className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                depth === 'full_notes'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Полный + конспект
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={depth === 'full'}
              onClick={() => setDepth('full')}
              className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                depth === 'full'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              13 разделов
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={depth === 'short'}
              onClick={() => setDepth('short')}
              className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                depth === 'short'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Краткий ответ
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={copyStatus.busy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-3 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] disabled:opacity-50 cursor-pointer"
            >
              {copyStatus.busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Скопировать</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={docxStatus.busy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-3 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] disabled:opacity-50 cursor-pointer"
            >
              {docxStatus.busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Скачать DOCX</span>
            </button>

            {question.relatedTopicIds[0] && (
              <button
                type="button"
                onClick={() =>
                  onNavigateToTopic(question.relatedTopicIds[0], question.relatedSubtopicIds[0])
                }
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
              >
                <span>К теме</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {(copyStatus.msg || docxStatus.msg) && (
          <div
            role="status"
            className={`mt-3 rounded-md border px-3 py-2 text-xs leading-relaxed ${
              copyStatus.msg && !copyStatus.ok
                ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                : 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 text-[var(--color-ink)]'
            }`}
          >
            {copyStatus.msg ?? docxStatus.msg}
          </div>
        )}
      </div>

      {/* Canonical ordered 13-part answer body (diagrams render IMMEDIATELY inline) */}
      <div className="space-y-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        {blocks.map((block, idx) => {
          if (block.kind === 'heading' && block.level === 2) {
            return null; // Already rendered as article h2 header
          }

          // Detect special section heading context for visual callout styling
          const prevHeading = (() => {
            for (let j = idx - 1; j >= 0; j--) {
              const b = blocks[j];
              if (b.kind === 'heading') return b.text;
            }
            return '';
          })();
          const isMistakesList = prevHeading.startsWith('10.');
          const isExamplesList = prevHeading.startsWith('8.');

          if (block.kind === 'heading') {
            const isMistakesHeading = block.text.startsWith('10.');
            const isExamplesHeading = block.text.startsWith('8.');
            const isConclusionHeading = block.text.startsWith('11.');
            const isPitchHeading = block.text.startsWith('12.');
            const headingCls = isMistakesHeading
              ? 'text-[var(--color-review)] border-[var(--color-review-line)]'
              : isExamplesHeading
              ? 'text-[#7C5A16] border-[#E7D3A2]'
              : isConclusionHeading
              ? 'text-[var(--color-ink)] border-[var(--color-border-strong)]'
              : isPitchHeading
              ? 'text-[var(--color-ryoku)] border-[var(--color-ryoku-line)]'
              : 'text-[var(--color-ryoku)] border-[var(--color-border)]';

            return (
              <h3
                key={idx}
                className={`mt-5 first:mt-0 flex items-center gap-1.5 border-b pb-1.5 text-sm font-semibold ${headingCls}`}
              >
                {isMistakesHeading && <AlertTriangle className="h-4 w-4 shrink-0" />}
                {isExamplesHeading && <Lightbulb className="h-4 w-4 shrink-0" />}
                {isConclusionHeading && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-ryoku)]" />}
                {isPitchHeading && <Sparkles className="h-4 w-4 shrink-0" />}
                <span>{block.text}</span>
              </h3>
            );
          }

          if (block.kind === 'paragraph') {
            return (
              <p key={idx} className="text-[14.5px] leading-relaxed text-[var(--color-ink)]">
                <RichText text={block.text} />
              </p>
            );
          }

          if (block.kind === 'list') {
            const Tag = block.ordered ? 'ol' : 'ul';
            const listInner = (
              <Tag
                className={`space-y-2 pl-5 text-sm leading-relaxed text-[var(--color-ink)] ${
                  block.ordered ? 'list-decimal' : 'list-disc'
                }`}
              >
                {block.items.map((item, i) => (
                  <li key={i}>
                    <RichText text={item} />
                  </li>
                ))}
              </Tag>
            );

            if (isMistakesList) {
              return (
                <div
                  key={idx}
                  className="rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)]/55 p-3.5 sm:p-4"
                >
                  {listInner}
                </div>
              );
            }
            if (isExamplesList) {
              return (
                <div
                  key={idx}
                  className="rounded-md border border-[#E7D3A2] bg-[#FFFBEB]/75 p-3.5 sm:p-4"
                >
                  {listInner}
                </div>
              );
            }

            return <div key={idx}>{listInner}</div>;
          }

          if (block.kind === 'definition_list') {
            return (
              <dl key={idx} className="grid gap-2.5 sm:grid-cols-2">
                {block.items.map((d, i) => (
                  <div
                    key={i}
                    className="rounded-md border-l-3 border-l-[var(--color-ryoku)] border border-[var(--color-border)] bg-[var(--color-canvas)]/75 p-3"
                  >
                    <dt className="text-xs font-semibold text-[var(--color-ink)]">{d.term}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                      <RichText text={d.definition} compact />
                    </dd>
                  </div>
                ))}
              </dl>
            );
          }

          if (block.kind === 'formula') {
            const f = block.item;
            return (
              <div
                key={idx}
                className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-canvas)] p-3.5"
              >
                <div className="text-xs font-semibold text-[var(--color-ink)]">{f.title}</div>
                <div
                  className="mt-2 overflow-x-auto py-1 text-center"
                  dangerouslySetInnerHTML={{ __html: renderLatexToHtml(f.latex, true) }}
                />
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                  <RichText text={f.explanation} compact />
                </p>
                {f.example && (
                  <p className="mt-1.5 rounded bg-[var(--color-ryoku-soft)]/70 px-2.5 py-1 text-xs text-[var(--color-ink)]">
                    <strong className="text-[var(--color-ryoku)]">Пример: </strong>
                    <RichText text={f.example} compact />
                  </p>
                )}
              </div>
            );
          }

          if (block.kind === 'table') {
            const t = block.item;
            return (
              <figure key={idx} className="space-y-1.5">
                <figcaption className="text-xs font-semibold text-[var(--color-ink)]">
                  {t.caption}
                </figcaption>
                <div className="overflow-x-auto rounded-md border border-[var(--color-border)]">
                  <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-[var(--color-surface-muted)]">
                        {t.headers.map((h, hi) => (
                          <th
                            key={hi}
                            className="border-b border-[var(--color-border)] px-3 py-2 font-semibold text-[var(--color-ink)]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, ri) => (
                        <tr
                          key={ri}
                          className={ri % 2 === 1 ? 'bg-[var(--color-canvas)]/60' : 'bg-white'}
                        >
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`border-b border-[var(--color-border)] px-3 py-2 align-top leading-relaxed text-[var(--color-ink-secondary)] ${
                                ci === 0 ? 'font-medium text-[var(--color-ink)]' : ''
                              }`}
                            >
                              <RichText text={cell} compact />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            );
          }

          if (block.kind === 'visual') {
            const spec = VISUAL_BY_ID.get(block.ref.visualSpecId);
            if (!spec) {
              return (
                <div
                  key={idx}
                  className="rounded-md border border-dashed border-[var(--color-border-strong)] p-3 text-xs text-[var(--color-ink-muted)]"
                >
                  {block.ref.caption} ({block.ref.sourceRef})
                </div>
              );
            }
            return (
              <InlineVisualPanel
                key={`${question.number}-${spec.id}-${idx}`}
                spec={spec}
                defaultMode={spec.nodes.length > 0 ? 'interactive' : spec.formulaLabId ? 'formula' : 'original'}
                onExpandModal={onExpandVisualModal}
                captionOverride={`${block.ref.caption} (${block.ref.sourceRef})`}
                compact
              />
            );
          }

          if (block.kind === 'callout') {
            const isPitch = block.tone === 'pitch';
            const isVerify = block.tone === 'verify';
            const isConclusion = prevHeading.startsWith('11.') || block.title.toLowerCase().includes('итог');
            const cls = isPitch
              ? 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 text-[var(--color-ink)]'
              : isVerify
              ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)]/75 text-[var(--color-ink)]'
              : isConclusion
              ? 'border-l-4 border-l-[var(--color-ryoku)] border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
              : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]';
            const titleCls = isPitch
              ? 'text-[var(--color-ryoku)]'
              : isVerify
              ? 'text-[var(--color-review)]'
              : 'text-[var(--color-ink)]';
            return (
              <div key={idx} className={`rounded-md border p-3.5 sm:p-4 ${cls}`}>
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${titleCls}`}>
                  {isVerify && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
                  {isPitch && <Sparkles className="h-3.5 w-3.5 shrink-0" />}
                  {isConclusion && !isVerify && !isPitch && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-ryoku)]" />
                  )}
                  <span>{block.title}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed">
                  <RichText text={block.text} />
                </p>
              </div>
            );
          }

          if (block.kind === 'qa_list') {
            return (
              <ul key={idx} className="space-y-2.5">
                {block.items.map((qa, qi) => (
                  <li
                    key={qi}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/65 p-3 text-xs leading-relaxed"
                  >
                    <div className="font-semibold text-[var(--color-ink)]">❓ {qa.question}</div>
                    <div className="mt-1 text-[var(--color-ink-secondary)]">
                      <strong className="text-[var(--color-ryoku)]">Краткий ориентир:</strong>{' '}
                      <RichText text={qa.hint} compact />
                    </div>
                  </li>
                ))}
              </ul>
            );
          }

          return null;
        })}

        {/* Source provenance footer */}
        <div className="mt-6 border-t border-[var(--color-border)] pt-4 space-y-2">
          <div className="text-xs font-semibold text-[var(--color-ink-muted)]">Источники ответа</div>
          <div className="flex flex-wrap gap-2">
            {question.answer.sourceRefs.map((sr, i) => {
              const meta = EXAM_SOURCE_TAG_META[sr.tag];
              return (
                <div
                  key={i}
                  className={`rounded-md border px-2.5 py-1.5 text-[11.5px] ${meta.className}`}
                >
                  <strong>{meta.shortLabel}:</strong> {sr.label}
                  {sr.pages ? ` · ${sr.pages}` : ''}
                </div>
              );
            })}
          </div>
          {question.answer.gaps.length > 0 && (
            <ul className="mt-1.5 space-y-1 text-xs text-[var(--color-review)]">
              {question.answer.gaps.map((g, gi) => (
                <li key={gi} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Expanded full textbook / lecture notes bridge */}
      {depth === 'full_notes' && expandedNotes.length > 0 && (
        <section
          data-testid="exam-notes-bridge"
          className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--color-border)] pb-3">
            <div className="space-y-1">
              <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--color-ink)]">
                <BookOpen className="h-4 w-4 text-[var(--color-ryoku)]" />
                <span>Развёрнутый разбор по конспекту (как в учебнике)</span>
              </h3>
              <p className="text-xs text-[var(--color-ink-secondary)]">
                Полный текст связанных разделов, пояснения, формулы, таблицы и аналогии · блоков:{' '}
                <strong className="font-mono text-[var(--color-ryoku)]">{totalNotesItems}</strong>
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {expandedNotes.map((sec) => (
              <div
                key={sec.subtopicId}
                className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/45 p-3.5 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-serif text-base font-semibold text-[var(--color-ink)]">
                    <span className="mr-1.5 font-mono text-xs font-semibold text-[var(--color-ryoku)]">
                      {sec.subtopicNumber}
                    </span>
                    {sec.subtopicTitle}
                  </h4>
                  {question.relatedTopicIds[0] && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTopic(question.relatedTopicIds[0], sec.subtopicId)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11px] font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
                    >
                      <span>Открыть в конспекте</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {sec.summary && (
                  <p className="rounded border-l-3 border-l-[var(--color-ryoku-line)] bg-[var(--color-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    <RichText text={sec.summary} compact />
                  </p>
                )}

                {sec.keyFlow && sec.keyFlow.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--color-ink)]">
                    <span className="font-semibold text-[var(--color-ink-muted)] mr-0.5">
                      Цепочка:
                    </span>
                    {sec.keyFlow.map((step, si) => (
                      <span key={si} className="inline-flex items-center gap-1.5">
                        <span className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-medium">
                          {step}
                        </span>
                        {si < sec.keyFlow!.length - 1 && (
                          <span aria-hidden="true" className="text-[var(--color-ryoku)]">
                            →
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                <div className="space-y-3">{sec.items.map((item) => renderNotesItem(item))}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Self-check + Honest SM-2 rating */}
      <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-ink)]">
              <Sparkles className="h-4 w-4 text-[var(--color-ryoku)]" />
              <span>Самопроверка ответа своими словами</span>
            </h3>
            <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
              Просмотр вопроса не засчитывается как «выучено». Проверьте себя или отметьте честную оценку ниже.
            </p>
          </div>
          <button
            type="button"
            onClick={handleVoiceToggle}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
              listening
                ? 'border-red-400 bg-red-50 text-red-700'
                : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{listening ? 'Запись…' : 'Голос'}</span>
          </button>
        </div>

        <textarea
          value={selfText}
          onChange={(e) => setSelfText(e.target.value)}
          rows={3}
          placeholder="Кратко перескажите главную суть, принцип работы, формулы и особенности своими словами..."
          className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ryoku)] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleRunSelfCheck}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-3.5 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Проверить по ключевым понятиям</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--color-ink-muted)] mr-1">Моя оценка:</span>
            {(
              [
                { id: 'again', label: 'Не вспомнил', cls: 'hover:border-red-400 hover:text-red-700' },
                { id: 'hard', label: 'С трудом', cls: 'hover:border-amber-400 hover:text-amber-800' },
                { id: 'good', label: 'Хорошо', cls: 'hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)]' },
                { id: 'easy', label: 'Уверенно', cls: 'hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)] hover:text-[var(--color-ryoku)]' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => onRate(question.number, btn.id)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  progress?.lastRating === btn.id
                    ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                    : `border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] ${btn.cls}`
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {evaluation && (
          <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-[var(--color-ink)]">
                Покрытие ключевых понятий: {evaluation.scorePercent}%
              </strong>
              <span className="text-[var(--color-ryoku)]">{evaluation.feedback}</span>
            </div>
            {evaluation.matchedKeywords.length > 0 && (
              <div className="text-[var(--color-ryoku)]">
                ✓ Упомянуто: {evaluation.matchedKeywords.join(', ')}
              </div>
            )}
            {evaluation.missedKeywords.length > 0 && (
              <div className="text-[var(--color-review)]">
                ○ Стоит добавить: {evaluation.missedKeywords.join(', ')}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom Prev / Next Question Cards (Desktop + Mobile) */}
      {hasNav && (
        <nav
          aria-label="Переход к соседним вопросам"
          className="grid gap-3 sm:grid-cols-2"
        >
          {prevQuestion ? (
            <button
              type="button"
              onClick={() => onOpenQuestion(prevQuestion.number)}
              className="group flex items-start gap-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-left hover:border-[var(--color-ryoku)] cursor-pointer transition-colors"
            >
              <ChevronLeft className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)] group-hover:text-[var(--color-ryoku)]" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                  Предыдущий · <span className="font-mono text-[var(--color-ryoku)]">№{prevQuestion.number}</span>
                </div>
                <div className="mt-0.5 line-clamp-2 text-xs font-medium text-[var(--color-ink)]">
                  {prevQuestion.question}
                </div>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextQuestion ? (
            <button
              type="button"
              onClick={() => onOpenQuestion(nextQuestion.number)}
              className="group flex items-start justify-end gap-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-right hover:border-[var(--color-ryoku)] cursor-pointer transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                  Следующий · <span className="font-mono text-[var(--color-ryoku)]">№{nextQuestion.number}</span>
                </div>
                <div className="mt-0.5 line-clamp-2 text-xs font-medium text-[var(--color-ink)]">
                  {nextQuestion.question}
                </div>
              </div>
              <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)] group-hover:text-[var(--color-ryoku)]" />
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}
        </nav>
      )}

      {/* Sticky mobile prev/next bar */}
      {hasNav && (
        <div
          data-testid="exam-mobile-bar"
          className="md:hidden sticky bottom-2 z-30 flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 px-2.5 py-2 shadow-md backdrop-blur-sm"
        >
          <button
            type="button"
            disabled={!prevQuestion}
            onClick={() => prevQuestion && onOpenQuestion(prevQuestion.number)}
            className="inline-flex min-h-[38px] min-w-[78px] items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 text-xs font-medium text-[var(--color-ink)] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="font-mono">{prevQuestion ? `№${prevQuestion.number}` : '—'}</span>
          </button>

          <div className="text-center font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
            {positionIndex ?? question.number} / {totalQuestionsCount ?? 61}
          </div>

          <button
            type="button"
            disabled={!nextQuestion}
            onClick={() => nextQuestion && onOpenQuestion(nextQuestion.number)}
            className="inline-flex min-h-[38px] min-w-[78px] items-center justify-center gap-1 rounded-md bg-[var(--color-ryoku)] px-2.5 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"
          >
            <span className="font-mono">{nextQuestion ? `№${nextQuestion.number}` : '—'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Transient double-tap switch confirmation pill (mobile only) */}
      {switchToast && (
        <div
          role="status"
          data-testid="exam-switch-toast"
          className="md:hidden fixed left-1/2 bottom-20 z-40 -translate-x-1/2 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ink)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg"
        >
          {switchToast}
        </div>
      )}
    </article>
  );
}
