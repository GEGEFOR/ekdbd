import { useMemo, useState } from 'react';
import katex from 'katex';
import { Check, Copy } from 'lucide-react';
import { FormulaBlock } from '../types';

interface MathFormulaProps {
  block: FormulaBlock;
  onInspectSource: () => void;
}

export function renderLatexToHtml(latex: string, displayMode = true): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return latex;
  }
}

export function MathFormula({ block, onInspectSource }: MathFormulaProps) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => renderLatexToHtml(block.latex, true), [block.latex]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.latex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <figure className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {block.title && (
            <h4 className="text-sm font-semibold text-[var(--color-ink)]">{block.title}</h4>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)]">
            <span>Формула</span>
            <span aria-hidden="true">·</span>
            <span>{block.trace.fileName}</span>
            {block.trace.pageNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">стр. {block.trace.pageNumber}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Скопировать LaTeX формулы"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-ryoku)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Скопировано' : 'LaTeX'}</span>
          </button>
          <button
            type="button"
            onClick={onInspectSource}
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Источник
          </button>
        </div>
      </div>

      <div
        className="mt-5 overflow-x-auto rounded-md bg-[var(--color-canvas)] px-4 py-5 text-center"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {block.description && (
        <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          {block.description}
        </p>
      )}

      {block.variables.length > 0 && (
        <div className="mt-4 border-t border-[var(--color-border)] pt-4">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Обозначения переменных</p>
          <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {block.variables.map((variable, idx) => (
              <div key={`${variable.symbol}-${idx}`} className="flex items-baseline gap-2.5 text-sm">
                <dt
                  className="shrink-0 font-mono text-[var(--color-ink)]"
                  dangerouslySetInnerHTML={{ __html: renderLatexToHtml(variable.symbol, false) }}
                />
                <dd className="text-[var(--color-ink-secondary)]">
                  <span>— {variable.meaning}</span>
                  {variable.unit && (
                    <span className="ml-1 font-mono text-xs text-[var(--color-ink-muted)]">({variable.unit})</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {block.conditions && (
        <p className="mt-4 rounded-md bg-[var(--color-surface-muted)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
          {block.conditions}
        </p>
      )}
    </figure>
  );
}
