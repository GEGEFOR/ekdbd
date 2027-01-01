import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SupplementOrigin, SupplementalItem } from '../types';

interface SupplementalSectionProps {
  items: SupplementalItem[];
}

const ORIGIN_META: Record<
  SupplementOrigin,
  { heading: string; description: string; surfaceClass: string; titleClass: string }
> = {
  main_pdf: {
    heading: '1. Основной материал (PDF)',
    description: 'Уточнения и сноски из объединённого первого источника.',
    surfaceClass: 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/50',
    titleClass: 'text-[var(--color-ryoku)]',
  },
  other_source: {
    heading: '2. Другие источники (рукопись)',
    description: 'Дополнения из рукописного конспекта и примечаний преподавателя.',
    surfaceClass: 'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)]/60',
    titleClass: 'text-[var(--color-handwritten)]',
  },
  ai_generated: {
    heading: '3. Пояснения, сформированные AI',
    description: 'Внешние объяснения для удобства понимания — не относятся к оригиналу конспекта.',
    surfaceClass: 'border-[var(--color-ai-note-line)] bg-[var(--color-ai-note-soft)]/55',
    titleClass: 'text-[var(--color-ai-note)]',
  },
};

export function SupplementalSection({ items }: SupplementalSectionProps) {
  const [expanded, setExpanded] = useState(true);

  if (items.length === 0) return null;

  const grouped: Record<SupplementOrigin, SupplementalItem[]> = {
    main_pdf: items.filter((i) => i.origin === 'main_pdf'),
    other_source: items.filter((i) => i.origin === 'other_source'),
    ai_generated: items.filter((i) => i.origin === 'ai_generated'),
  };

  return (
    <section className="mt-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
      >
        <div>
          <h3 className="text-base font-semibold text-[var(--color-ink)]">Дополнительно</h3>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
            Строгое разделение основного PDF, рукописного конспекта и внешних пояснений AI · {items.length}{' '}
            {items.length === 1 ? 'запись' : items.length < 5 ? 'записи' : 'записей'}
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[var(--color-border)] p-5">
          {(['main_pdf', 'other_source', 'ai_generated'] as SupplementOrigin[]).map((origin) => {
            const list = grouped[origin];
            if (list.length === 0) return null;
            const meta = ORIGIN_META[origin];
            return (
              <div key={origin} className="space-y-2.5">
                <div>
                  <h4 className={`text-xs font-semibold ${meta.titleClass}`}>{meta.heading}</h4>
                  <p className="text-xs text-[var(--color-ink-muted)]">{meta.description}</p>
                </div>
                <div className="space-y-2.5">
                  {list.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-md border p-4 ${meta.surfaceClass}`}
                    >
                      <div className="text-sm font-semibold text-[var(--color-ink)]">{item.title}</div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                        {item.content}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                        <span>{item.originLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.sourceCitation}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
