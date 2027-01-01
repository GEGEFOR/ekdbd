import { ListBlock, TheoryKnowledgeBase } from '../types';
import {
  ActiveRecallItem,
  QuizAnswerResult,
  QuizQuestion,
  QuizQuestionType,
  QuizScope,
  QuizUserAnswer,
  StudyState,
} from './types';

function isExcludedList(block: ListBlock): boolean {
  const title = (block.title ?? '').toLowerCase();
  return title.includes('контрольные вопросы') || title.includes('список литературы');
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = deterministicHash(`${seed}-${i}`) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s-]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTermVariants(term: string): string[] {
  const variants = new Set<string>();
  variants.add(normalizeAnswer(term));
  const base = term.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (base) variants.add(normalizeAnswer(base));
  const parenMatch = term.match(/\(([^)]+)\)/);
  if (parenMatch) {
    parenMatch[1]
      .split(/[\/,]/)
      .map((p) => normalizeAnswer(p))
      .filter((p) => p.length >= 2)
      .forEach((p) => variants.add(p));
  }
  return Array.from(variants).filter(Boolean);
}

function shortSnippet(text: string, maxLen = 110): string {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen).trim()}…`;
}

/**
 * Генерирует задания для активного воспроизведения («Проверить себя»)
 * без выдуманных фактов — строго на основе определений, списков, процессов,
 * сравнительных таблиц и формул из базы знаний.
 */
export function generateActiveRecallItems(kb: TheoryKnowledgeBase): ActiveRecallItem[] {
  const items: ActiveRecallItem[] = [];

  for (const topic of kb.topics) {
    for (const sub of topic.subtopics) {
      for (const block of sub.blocks) {
        const needsReview =
          block.trace.status === 'needs_review' || block.trace.status === 'conflict';

        if (block.type === 'definition') {
          const words = block.definition.split(/[,.;:]+/).map((s) => s.trim()).filter((s) => s.length > 8);
          items.push({
            id: `ar-def-${block.id}`,
            kind: 'definition',
            kindLabel: 'Определение своими словами',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Объясните своими словами, что такое «${block.term}».`,
            referenceAnswer: block.definition,
            keyPoints: words.slice(0, 4).length > 0 ? words.slice(0, 4) : [block.definition],
            needsReview: needsReview || undefined,
          });
        } else if (block.type === 'process' && block.steps.length >= 2) {
          items.push({
            id: `ar-proc-${block.id}`,
            kind: 'process',
            kindLabel: 'Этапы процесса',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Назовите по порядку этапы процесса «${block.title}».`,
            referenceAnswer: block.steps.map((s) => `${s.number}. ${s.title} — ${s.description}`).join('\n'),
            keyPoints: block.steps.map((s) => `${s.number}. ${s.title}`),
            needsReview: needsReview || undefined,
          });
        } else if (block.type === 'comparative_table' && block.rows.length >= 2) {
          items.push({
            id: `ar-cmp-${block.id}`,
            kind: 'comparison',
            kindLabel: 'Сравнение понятий',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Назовите ключевые различия по таблице «${block.caption}».`,
            referenceAnswer: block.rows
              .map((row) =>
                row
                  .map((c, idx) => (idx === 0 ? c : `${block.headers[idx] ?? ''}: ${c}`))
                  .join(' — ')
              )
              .join('\n'),
            keyPoints: block.rows.slice(0, 5).map((r) => r[0]),
            needsReview: needsReview || undefined,
          });
        } else if (block.type === 'formula') {
          items.push({
            id: `ar-form-${block.id}`,
            kind: 'formula',
            kindLabel: 'Формула и переменные',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Приведите формулу «${block.title ?? sub.title}» и расшифруйте все переменные.`,
            referenceAnswer: block.description ?? block.conditions ?? 'См. формулу и обозначения ниже.',
            keyPoints: block.variables.map(
              (v) => `${v.symbol} — ${v.meaning}${v.unit ? ` (${v.unit})` : ''}`
            ),
            latex: block.latex,
            needsReview: needsReview || undefined,
          });
        } else if (block.type === 'list' && !isExcludedList(block) && block.items.length >= 3) {
          items.push({
            id: `ar-list-${block.id}`,
            kind: 'features',
            kindLabel: 'Классификация / особенности',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: block.title
              ? `Перечислите все пункты: «${block.title}».`
              : `Назовите основные особенности из раздела ${sub.number} «${sub.title}».`,
            referenceAnswer: block.items.map((it, i) => `${i + 1}. ${it}`).join('\n'),
            keyPoints: block.items,
            needsReview: needsReview || undefined,
          });
        }
      }
    }
  }

  return items;
}

/**
 * Генерирует полный пул вопросов мини-теста всех 7 типов по всей базе знаний.
 */
export function buildQuizQuestionPool(kb: TheoryKnowledgeBase): QuizQuestion[] {
  const pool: QuizQuestion[] = [];
  const allDefinitions: Array<{
    term: string;
    definition: string;
    topicId: string;
    subtopicId: string;
    subtopicNumber: string;
    subtopicTitle: string;
    blockId: string;
    needsReview: boolean;
  }> = [];
  const allListItems: string[] = [];

  for (const topic of kb.topics) {
    for (const sub of topic.subtopics) {
      for (const block of sub.blocks) {
        const needsReview =
          block.trace.status === 'needs_review' || block.trace.status === 'conflict';
        if (block.type === 'definition') {
          allDefinitions.push({
            term: block.term,
            definition: block.definition,
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            needsReview,
          });
        }
        if (block.type === 'list' && !isExcludedList(block)) {
          for (const item of block.items) {
            if (item.length >= 12 && item.length <= 120) {
              allListItems.push(item);
            }
          }
        }
      }
    }
  }

  // 1. Single-choice + 5. Cloze + 6. Short from definitions
  allDefinitions.forEach((def, idx) => {
    const distractors = deterministicShuffle(
      allDefinitions.filter((d) => d.blockId !== def.blockId),
      `single-${def.blockId}`
    )
      .slice(0, 3)
      .map((d) => d.term);

    if (distractors.length >= 2) {
      const options = deterministicShuffle([def.term, ...distractors], `opts-${def.blockId}`);
      pool.push({
        id: `q-single-${def.blockId}`,
        key: `single:${def.blockId}`,
        type: 'single',
        topicId: def.topicId,
        subtopicId: def.subtopicId,
        subtopicNumber: def.subtopicNumber,
        subtopicTitle: def.subtopicTitle,
        blockId: def.blockId,
        prompt: `Какое понятие соответствует определению:\n«${shortSnippet(def.definition, 240)}»`,
        options,
        correctOptionIndex: options.indexOf(def.term),
        explanation: `${def.term} — ${def.definition}`,
        needsReview: def.needsReview || undefined,
      });
    }

    // Cloze question
    const baseTerm = def.term.replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (baseTerm.length >= 4 && def.definition.toLowerCase().includes(baseTerm.toLowerCase())) {
      const regex = new RegExp(baseTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const match = def.definition.match(regex);
      if (match) {
        pool.push({
          id: `q-cloze-${def.blockId}`,
          key: `cloze:${def.blockId}`,
          type: 'cloze',
          topicId: def.topicId,
          subtopicId: def.subtopicId,
          subtopicNumber: def.subtopicNumber,
          subtopicTitle: def.subtopicTitle,
          blockId: def.blockId,
          prompt: `Заполните пропуск в формулировке термина «${def.term}».`,
          clozeTemplate: def.definition.replace(match[0], '________'),
          correctText: match[0],
          acceptedTerms: extractTermVariants(def.term),
          explanation: `Полное определение: ${def.definition}`,
          needsReview: def.needsReview || undefined,
        });
      }
    }

    // Short answer (every other definition so pool stays balanced)
    if (idx % 2 === 0) {
      pool.push({
        id: `q-short-${def.blockId}`,
        key: `short:${def.blockId}`,
        type: 'short',
        topicId: def.topicId,
        subtopicId: def.subtopicId,
        subtopicNumber: def.subtopicNumber,
        subtopicTitle: def.subtopicTitle,
        blockId: def.blockId,
        prompt: `Кратко назовите термин (можно аббревиатуру): «${shortSnippet(def.definition, 220)}»`,
        correctText: def.term,
        acceptedTerms: extractTermVariants(def.term),
        explanation: `${def.term} — ${def.definition}`,
        needsReview: def.needsReview || undefined,
      });
    }
  });

  // 3. Matching questions (groups of 4 definitions)
  for (let i = 0; i + 3 < allDefinitions.length; i += 4) {
    const group = allDefinitions.slice(i, i + 4);
    const pairs = group.map((g, gi) => ({
      id: `pair-${gi}`,
      left: g.term,
      right: shortSnippet(g.definition, 120),
    }));
    const rightOptions = deterministicShuffle(
      pairs.map((p) => p.right),
      `match-${group[0].blockId}`
    );
    pool.push({
      id: `q-match-${group[0].blockId}`,
      key: `matching:${group[0].blockId}`,
      type: 'matching',
      topicId: group[0].topicId,
      subtopicId: group[0].subtopicId,
      subtopicNumber: group[0].subtopicNumber,
      subtopicTitle: group[0].subtopicTitle,
      blockId: group[0].blockId,
      prompt: 'Установите соответствие между терминами и их определениями.',
      matchingPairs: pairs,
      matchingRightOptions: rightOptions,
      explanation: pairs.map((p) => `${p.left} — ${p.right}`).join('\n'),
    });
  }

  // 2. Multiple-choice (from real lists) + 4. Sequence (from processes) + 7. Open (formulas & tables)
  for (const topic of kb.topics) {
    for (const sub of topic.subtopics) {
      for (const block of sub.blocks) {
        const needsReview =
          block.trace.status === 'needs_review' || block.trace.status === 'conflict';

        if (block.type === 'list' && !isExcludedList(block) && block.items.length >= 3) {
          const correctSlice = block.items.slice(0, 2).map((it) => shortSnippet(it, 110));
          const distractorPool = allListItems.filter(
            (cand) => !block.items.some((own) => own === cand)
          );
          const distractors = deterministicShuffle(distractorPool, `multi-${block.id}`)
            .slice(0, 2)
            .map((d) => shortSnippet(d, 110));
          if (correctSlice.length === 2 && distractors.length === 2) {
            const options = deterministicShuffle(
              [...correctSlice, ...distractors],
              `multi-opts-${block.id}`
            );
            const correctIndices = correctSlice
              .map((c) => options.indexOf(c))
              .sort((a, b) => a - b);
            pool.push({
              id: `q-multi-${block.id}`,
              key: `multiple:${block.id}`,
              type: 'multiple',
              topicId: topic.id,
              subtopicId: sub.id,
              subtopicNumber: sub.number,
              subtopicTitle: sub.title,
              blockId: block.id,
              prompt: `Выберите все пункты, которые относятся к «${block.title ?? sub.title}».`,
              options,
              correctOptionIndices: correctIndices,
              explanation: block.items.map((it, i) => `${i + 1}. ${it}`).join('\n'),
              needsReview: needsReview || undefined,
            });
          }
        }

        if (block.type === 'process' && block.steps.length >= 3) {
          const ordered = block.steps.map((s) => s.title);
          let shuffled = deterministicShuffle(ordered, `seq-${block.id}`);
          if (shuffled.every((item, i) => item === ordered[i]) && shuffled.length >= 2) {
            shuffled = [...shuffled.slice(1), shuffled[0]];
          }
          pool.push({
            id: `q-seq-${block.id}`,
            key: `sequence:${block.id}`,
            type: 'sequence',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Расставьте этапы процесса «${block.title}» в правильном порядке.`,
            sequenceItems: shuffled,
            correctSequence: ordered,
            explanation: block.steps
              .map((s) => `${s.number}. ${s.title} — ${s.description}`)
              .join('\n'),
            needsReview: needsReview || undefined,
          });
        }

        if (block.type === 'comparative_table' && block.rows.length >= 2) {
          pool.push({
            id: `q-open-tbl-${block.id}`,
            key: `open:${block.id}`,
            type: 'open',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Поясните ключевые различия из таблицы «${block.caption}».`,
            keyPoints: block.rows.slice(0, 5).map((r) =>
              r
                .map((cell, idx) => (idx === 0 ? cell : `${block.headers[idx] ?? ''}: ${cell}`))
                .join(' — ')
            ),
            correctText: block.rows.map((r) => r.join(' · ')).join('\n'),
            explanation: `Сравните свой ответ с данными таблицы «${block.caption}».`,
            needsReview: needsReview || undefined,
          });
        }

        if (block.type === 'formula') {
          pool.push({
            id: `q-open-form-${block.id}`,
            key: `open:${block.id}`,
            type: 'open',
            topicId: topic.id,
            subtopicId: sub.id,
            subtopicNumber: sub.number,
            subtopicTitle: sub.title,
            blockId: block.id,
            prompt: `Запишите и объясните формулу «${block.title ?? sub.title}», указав смысл переменных.`,
            latex: block.latex,
            keyPoints: block.variables.map(
              (v) => `${v.symbol} — ${v.meaning}${v.unit ? ` (${v.unit})` : ''}`
            ),
            correctText: block.description ?? '',
            explanation: block.conditions ?? block.description ?? 'Проверьте смысл каждого обозначения.',
            needsReview: needsReview || undefined,
          });
        }
      }
    }
  }

  return pool;
}

export interface GenerateQuizOptions {
  scope: QuizScope;
  subtopicId?: string;
  topicId?: string;
  topicIds?: string[];
  questionCount?: number;
  allowedTypes?: QuizQuestionType[];
}

export function generateMiniQuiz(
  kb: TheoryKnowledgeBase,
  studyState: StudyState,
  options: GenerateQuizOptions
): { questions: QuizQuestion[]; scopeLabel: string } {
  const pool = buildQuizQuestionPool(kb);
  let filtered = pool;
  let scopeLabel = 'По всем пройденным темам';

  if (options.scope === 'subtopic' && options.subtopicId) {
    filtered = pool.filter((q) => q.subtopicId === options.subtopicId);
    const sub = kb.topics.flatMap((t) => t.subtopics).find((s) => s.id === options.subtopicId);
    scopeLabel = sub ? `Подтема ${sub.number} «${sub.title}»` : 'По подтеме';
  } else if (options.scope === 'topic' && options.topicId) {
    filtered = pool.filter((q) => q.topicId === options.topicId);
    const topic = kb.topics.find((t) => t.id === options.topicId);
    scopeLabel = topic ? `${topic.number} «${topic.title}»` : 'По главе';
  } else if (options.scope === 'multi' && options.topicIds && options.topicIds.length > 0) {
    const idSet = new Set(options.topicIds);
    filtered = pool.filter((q) => idSet.has(q.topicId));
    scopeLabel = `Выбранные главы (${options.topicIds.length})`;
  } else if (options.scope === 'mistakes') {
    const mistakeSet = new Set(studyState.mistakeKeys);
    filtered = pool.filter((q) => mistakeSet.has(q.key));
    scopeLabel = 'Работа над ошибками';
  } else {
    scopeLabel = 'По всем главам';
  }

  if (options.allowedTypes && options.allowedTypes.length > 0) {
    const allowed = new Set(options.allowedTypes);
    filtered = filtered.filter((q) => allowed.has(q.type));
  }

  // Spread across question types so quizzes feel varied
  const byType = new Map<QuizQuestionType, QuizQuestion[]>();
  for (const q of filtered) {
    const list = byType.get(q.type) ?? [];
    list.push(q);
    byType.set(q.type, list);
  }
  const interleaved: QuizQuestion[] = [];
  const typeKeys = Array.from(byType.keys());
  let round = 0;
  while (interleaved.length < filtered.length) {
    let added = false;
    for (const tk of typeKeys) {
      const bucket = byType.get(tk)!;
      if (round < bucket.length) {
        interleaved.push(bucket[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }

  const limit = options.questionCount ?? 6;
  return {
    questions: interleaved.slice(0, Math.max(1, limit)),
    scopeLabel,
  };
}

export function gradeQuizQuestion(
  question: QuizQuestion,
  answer: QuizUserAnswer
): QuizAnswerResult {
  if (question.type === 'single' && answer.type === 'single') {
    const correct = answer.selectedIndex === question.correctOptionIndex;
    const expected =
      question.options && question.correctOptionIndex !== undefined
        ? question.options[question.correctOptionIndex]
        : '';
    const userText =
      question.options && answer.selectedIndex !== null
        ? question.options[answer.selectedIndex] ?? 'Не выбрано'
        : 'Не выбрано';
    return {
      questionKey: question.key,
      correct,
      feedback: correct ? 'Верно.' : 'Неверный вариант. Сравните с точным определением.',
      userAnswerSummary: userText,
      expectedAnswerSummary: expected,
    };
  }

  if (question.type === 'multiple' && answer.type === 'multiple') {
    const expectedIdx = [...(question.correctOptionIndices ?? [])].sort((a, b) => a - b);
    const chosenIdx = [...answer.selectedIndices].sort((a, b) => a - b);
    const correct =
      expectedIdx.length === chosenIdx.length &&
      expectedIdx.every((val, i) => val === chosenIdx[i]);
    const expectedText = expectedIdx.map((i) => question.options?.[i] ?? '').join('; ');
    const userText =
      chosenIdx.length > 0
        ? chosenIdx.map((i) => question.options?.[i] ?? '').join('; ')
        : 'Ничего не выбрано';
    return {
      questionKey: question.key,
      correct,
      feedback: correct
        ? 'Верно — отмечены все правильные пункты.'
        : 'Ответ неполный или содержит лишние пункты.',
      userAnswerSummary: userText,
      expectedAnswerSummary: expectedText,
    };
  }

  if (question.type === 'matching' && answer.type === 'matching') {
    const pairs = question.matchingPairs ?? [];
    const matchedCount = pairs.filter((p) => answer.assignments[p.id] === p.right).length;
    const correct = pairs.length > 0 && matchedCount === pairs.length;
    return {
      questionKey: question.key,
      correct,
      partial: matchedCount > 0 && matchedCount < pairs.length,
      feedback: correct
        ? 'Все пары сопоставлены верно.'
        : `Верно сопоставлено ${matchedCount} из ${pairs.length}.`,
      userAnswerSummary: pairs
        .map((p) => `${p.left} → ${answer.assignments[p.id] || 'не выбрано'}`)
        .join('; '),
      expectedAnswerSummary: pairs.map((p) => `${p.left} → ${p.right}`).join('; '),
    };
  }

  if (question.type === 'sequence' && answer.type === 'sequence') {
    const expected = question.correctSequence ?? [];
    const correct =
      expected.length === answer.orderedItems.length &&
      expected.every((step, i) => step === answer.orderedItems[i]);
    return {
      questionKey: question.key,
      correct,
      feedback: correct
        ? 'Последовательность восстановлена точно.'
        : 'Порядок этапов нарушен. Проверьте логику процесса.',
      userAnswerSummary: answer.orderedItems.join(' → '),
      expectedAnswerSummary: expected.join(' → '),
    };
  }

  if ((question.type === 'cloze' && answer.type === 'cloze') || (question.type === 'short' && answer.type === 'short')) {
    const userNorm = normalizeAnswer(answer.text);
    const accepted = new Set([
      ...(question.acceptedTerms ?? []).map(normalizeAnswer),
      normalizeAnswer(question.correctText ?? ''),
    ]);
    // Also allow substring match for multi-word terms if user entered at least 4 chars accurately
    let correct = userNorm.length > 0 && accepted.has(userNorm);
    if (!correct && userNorm.length >= 4) {
      for (const acc of accepted) {
        if (acc.length >= 4 && (acc === userNorm || acc.includes(userNorm) && userNorm.length >= acc.length * 0.75)) {
          correct = true;
          break;
        }
      }
    }
    return {
      questionKey: question.key,
      correct,
      feedback: correct
        ? 'Ответ засчитан.'
        : 'Точного совпадения нет — проверьте формулировку термина.',
      userAnswerSummary: answer.text.trim() || 'Пустой ответ',
      expectedAnswerSummary: question.correctText ?? '',
    };
  }

  if (question.type === 'open' && answer.type === 'open') {
    const correct = answer.selfPassed === true;
    return {
      questionKey: question.key,
      correct,
      feedback: correct
        ? 'Отмечено как усвоенное при самопроверке.'
        : 'Рекомендуется повторить материал по ссылке на конспект.',
      userAnswerSummary: answer.text.trim() || (correct ? 'Самопроверка: верно' : 'Самопроверка: нужно повторить'),
      expectedAnswerSummary: (question.keyPoints ?? []).join('; ') || question.correctText || '',
    };
  }

  return {
    questionKey: question.key,
    correct: false,
    feedback: 'Ответ не удалось проверить.',
    userAnswerSummary: '—',
    expectedAnswerSummary: question.correctText ?? '',
  };
}
