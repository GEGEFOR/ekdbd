import { Fragment } from 'react';
import { AlertTriangle, BookOpen, GitCompare, Info } from 'lucide-react';
import { ContentBlock, DiagramVersion, TermReference } from '../types';
import { SOURCE_LABEL_META, VERIFICATION_LABELS } from '../relations';
import { MathFormula } from './MathFormula';
import { DiagramCard } from './DiagramCard';
import { getVisualForBlock } from '../visual';
import { VisualExplanationTrigger } from './visual/VisualExplanationTrigger';
import { InlineVisualPanel } from './visual/InlineVisualPanel';

interface BlockRendererProps {
  block: ContentBlock;
  isHighlighted?: boolean;
  serifReading?: boolean;
  onTermClick: (ref: TermReference) => void;
  onInspectSource: (block: ContentBlock) => void;
  onDiagramVersionChange: (blockId: string, versionId: string) => void;
  onOpenDiagramLightbox: (title: string, figureNumber: string, version: DiagramVersion) => void;
  onOpenVisualExplanation?: (blockId: string) => void;
}

function renderParagraphWithTermLinks(
  text: string,
  termLinks: TermReference[] | undefined,
  onTermClick: (ref: TermReference) => void
) {
  if (!termLinks || termLinks.length === 0) return text;

  const segments: Array<string | { ref: TermReference; matched: string }> = [text];

  for (const ref of termLinks) {
    for (let i = segments.length - 1; i >= 0; i--) {
      const seg = segments[i];
      if (typeof seg !== 'string') continue;
      const lower = seg.toLowerCase();
      const idx = lower.indexOf(ref.term.toLowerCase());
      if (idx === -1) continue;
      const before = seg.slice(0, idx);
      const matched = seg.slice(idx, idx + ref.term.length);
      const after = seg.slice(idx + ref.term.length);
      const replacement: Array<string | { ref: TermReference; matched: string }> = [];
      if (before) replacement.push(before);
      replacement.push({ ref, matched });
      if (after) replacement.push(after);
      segments.splice(i, 1, ...replacement);
      break;
    }
  }

  return segments.map((seg, idx) => {
    if (typeof seg === 'string') return <Fragment key={idx}>{seg}</Fragment>;
    return (
      <button
        key={`${seg.ref.targetBlockId}-${idx}`}
        type="button"
        onClick={() => onTermClick(seg.ref)}
        className="inline border-b border-[var(--color-ryoku)]/60 text-[var(--color-ryoku)] transition-colors hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)] cursor-pointer"
        title={`Перейти к «${seg.ref.term}»`}
      >
        {seg.matched}
      </button>
    );
  });
}

function TraceMetaBar({ block, onInspectSource }: { block: ContentBlock; onInspectSource: () => void }) {
  const sourceMeta = SOURCE_LABEL_META[block.trace.sourceLabel];
  const isFlagged = block.trace.status === 'needs_review' || block.trace.status === 'conflict';

  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className={sourceMeta.toneClass}>{sourceMeta.text}</span>
        {block.trace.partNumber && (
          <>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">часть {block.trace.partNumber}</span>
          </>
        )}
        {block.trace.pageNumber && (
          <>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">стр. {block.trace.pageNumber}</span>
          </>
        )}
        {isFlagged && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--color-review)]">
              <AlertTriangle className="h-3 w-3" />
              {VERIFICATION_LABELS[block.trace.status]}
            </span>
          </>
        )}
        {block.diffs && block.diffs.length > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[var(--color-handwritten)]">
              <GitCompare className="h-3 w-3" />
              Есть сравнение версий ({block.diffs.length})
            </span>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onInspectSource}
        className="font-medium text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-ryoku)] whitespace-nowrap shrink-0 cursor-pointer"
      >
        Источник и правка
      </button>
    </div>
  );
}

export function BlockRenderer({
  block,
  isHighlighted,
  serifReading = true,
  onTermClick,
  onInspectSource,
  onDiagramVersionChange,
  onOpenDiagramLightbox,
  onOpenVisualExplanation,
}: BlockRendererProps) {
  const visualSpec = getVisualForBlock(block.id);
  const highlightClass = isHighlighted
    ? 'ring-2 ring-[var(--color-ryoku)]/40 rounded-lg bg-[var(--color-ryoku-soft)]/35 p-2 -m-2 transition-colors duration-300'
    : 'transition-colors duration-300';

  const proseClass = serifReading ? 'ryoku-prose text-[16.5px]' : 'ryoku-prose-sans text-[15.5px]';

  if (block.type === 'heading') {
    const Tag = block.level === 2 ? 'h2' : 'h3';
    return (
      <div id={block.id} className={highlightClass}>
        <Tag
          className={
            block.level === 2
              ? 'mt-8 text-2xl font-semibold tracking-tight text-[var(--color-ink)] text-balance'
              : 'mt-6 text-lg font-semibold text-[var(--color-ink)] text-balance'
          }
        >
          {block.text}
        </Tag>
      </div>
    );
  }

  if (block.type === 'paragraph') {
    return (
      <article id={block.id} className={`group ${highlightClass}`}>
        <p className={proseClass}>
          {renderParagraphWithTermLinks(block.text, block.termLinks, onTermClick)}
        </p>
        <div className="opacity-75 transition-opacity group-hover:opacity-100">
          <TraceMetaBar block={block} onInspectSource={() => onInspectSource(block)} />
        </div>
      </article>
    );
  }

  if (block.type === 'definition') {
    return (
      <section
        id={block.id}
        className={`rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/65 p-5 sm:p-6 ${highlightClass}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ryoku)]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Определение</span>
            {block.notation && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[var(--color-ink-secondary)]">{block.notation}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onInspectSource(block)}
            className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Источник и правка
          </button>
        </div>

        <h4 className="mt-2.5 text-lg font-semibold text-[var(--color-ink)]">{block.term}</h4>
        <p className={`mt-2 ${proseClass}`}>{block.definition}</p>

        {block.synonyms && block.synonyms.length > 0 && (
          <p className="mt-3 text-xs text-[var(--color-ink-secondary)]">
            Близкие формулировки: {block.synonyms.join(', ')}
          </p>
        )}

        {block.sourceNote && (
          <p className="mt-2 border-t border-[var(--color-ryoku-line)] pt-2.5 text-xs text-[var(--color-ink-muted)]">
            {block.sourceNote}
          </p>
        )}
      </section>
    );
  }

  if (block.type === 'list') {
    const ListTag = block.ordered ? 'ol' : 'ul';
    return (
      <div id={block.id} className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 ${highlightClass}`}>
        {block.title && (
          <h4 className="text-sm font-semibold text-[var(--color-ink)]">{block.title}</h4>
        )}
        <ListTag
          className={`mt-3 space-y-2.5 pl-5 ${proseClass} ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, idx) => (
            <li key={idx} className="text-[15.5px] leading-relaxed text-[var(--color-ink)]">
              {item}
            </li>
          ))}
        </ListTag>
        <TraceMetaBar block={block} onInspectSource={() => onInspectSource(block)} />
      </div>
    );
  }

  if (block.type === 'formula') {
    return (
      <div id={block.id} className={`space-y-3 ${highlightClass}`}>
        <MathFormula block={block} onInspectSource={() => onInspectSource(block)} />
        {visualSpec && visualSpec.formulaLabId ? (
          <InlineVisualPanel
            spec={visualSpec}
            defaultMode="formula"
            onExpandModal={onOpenVisualExplanation}
            onInspectSource={() => onInspectSource(block)}
            compact
          />
        ) : visualSpec && onOpenVisualExplanation ? (
          <VisualExplanationTrigger
            spec={visualSpec}
            onOpen={onOpenVisualExplanation}
            compact
          />
        ) : null}
      </div>
    );
  }

  if (block.type === 'diagram') {
    if (visualSpec && visualSpec.nodes.length > 0) {
      return (
        <div id={block.id} className={highlightClass}>
          <InlineVisualPanel
            spec={visualSpec}
            defaultMode="interactive"
            onExpandModal={onOpenVisualExplanation}
            onInspectSource={() => onInspectSource(block)}
          />
        </div>
      );
    }
    return (
      <div id={block.id} className={highlightClass}>
        <DiagramCard
          block={block}
          onChangeVersion={(verId) => onDiagramVersionChange(block.id, verId)}
          onOpenLightbox={(ver) => onOpenDiagramLightbox(block.title, block.figureNumber, ver)}
          onInspectSource={() => onInspectSource(block)}
        />
        {visualSpec && onOpenVisualExplanation && (
          <VisualExplanationTrigger spec={visualSpec} onOpen={onOpenVisualExplanation} />
        )}
      </div>
    );
  }

  if (block.type === 'table' || block.type === 'comparative_table') {
    return (
      <figure id={block.id} className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 ${highlightClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-ink)]">{block.caption}</h4>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              {block.type === 'comparative_table' ? 'Сравнительная таблица' : 'Таблица'}
              <span aria-hidden="true"> · </span>
              {block.trace.fileName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onInspectSource(block)}
            className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Источник и правка
          </button>
        </div>

        <div className="mt-4 overflow-x-auto rounded-md border border-[var(--color-border)]">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--color-surface-muted)]">
                {block.headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="border-b border-[var(--color-border)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-ink)]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={rowIdx % 2 === 1 ? 'bg-[var(--color-canvas)]/60' : 'bg-[var(--color-surface)]'}
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={`border-b border-[var(--color-border)] px-3.5 py-2.5 align-top leading-relaxed text-[var(--color-ink-secondary)] last:border-b-0 ${
                        cellIdx === 0 ? 'font-medium text-[var(--color-ink)]' : ''
                      } ${rowIdx === block.rows.length - 1 ? 'border-b-0' : ''}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {block.footnote && (
          <figcaption className="mt-3 text-xs text-[var(--color-ink-muted)]">
            {block.footnote}
          </figcaption>
        )}
        {visualSpec && onOpenVisualExplanation && (
          <VisualExplanationTrigger
            spec={visualSpec}
            onOpen={onOpenVisualExplanation}
            compact
          />
        )}
      </figure>
    );
  }

  if (block.type === 'process') {
    return (
      <section id={block.id} className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 ${highlightClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="text-base font-semibold text-[var(--color-ink)]">{block.title}</h4>
            {block.description && (
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{block.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onInspectSource(block)}
            className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Источник и правка
          </button>
        </div>

        <ol className="mt-5 space-y-4">
          {block.steps.map((step) => (
            <li key={step.number} className="flex gap-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-ryoku-soft)] font-mono text-xs font-semibold tabular-nums text-[var(--color-ryoku)]">
                {step.number}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <h5 className="text-sm font-semibold text-[var(--color-ink)]">{step.title}</h5>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {step.description}
                </p>
                {step.note && (
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">{step.note}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
        {visualSpec && onOpenVisualExplanation && (
          <VisualExplanationTrigger
            spec={visualSpec}
            onOpen={onOpenVisualExplanation}
            compact
          />
        )}
      </section>
    );
  }

  if (block.type === 'image') {
    return (
      <figure id={block.id} className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 ${highlightClass}`}>
        <h4 className="text-sm font-semibold text-[var(--color-ink)]">
          {block.figureNumber}. {block.title}
        </h4>
        {block.imageUrl ? (
          <img
            src={block.imageUrl}
            alt={block.alt}
            referrerPolicy="no-referrer"
            className="mt-3 max-h-[500px] w-full rounded border border-[var(--color-border)] bg-[var(--color-canvas)] object-contain"
          />
        ) : (
          <div className="mt-3 rounded-md border border-dashed border-[var(--color-border-strong)] bg-[var(--color-canvas)] p-8 text-center text-xs text-[var(--color-ink-muted)]">
            Изображение будет прикреплено после переноса материалов из обеих частей PDF.
          </div>
        )}
        <figcaption className="mt-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
          {block.caption}
        </figcaption>
        <TraceMetaBar block={block} onInspectSource={() => onInspectSource(block)} />
      </figure>
    );
  }

  if (block.type !== 'note') {
    return null;
  }

  // Note block
  const isReview = block.tone === 'review' || block.tone === 'warning' || block.trace.status === 'needs_review';
  return (
    <aside
      id={block.id}
      className={`rounded-lg border p-4 sm:p-5 ${
        isReview
          ? 'border-[var(--color-review-line)] bg-[var(--color-review-soft)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface-muted)]/75'
      } ${highlightClass}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          {isReview ? (
            <AlertTriangle className="h-4 w-4 text-[var(--color-review)]" />
          ) : (
            <Info className="h-4 w-4 text-[var(--color-ink-secondary)]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h4 className={`text-sm font-semibold ${isReview ? 'text-[var(--color-review)]' : 'text-[var(--color-ink)]'}`}>
              {block.title}
            </h4>
            <button
              type="button"
              onClick={() => onInspectSource(block)}
              className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ryoku)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isReview ? 'Проверить и исправить' : 'Источник и правка'}
            </button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {block.text}
          </p>
        </div>
      </div>
    </aside>
  );
}
