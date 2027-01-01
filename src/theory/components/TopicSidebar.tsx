import { Check, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { Topic } from '../types';

interface TopicSidebarProps {
  topics: Topic[];
  activeTopicId: string;
  activeSubtopicId: string;
  expandedTopicIds: string[];
  completedSubtopicIds?: string[];
  continuousMode: boolean;
  filterNeedsReview: boolean;
  reviewCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleTopic: (topicId: string) => void;
  onSelectSubtopic: (topicId: string, subtopicId: string) => void;
  onToggleContinuous: () => void;
  onToggleReviewFilter: () => void;
  onOpenSearch: () => void;
}

export function TopicSidebar({
  topics,
  activeTopicId,
  activeSubtopicId,
  expandedTopicIds,
  completedSubtopicIds = [],
  continuousMode,
  filterNeedsReview,
  reviewCount,
  mobileOpen,
  onCloseMobile,
  onToggleTopic,
  onSelectSubtopic,
  onToggleContinuous,
  onToggleReviewFilter,
  onOpenSearch,
}: TopicSidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 pb-4 lg:hidden">
        <span className="text-sm font-semibold text-[var(--color-ink)]">Оглавление</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Закрыть оглавление"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          onCloseMobile();
          onOpenSearch();
        }}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-left text-xs text-[var(--color-ink-muted)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)] cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Search className="h-3.5 w-3.5" />
          <span>Найти по конспекту…</span>
        </span>
        <kbd className="hidden rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-ink-muted)] sm:inline">
          /
        </kbd>
      </button>

      <div className="mt-4 flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1" role="tablist" aria-label="Режим чтения">
        <button
          type="button"
          role="tab"
          aria-selected={!continuousMode}
          onClick={() => continuousMode && onToggleContinuous()}
          className={`flex-1 rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            !continuousMode
              ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
              : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
          }`}
        >
          По темам
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={continuousMode}
          onClick={() => !continuousMode && onToggleContinuous()}
          className={`flex-1 rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            continuousMode
              ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
              : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
          }`}
        >
          Весь конспект
        </button>
      </div>

      <nav className="mt-5 flex-1 space-y-2 overflow-y-auto pr-1" aria-label="Темы и подтемы">
        <div className="px-1 text-xs font-medium text-[var(--color-ink-muted)]">
          Темы · {topics.length}
        </div>

        {topics.map((topic) => {
          const isExpanded = expandedTopicIds.includes(topic.id);
          const totalBlocks = topic.subtopics.reduce((acc, s) => acc + s.blocks.length, 0);

          return (
            <div key={topic.id} className="space-y-1">
              <button
                type="button"
                onClick={() => onToggleTopic(topic.id)}
                aria-expanded={isExpanded}
                className="flex w-full items-start gap-2 rounded-md px-2 py-2 text-left transition-colors hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" />
                ) : (
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-snug text-[var(--color-ink)]">
                    {topic.number}. {topic.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--color-ink-muted)] tabular-nums">
                    {topic.subtopics.length}{' '}
                    {topic.subtopics.length % 10 === 1 && topic.subtopics.length % 100 !== 11
                      ? 'подтема'
                      : topic.subtopics.length % 10 >= 2 &&
                        topic.subtopics.length % 10 <= 4 &&
                        (topic.subtopics.length % 100 < 10 || topic.subtopics.length % 100 >= 20)
                      ? 'подтемы'
                      : 'подтем'}{' '}
                    · {totalBlocks} блоков
                  </div>
                </div>
              </button>

              {isExpanded && (
                <ul className="ml-5 space-y-0.5 border-l border-[var(--color-border)] pl-3">
                  {topic.subtopics.map((sub) => {
                    const isActive =
                      !continuousMode &&
                      activeTopicId === topic.id &&
                      activeSubtopicId === sub.id;
                    const subReviewCount = sub.blocks.filter(
                      (b) => b.trace.status === 'needs_review' || b.trace.status === 'conflict'
                    ).length;

                    if (filterNeedsReview && subReviewCount === 0) return null;

                    const isCompleted = completedSubtopicIds.includes(sub.id);
                    return (
                      <li key={sub.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSubtopic(topic.id, sub.id);
                            onCloseMobile();
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[var(--color-ryoku-soft)] font-medium text-[var(--color-ryoku)]'
                              : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]'
                          }`}
                        >
                          <span className="leading-snug">
                            <span className="mr-2 font-mono text-xs opacity-75">{sub.number}</span>
                            <span>{sub.title}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {isCompleted && (
                              <Check
                                className="h-3.5 w-3.5 text-[var(--color-ryoku)]"
                                aria-label="Прочитано"
                              />
                            )}
                            {subReviewCount > 0 && (
                              <span
                                className="font-mono text-xs text-[var(--color-review)] tabular-nums"
                                title="Фрагменты, требующие проверки"
                              >
                                {subReviewCount}!
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-[var(--color-border)] pt-3">
        <button
          type="button"
          onClick={onToggleReviewFilter}
          aria-pressed={filterNeedsReview}
          className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            filterNeedsReview
              ? 'bg-[var(--color-review-soft)] text-[var(--color-review)]'
              : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)]'
          }`}
        >
          <span>Только «Требует проверки»</span>
          <span className="font-mono tabular-nums">{reviewCount}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-72 shrink-0 lg:block lg:sticky lg:top-20 lg:self-start">
        <div className="max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
          {sidebarBody}
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-[#181C1A]/45 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Навигация по темам"
          onClick={onCloseMobile}
        >
          <div
            className="h-full w-80 max-w-[88vw] bg-[var(--color-canvas)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
