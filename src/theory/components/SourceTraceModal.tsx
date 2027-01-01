import { useEffect, useState } from 'react';
import { AlertTriangle, Check, History, X } from 'lucide-react';
import { ContentBlock, SourceLabel, VerificationStatus } from '../types';
import { SOURCE_LABEL_META, VERIFICATION_LABELS } from '../relations';

interface SourceTraceModalProps {
  block: ContentBlock | null;
  onClose: () => void;
  onSaveEdit: (
    blockId: string,
    payload: {
      editedText: string;
      status: VerificationStatus;
      sourceLabel: SourceLabel;
      summary: string;
    }
  ) => void;
}

function getEditableText(block: ContentBlock): string {
  if (block.trace.editedText) return block.trace.editedText;
  switch (block.type) {
    case 'paragraph':
    case 'heading':
    case 'note':
      return block.text;
    case 'definition':
      return block.definition;
    case 'formula':
      return block.description ?? block.latex;
    case 'list':
      return block.items.join('\n');
    case 'process':
      return block.description ?? block.title;
    case 'diagram':
    case 'image':
    case 'table':
    case 'comparative_table':
      return block.caption;
    default:
      return '';
  }
}

export function SourceTraceModal({ block, onClose, onSaveEdit }: SourceTraceModalProps) {
  const [editedText, setEditedText] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('verified');
  const [sourceLabel, setSourceLabel] = useState<SourceLabel>('main_pdf');
  const [summary, setSummary] = useState('');

  useEffect(() => {
    if (!block) return;
    setEditedText(getEditableText(block));
    setStatus(block.trace.status);
    setSourceLabel(block.trace.sourceLabel);
    setSummary('');
  }, [block]);

  useEffect(() => {
    if (!block) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [block, onClose]);

  if (!block) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEdit(block.id, {
      editedText: editedText.trim(),
      status,
      sourceLabel,
      summary: summary.trim() || 'Ручная проверка и обновление фрагмента',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C1A]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Источник и ручное редактирование фрагмента"
      onClick={onClose}
    >
      <div
        className="animate-ryoku-enter flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--color-ink)]">
              Источник и контроль распознавания
            </h3>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              {block.trace.fileName}
              {block.trace.partNumber ? ` · часть ${block.trace.partNumber}` : ''}
              {block.trace.pageNumber ? ` · стр. ${block.trace.pageNumber}` : ''}
              {block.trace.bookPageNumber ? ` (пособие: ${block.trace.bookPageNumber})` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно источника"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {block.trace.confidenceNote && (
            <div className="flex items-start gap-2.5 rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-review)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{block.trace.confidenceNote}</span>
            </div>
          )}

          {(block.trace.originalText || block.trace.ocrText) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {block.trace.originalText && (
                <div className="rounded-md bg-[var(--color-canvas)] p-3.5">
                  <div className="text-xs font-medium text-[var(--color-ink-muted)]">Исходный текст</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {block.trace.originalText}
                  </p>
                </div>
              )}
              {block.trace.ocrText && (
                <div className="rounded-md bg-[var(--color-canvas)] p-3.5">
                  <div className="text-xs font-medium text-[var(--color-ink-muted)]">Распознано (OCR)</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {block.trace.ocrText}
                  </p>
                </div>
              )}
            </div>
          )}

          {block.diffs && block.diffs.length > 0 && (
            <div className="space-y-2.5 rounded-md border border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)]/50 p-4">
              <h4 className="text-xs font-semibold text-[var(--color-handwritten)]">
                Сопоставление версий источников
              </h4>
              {block.diffs.map((diff) => (
                <div key={diff.id} className="space-y-1.5 text-xs">
                  <div className="font-medium text-[var(--color-ink)]">
                    {diff.field} ·{' '}
                    {diff.changeType === 'addition'
                      ? 'Дополнение'
                      : diff.changeType === 'clarification'
                      ? 'Уточнение'
                      : 'Противоречие'}
                  </div>
                  <p className="text-[var(--color-ink-secondary)]">
                    <span className="font-medium">Основной PDF:</span> {diff.mainPdfVersion}
                  </p>
                  <p className="text-[var(--color-ink-secondary)]">
                    <span className="font-medium">Рукописный конспект:</span> {diff.handwrittenVersion}
                  </p>
                  {diff.teacherNote && (
                    <p className="text-[var(--color-ink-muted)]">{diff.teacherNote}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div>
            <label htmlFor="ocr-edited-text" className="block text-xs font-semibold text-[var(--color-ink)]">
              Текущая отредактированная версия
            </label>
            <textarea
              id="ocr-edited-text"
              rows={4}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ocr-source-label" className="block text-xs font-semibold text-[var(--color-ink)]">
                Метка источника
              </label>
              <select
                id="ocr-source-label"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value as SourceLabel)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
              >
                {(Object.keys(SOURCE_LABEL_META) as SourceLabel[]).map((key) => (
                  <option key={key} value={key}>
                    {SOURCE_LABEL_META[key].text}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ocr-status" className="block text-xs font-semibold text-[var(--color-ink)]">
                Статус проверки
              </label>
              <select
                id="ocr-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as VerificationStatus)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-ryoku)] focus:outline-none"
              >
                {(Object.keys(VERIFICATION_LABELS) as VerificationStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {VERIFICATION_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ocr-change-note" className="block text-xs font-semibold text-[var(--color-ink)]">
              Комментарий к изменению
            </label>
            <input
              id="ocr-change-note"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Например: сверен индекс по оригинальному скриншоту"
              className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ryoku)] focus:outline-none"
            />
          </div>

          {block.trace.revisions.length > 0 && (
            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
                <History className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                <span>История изменений ({block.trace.revisions.length})</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {block.trace.revisions.map((rev) => (
                  <li key={rev.id} className="rounded-md bg-[var(--color-canvas)] px-3.5 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--color-ink-muted)]">
                      <span className="font-medium text-[var(--color-ink)]">{rev.summary}</span>
                      <span className="tabular-nums">{rev.timestamp}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--color-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[var(--color-border)] px-4 py-2 text-xs font-medium text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Сохранить правку</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
