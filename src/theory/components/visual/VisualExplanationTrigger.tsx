import { Eye, PlayCircle, SlidersHorizontal } from 'lucide-react';
import { VisualExplanationSpec } from '../../visual/types';

interface VisualExplanationTriggerProps {
  spec: VisualExplanationSpec;
  onOpen: (blockId: string) => void;
  compact?: boolean;
}

export function VisualExplanationTrigger({
  spec,
  onOpen,
  compact = false,
}: VisualExplanationTriggerProps) {
  const hasDiagram = spec.nodes.length > 0;
  const hasFormulaLab = Boolean(spec.formulaLabId);

  const subtitleParts: string[] = [];
  if (hasDiagram) subtitleParts.push('разбор схемы и анимация');
  if (hasFormulaLab) subtitleParts.push('интерактивный график');
  if (spec.originalImageUrl) subtitleParts.push('оригинал PDF с лупой');

  return (
    <div
      className={`mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/55 px-3.5 py-2.5 ${
        compact ? 'text-xs' : 'text-sm'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-surface)] text-[var(--color-ryoku)] border border-[var(--color-ryoku-line)]">
          {hasFormulaLab && !hasDiagram ? (
            <SlidersHorizontal className="h-3.5 w-3.5" />
          ) : (
            <PlayCircle className="h-3.5 w-3.5" />
          )}
        </span>
        <div className="min-w-0">
          <div className="truncate font-semibold text-xs text-[var(--color-ink)]">
            Наглядные пояснения
            <span className="font-normal text-[var(--color-ink-muted)]"> · {spec.figureLabel}</span>
          </div>
          {!compact && (
            <p className="truncate text-[11.5px] text-[var(--color-ink-secondary)]">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(spec.blockId)}
        className="inline-flex min-h-[36px] sm:min-h-[32px] shrink-0 items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[var(--color-ryoku-hover)] whitespace-nowrap cursor-pointer"
      >
        <Eye className="h-3.5 w-3.5" />
        <span>Открыть</span>
      </button>
    </div>
  );
}
