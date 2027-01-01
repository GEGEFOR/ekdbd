import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import { SearchResult, searchKnowledgeBase } from '../search';

interface SearchPanelProps {
  kb: TheoryKnowledgeBase;
  open: boolean;
  onClose: () => void;
  onSelectResult: (result: SearchResult) => void;
}

const EXAMPLE_QUERIES = [
  'Котельников',
  'стаффинг',
  'EDFA',
  'структура STM-1',
  'сравнение CWDM и DWDM',
];

export function SearchPanel({ kb, open, onClose, onSelectResult }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => searchKnowledgeBase(kb, query), [kb, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#181C1A]/50 px-4 pt-16 sm:pt-24 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Интеллектуальный поиск по конспекту"
      onClick={onClose}
    >
      <div
        className="animate-ryoku-enter flex max-h-[76vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[var(--color-ink-muted)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по темам, терминам, формулам, схемам или вопросу…"
            className="w-full bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
            aria-label="Запрос для поиска по конспекту"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Сбросить
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {!query.trim() ? (
            <div className="px-2 py-4">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                Учитываются заголовки, определения, синонимы, формулы, таблицы, схемы и смысл вопроса
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setQuery(example)}
                    className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-[var(--color-ink)]">Ничего не найдено</p>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Попробуйте синоним, название процесса или более короткий фрагмент запроса.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-4 rounded-md border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                Очистить запрос
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2 pb-2 text-xs text-[var(--color-ink-muted)] tabular-nums">
                Найдено совпадений: {results.length}
              </div>
              {results.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(result);
                    onClose();
                  }}
                  className="group flex w-full items-start justify-between gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[var(--color-ryoku-soft)]/70 cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-semibold text-[var(--color-ryoku)]">{result.matchType}</span>
                      <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                      <span className="text-[var(--color-ink-muted)]">
                        {result.subtopicNumber} · {result.subtopicTitle}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--color-ink)]">
                      {result.snippet}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                      {result.topicTitle}
                    </p>
                  </div>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-[var(--color-ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-ryoku)]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
