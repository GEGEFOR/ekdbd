import { AlertCircle, CheckCircle2, Clock, Download, FileJson, FileText } from 'lucide-react';
import { ContinuityCheckReport, SourceDocument } from '../types';

interface SourcesQueueViewProps {
  sources: SourceDocument[];
  report: ContinuityCheckReport;
  reviewCount: number;
  isStructureFinalized: boolean;
  onJumpToReview: () => void;
  onExportJson: () => void;
  onExportSearchIndex: () => void;
}

function getSourceStatusText(status: SourceDocument['status']): {
  label: string;
  colorClass: string;
  icon: 'received' | 'waiting' | 'verified';
} {
  switch (status) {
    case 'received_waiting_part':
      return {
        label: 'Получена · ожидает часть 2',
        colorClass: 'text-[var(--color-review)]',
        icon: 'waiting',
      };
    case 'merged_pending_review':
      return {
        label: 'Объединено · на проверке',
        colorClass: 'text-[var(--color-handwritten)]',
        icon: 'waiting',
      };
    case 'processed':
      return {
        label: 'Обработано и перенесено',
        colorClass: 'text-[var(--color-ryoku)]',
        icon: 'verified',
      };
    case 'pending_upload':
    default:
      return {
        label: 'Ожидает загрузки',
        colorClass: 'text-[var(--color-ink-muted)]',
        icon: 'waiting',
      };
  }
}

export function SourcesQueueView({
  sources,
  report,
  reviewCount,
  isStructureFinalized,
  onJumpToReview,
  onExportJson,
  onExportSearchIndex,
}: SourcesQueueViewProps) {
  return (
    <div className="animate-ryoku-enter mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl text-balance">
            Источники и отчёт контроля качества
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {isStructureFinalized
              ? 'Обе части основного PDF объединены в единый конспект с проверкой стыка, пропусков и опечаток.'
              : 'Обе части основного PDF объединяются в один общий конспект после загрузки второй части.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Экспорт JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportSearchIndex}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>Индекс поиска</span>
          </button>
        </div>
      </header>

      {isStructureFinalized ? (
        <section className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/70 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-ryoku)]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ryoku)]">
                Обе части основного PDF успешно объединены
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Стык на страницах книги 63–65 сверен и очищен от дубликатов. Глава 3 (SDH)
                непрерывно переходит из части 1 в часть 2. Обнаруженные опечатки источника и
                отсутствующая стр. 3 («Предисловие») явно отмечены ниже.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-lg border border-[var(--color-review-line)] bg-[var(--color-review-soft)] p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-review)]" />
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-review)]">
                Ожидание части 2 основного PDF
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                После загрузки второй части оба файла будут логически объединены с проверкой
                непрерывности нумерации, пропусков и дубликатов.
              </p>
            </div>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-base font-semibold text-[var(--color-ink)]">Очередь и приоритеты источников</h2>
        <div className="mt-3 divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
          {sources.map((src) => {
            const st = getSourceStatusText(src.status);
            return (
              <div key={src.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 gap-3.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--color-surface-muted)] text-[var(--color-ink-secondary)]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)]">
                      <span className="font-medium text-[var(--color-ink)]">Приоритет №{src.priority}</span>
                      <span aria-hidden="true">·</span>
                      <span className={st.colorClass}>{st.label}</span>
                      {src.pageCount && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{src.pageCount} стр. PDF</span>
                        </>
                      )}
                      {src.bookPageRange && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>книга: {src.bookPageRange}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-[var(--color-ink)]">{src.title}</h3>
                    <p className="mt-0.5 truncate font-mono text-xs text-[var(--color-ink-muted)]">
                      {src.fileName}
                    </p>
                    {src.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                        {src.notes}
                      </p>
                    )}
                  </div>
                </div>

                {src.status === 'processed' && (
                  <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[var(--color-ryoku)]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Перенесено</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Сводный отчёт объединения и проверки
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Данные по стыковке двух PDF, перенесённым схемам, таблицам и сомнительным местам
            </p>
          </div>
          {reviewCount > 0 && (
            <button
              type="button"
              onClick={onJumpToReview}
              className="rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3 py-1.5 text-xs font-medium text-[var(--color-review)] hover:opacity-90 cursor-pointer"
            >
              Перейти к фрагментам на проверке ({reviewCount})
            </button>
          )}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="border-t border-[var(--color-border)] pt-3">
            <dt className="text-xs text-[var(--color-ink-muted)]">Частей объединено</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-ink)]">
              {report.partsCombined} / 2
            </dd>
          </div>
          <div className="border-t border-[var(--color-border)] pt-3">
            <dt className="text-xs text-[var(--color-ink-muted)]">Обработано стр. книги</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-ink)]">
              {report.totalPagesProcessed}
            </dd>
          </div>
          <div className="border-t border-[var(--color-border)] pt-3">
            <dt className="text-xs text-[var(--color-ink-muted)]">Разделов и глав</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-ink)]">
              {report.discoveredTopicsCount}
            </dd>
          </div>
          <div className="border-t border-[var(--color-border)] pt-3">
            <dt className="text-xs text-[var(--color-ink-muted)]">Схем и таблиц</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--color-ink)]">
              {report.transferredDiagramsCount + report.transferredTablesCount}
            </dd>
          </div>
        </dl>

        {report.missingOrDuplicateNotes.length > 0 && (
          <div className="mt-5 space-y-2 border-t border-[var(--color-border)] pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
              <AlertCircle className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
              <span>Проверка непрерывности, дубликатов и пропусков</span>
            </h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {report.missingOrDuplicateNotes.map((note, idx) => (
                <li key={idx}>• {note}</li>
              ))}
            </ul>
          </div>
        )}

        {report.lowConfidenceFragments.length > 0 && (
          <div className="mt-5 space-y-2 border-t border-[var(--color-border)] pt-4">
            <h3 className="text-xs font-semibold text-[var(--color-review)]">
              Зафиксированные опечатки и расхождения исходника ({report.lowConfidenceFragments.length})
            </h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {report.lowConfidenceFragments.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
