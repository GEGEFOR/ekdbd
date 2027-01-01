import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { EXAM_QUESTIONS_BY_NUMBER } from '../../exam/questionsRegistry';
import { generateTrainingTicket } from '../../exam/selfCheck';
import { ExamQuestionProgress, OfficialExamQuestion, TrainingTicket } from '../../exam/types';
import { copyExamQuestionsToClipboard } from '../../export/copyHtml';
import { exportExamQuestionsToDocx } from '../../export/exportDocx';
import { ExamAnswerReader } from './ExamAnswerReader';

interface TrainingTicketViewProps {
  progressByNumber: Record<number, ExamQuestionProgress>;
  onSaveTicket: (ticket: TrainingTicket) => void;
  onOpenQuestion: (number: number) => void;
  onNavigateToTopic: (topicId: string, subtopicId?: string) => void;
  onExpandVisualModal?: (blockId: string) => void;
  onToggleBookmark: (num: number) => void;
  onToggleNeedsReview: (num: number) => void;
  onRate: (num: number, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onSaveSelfCheck: (num: number, score: number, note?: string) => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TrainingTicketView({
  progressByNumber,
  onSaveTicket,
  onOpenQuestion,
  onNavigateToTopic,
  onExpandVisualModal,
  onToggleBookmark,
  onToggleNeedsReview,
  onRate,
  onSaveSelfCheck,
}: TrainingTicketViewProps) {
  const [size, setSize] = useState<2 | 3>(3);
  const [ticket, setTicket] = useState<TrainingTicket>(() => {
    const initial = generateTrainingTicket(3, 2026);
    return initial;
  });
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(ticket.prepMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, secondsLeft]);

  const ticketQuestions = useMemo<OfficialExamQuestion[]>(
    () =>
      ticket.questionNumbers
        .map((n) => EXAM_QUESTIONS_BY_NUMBER.get(n))
        .filter((q): q is OfficialExamQuestion => Boolean(q)),
    [ticket]
  );

  const handleGenerate = (nextSize: 2 | 3 = size) => {
    const next = generateTrainingTicket(nextSize, Date.now());
    setSize(nextSize);
    setTicket(next);
    setRevealed({});
    setSecondsLeft(next.prepMinutes * 60);
    setTimerRunning(false);
    onSaveTicket(next);
  };

  const handleCopyTicket = async () => {
    const res = await copyExamQuestionsToClipboard(ticketQuestions, 'full', ticket.label);
    setStatusMsg(res.message);
    window.setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleDocxTicket = async () => {
    try {
      const res = await exportExamQuestionsToDocx(ticketQuestions, 'full', {
        title: `${ticket.label} (неофициальный тренировочный)`,
        fileName: `ryoku-training-ticket-${ticket.questionNumbers.join('-')}.docx`,
      });
      setStatusMsg(`Скачан ${res.fileName} (схем: ${res.imagesIncluded})`);
    } catch {
      setStatusMsg('Не удалось создать DOCX для тренировочного билета.');
    }
    window.setTimeout(() => setStatusMsg(null), 5000);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-review)]">
              Тренировочный билет (НЕ официальный)
            </div>
            <h2 className="mt-2 font-serif text-xl font-semibold text-[var(--color-ink)]">
              {ticket.label}: вопросы {ticket.questionNumbers.map((n) => `№${n}`).join(', ')}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
              В официальном PDF представлен только список из 61 вопроса без билетов. Этот набор собран случайным образом для репетиции экзамена. Ответы скрыты до нажатия «Показать ответ».
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md bg-[var(--color-surface-muted)] p-0.5 text-xs">
              {([2, 3] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => handleGenerate(cnt)}
                  className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                    size === cnt
                      ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  {cnt} вопр.
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleGenerate(size)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-3 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Новый билет</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--color-ink)]">
              <Clock className="h-4 w-4 text-[var(--color-ryoku)]" />
              {formatClock(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
            >
              {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{timerRunning ? 'Пауза' : 'Старт таймера'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(ticket.prepMinutes * 60);
              }}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Сброс</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyTicket}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-3 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Скопировать билет</span>
            </button>
            <button
              type="button"
              onClick={handleDocxTicket}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Скачать DOCX</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div
            role="status"
            className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 px-3 py-2 text-xs text-[var(--color-ink)]"
          >
            {statusMsg}
          </div>
        )}
      </div>

      {/* Ticket questions — hidden answers by default */}
      {ticketQuestions.map((q) => {
        const isShown = Boolean(revealed[q.number]);
        return (
          <div
            key={q.number}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-semibold text-[var(--color-ryoku)]">
                  Официальный вопрос №{q.number}
                </div>
                <h3 className="mt-1 text-base sm:text-lg font-semibold text-[var(--color-ink)]">
                  {q.question}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRevealed((prev) => ({ ...prev, [q.number]: !isShown }))}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium cursor-pointer ${
                  isShown
                    ? 'border-[var(--color-border)] text-[var(--color-ink-secondary)]'
                    : 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                }`}
              >
                {isShown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{isShown ? 'Скрыть ответ' : 'Показать ответ'}</span>
              </button>
            </div>

            {isShown && (
              <ExamAnswerReader
                question={q}
                progress={progressByNumber[q.number]}
                hideBackButton
                defaultDepth="short"
                onOpenQuestion={onOpenQuestion}
                onNavigateToTopic={onNavigateToTopic}
                onExpandVisualModal={onExpandVisualModal}
                onToggleBookmark={onToggleBookmark}
                onToggleNeedsReview={onToggleNeedsReview}
                onRate={onRate}
                onSaveSelfCheck={onSaveSelfCheck}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
