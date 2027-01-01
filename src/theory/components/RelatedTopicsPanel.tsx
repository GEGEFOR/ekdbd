import { ArrowRight } from 'lucide-react';
import { ResolvedRelation } from '../relations';

interface RelatedTopicsPanelProps {
  relations: ResolvedRelation[];
  onNavigate: (topicId: string, subtopicId: string, blockId?: string) => void;
}

export function RelatedTopicsPanel({ relations, onNavigate }: RelatedTopicsPanelProps) {
  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <h3 className="text-sm font-semibold text-[var(--color-ink)]">Связанные темы</h3>
      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
        Смысловые связи текущего подраздела с определениями, схемами и этапами
      </p>

      {relations.length === 0 ? (
        <p className="mt-4 text-xs text-[var(--color-ink-muted)]">
          Для этого подраздела пока не зафиксированы перекрёстные связи.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {relations.map((item) => {
            const targetSubId = item.targetSubtopic?.id ?? item.targetTopic.subtopics[0]?.id;
            if (!targetSubId) return null;
            return (
              <li
                key={`${item.relation.id}-${item.direction}`}
                className="border-t border-[var(--color-border)] pt-3 first:border-t-0 first:pt-0"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(item.targetTopic.id, targetSubId, item.targetBlock?.id)}
                  className="group flex w-full items-start justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--color-ryoku)]">
                      {item.typeLabel}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[var(--color-ink)] group-hover:text-[var(--color-ryoku)] transition-colors">
                      {item.targetSubtopic
                        ? `${item.targetSubtopic.number} · ${item.targetSubtopic.title}`
                        : item.targetTopic.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                      {item.relation.reason}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--color-ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-ryoku)]" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
