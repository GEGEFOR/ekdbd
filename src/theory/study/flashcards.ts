import { DiagramBlock, ListBlock, TableBlock, TheoryKnowledgeBase } from '../types';
import { Flashcard } from './types';

function isExcludedList(block: ListBlock): boolean {
  const title = (block.title ?? '').toLowerCase();
  return title.includes('контрольные вопросы') || title.includes('список литературы');
}

function makeCloze(term: string, definition: string): { prompt: string; answer: string } | null {
  const trimmedDef = definition.trim();
  if (trimmedDef.length < 24) return null;

  // Try hiding the clean base term (without parentheticals) if it appears inside the definition
  const baseTerm = term.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (baseTerm.length >= 4) {
    const escaped = baseTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const match = trimmedDef.match(regex);
    if (match && match[0]) {
      return {
        prompt: `Заполните пропуск в определении:\n«${trimmedDef.replace(match[0], '________')}»`,
        answer: match[0],
      };
    }
  }

  // Fallback: hide the most informative Russian noun/phrase (len >= 7) after the first 2 words
  const words = trimmedDef.split(/\s+/);
  let candidateIdx = -1;
  let bestLen = 0;
  for (let i = 2; i < words.length; i++) {
    const clean = words[i].replace(/^[^А-Яа-яA-Za-z0-9Ёё]+|[^А-Яа-яA-Za-z0-9Ёё-]+$/g, '');
    if (clean.length >= 7 && clean.length > bestLen && !/^(является|который|которая|которое|которые|между|позволяет|используется|обеспечивает)$/i.test(clean)) {
      bestLen = clean.length;
      candidateIdx = i;
    }
  }
  if (candidateIdx === -1) return null;
  const targetClean = words[candidateIdx].replace(/^[^А-Яа-яA-Za-z0-9Ёё]+|[^А-Яа-яA-Za-z0-9Ёё-]+$/g, '');
  const maskedWords = [...words];
  maskedWords[candidateIdx] = words[candidateIdx].replace(targetClean, '________');
  return {
    prompt: `Заполните пропуск в определении понятия «${term}»:\n«${maskedWords.join(' ')}»`,
    answer: targetClean,
  };
}

function summarizeTableComparison(block: TableBlock): { prompt: string; answer: string; items: string[] } {
  const headers = block.headers;
  const colNames = headers.slice(1).join(' / ');
  const isComparative = block.type === 'comparative_table';
  const prompt = isComparative
    ? `Сравните по таблице «${block.caption}»: какие ключевые различия и значения приведены для ${headers[0].toLowerCase()} по параметрам (${colNames})?`
    : `Восстановите основные позиции таблицы «${block.caption}» (${headers.join(' · ')}).`;

  const items = block.rows.map((row) =>
    row
      .map((cell, idx) => (idx === 0 ? cell : `${headers[idx] ?? ''}: ${cell}`))
      .join(' — ')
  );

  return {
    prompt,
    answer: items.join('\n'),
    items,
  };
}

function getDiagramPreview(block: DiagramBlock): { imageUrl?: string; caption: string } {
  const active =
    block.versions.find((v) => v.id === block.activeVersionId && v.originalImageUrl) ??
    block.versions.find((v) => v.originalImageUrl) ??
    block.versions[0];
  return {
    imageUrl: active?.originalImageUrl,
    caption: active?.caption ?? block.caption,
  };
}

/**
 * Детерминированно генерирует карточки всех 7 типов строго из реальных блоков конспекта.
 * Без выдуманных фактов, со стабильными ID (привязаны к blockId) и без дублей.
 */
export function generateFlashcardsFromKB(kb: TheoryKnowledgeBase): Flashcard[] {
  const cards: Flashcard[] = [];
  const seenIds = new Set<string>();

  const push = (card: Flashcard) => {
    if (seenIds.has(card.id)) return;
    seenIds.add(card.id);
    cards.push(card);
  };

  for (const topic of kb.topics) {
    for (const sub of topic.subtopics) {
      for (const block of sub.blocks) {
        const needsReview =
          block.trace.status === 'needs_review' || block.trace.status === 'conflict';
        const baseMeta = {
          topicId: topic.id,
          topicTitle: `${topic.number} ${topic.title}`,
          subtopicId: sub.id,
          subtopicNumber: sub.number,
          subtopicTitle: sub.title,
          blockId: block.id,
          bookPageNumber: block.trace.bookPageNumber,
          needsReview: needsReview || undefined,
          reviewNote: needsReview ? block.trace.confidenceNote : undefined,
        };

        if (block.type === 'definition') {
          // 1. Определение (термин → определение)
          push({
            id: `fc-def-${block.id}`,
            type: 'definition',
            ...baseMeta,
            prompt: `Что означает термин «${block.term}»?`,
            answer: block.definition,
            hint: block.notation ? `Обозначение: ${block.notation}` : block.synonyms?.length ? `Также называют: ${block.synonyms.join(', ')}` : undefined,
          });

          // 2. Обратное воспроизведение (определение → термин)
          push({
            id: `fc-rev-${block.id}`,
            type: 'reverse',
            ...baseMeta,
            prompt: `Назовите термин по определению:\n«${block.definition}»`,
            answer: block.term,
            hint: block.sourceNote ? `Подсказка: раздел ${sub.number}` : undefined,
          });

          // 6. Заполнение пропусков
          const cloze = makeCloze(block.term, block.definition);
          if (cloze) {
            push({
              id: `fc-cloze-${block.id}`,
              type: 'cloze',
              ...baseMeta,
              prompt: cloze.prompt,
              answer: cloze.answer,
              hint: `Термин: ${block.term}`,
            });
          }
        } else if (block.type === 'list' && !isExcludedList(block) && block.items.length >= 2) {
          // 3. Классификация / перечисление элементов
          const heading = block.title?.trim() || `Перечислите элементы из раздела ${sub.number} «${sub.title}»`;
          push({
            id: `fc-cls-${block.id}`,
            type: 'classification',
            ...baseMeta,
            prompt: block.title
              ? `Назовите все элементы (${block.items.length}): ${heading}`
              : heading,
            answer: block.items.map((item, i) => `${i + 1}. ${item}`).join('\n'),
            answerItems: block.items,
            hint: `Количество элементов: ${block.items.length}`,
          });
        } else if (block.type === 'comparative_table' && block.rows.length >= 2) {
          // 4. Сравнение (из сравнительных таблиц)
          const cmp = summarizeTableComparison(block);
          push({
            id: `fc-cmp-${block.id}`,
            type: 'comparison',
            ...baseMeta,
            prompt: cmp.prompt,
            answer: cmp.answer,
            answerItems: cmp.items,
            hint: block.footnote || `Столбцы: ${block.headers.join(', ')}`,
          });
        } else if (block.type === 'process' && block.steps.length >= 2) {
          // 5. Последовательность этапов
          push({
            id: `fc-seq-${block.id}`,
            type: 'sequence',
            ...baseMeta,
            prompt: `Восстановите порядок этапов процесса «${block.title}» (${block.steps.length} шагов).`,
            answer: block.steps
              .map((s) => `${s.number}. ${s.title} — ${s.description}`)
              .join('\n'),
            answerItems: block.steps.map((s) => `${s.number}. ${s.title}: ${s.description}`),
            hint: block.description,
          });
        } else if (block.type === 'diagram') {
          // 7. Вопрос по схеме
          const preview = getDiagramPreview(block);
          const nodeSummary = block.versions[0]?.nodes?.map((n) => n.label).filter(Boolean) ?? [];
          push({
            id: `fc-diag-${block.id}`,
            type: 'diagram',
            ...baseMeta,
            prompt: `Объясните назначение и взаимосвязь элементов на схеме ${block.figureNumber} «${block.title}».`,
            answer: preview.caption,
            answerItems: nodeSummary.length > 0 ? nodeSummary : undefined,
            imageUrl: preview.imageUrl,
            imageAlt: `${block.figureNumber} ${block.title}`,
            hint: block.complexityWarning
              ? 'Сложная схема: сначала назовите вход, основные узлы и выход.'
              : `Раздел ${sub.number} «${sub.title}»`,
          });
        } else if (block.type === 'formula') {
          // Дополнительная карточка на воспроизведение формулы в типе «Определение»
          const varsText = block.variables
            .map((v) => `${v.symbol} — ${v.meaning}${v.unit ? ` (${v.unit})` : ''}`)
            .join('\n');
          push({
            id: `fc-form-${block.id}`,
            type: 'definition',
            ...baseMeta,
            prompt: `Запишите формулу «${block.title ?? sub.title}» и поясните обозначения переменных.`,
            answer: `${block.description ?? ''}${varsText ? `\n${varsText}` : ''}`.trim(),
            latex: block.latex,
            hint: block.conditions,
          });
        }
      }
    }
  }

  return cards;
}
