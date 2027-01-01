import { ANSWERS_DIGITAL } from './answersDigital';
import { ANSWERS_PDH } from './answersPdh';
import { ANSWERS_SDH } from './answersSdh';
import { ANSWERS_WDM_OTN } from './answersWdmOtn';
import { OFFICIAL_EXAM_META, RAW_EXAM_QUESTIONS } from './questionsMeta';
import { ExamAnswerBlock, ExamAnswerContent, OfficialExamQuestion } from './types';

export { OFFICIAL_EXAM_META };

export const ALL_ANSWER_TEMPLATES: Record<string, ExamAnswerContent> = {
  ...ANSWERS_DIGITAL,
  ...ANSWERS_PDH,
  ...ANSWERS_SDH,
  ...ANSWERS_WDM_OTN,
};

// Build duplicate group lookup map
const DUP_GROUPS = new Map<string, number[]>();
for (const raw of RAW_EXAM_QUESTIONS) {
  if (!raw.duplicateGroupId) continue;
  const list = DUP_GROUPS.get(raw.duplicateGroupId) ?? [];
  list.push(raw.number);
  DUP_GROUPS.set(raw.duplicateGroupId, list);
}

/**
 * All 61 verbatim official exam questions from the attached PDF.
 * Zero deleted/merged duplicates; every duplicate is bidirectionally linked.
 */
export const OFFICIAL_EXAM_QUESTIONS: OfficialExamQuestion[] = RAW_EXAM_QUESTIONS.map((raw) => {
  const answer = ALL_ANSWER_TEMPLATES[raw.answerKey];
  if (!answer) {
    throw new Error(`Missing answer template "${raw.answerKey}" for exam question #${raw.number}`);
  }
  const duplicateQuestionNumbers = raw.duplicateGroupId
    ? (DUP_GROUPS.get(raw.duplicateGroupId) ?? []).filter((n) => n !== raw.number)
    : [];
  const dupSet = new Set(duplicateQuestionNumbers);
  const relatedQuestionNumbers = (raw.relatedQuestionNumbers ?? []).filter(
    (n) => n !== raw.number && !dupSet.has(n)
  );

  return {
    id: `official-q-${String(raw.number).padStart(2, '0')}`,
    number: raw.number,
    question: raw.question,
    sourceWordingNote: raw.sourceWordingNote,
    answerKey: raw.answerKey,
    topicGroup: raw.topicGroup,
    relatedTopicIds: raw.relatedTopicIds,
    relatedSubtopicIds: raw.relatedSubtopicIds,
    duplicateQuestionNumbers,
    relatedQuestionNumbers,
    duplicateGroupId: raw.duplicateGroupId,
    answer,
  };
});

export const EXAM_QUESTIONS_BY_NUMBER = new Map<number, OfficialExamQuestion>(
  OFFICIAL_EXAM_QUESTIONS.map((q) => [q.number, q])
);

export function getExamQuestionByNumber(num: number): OfficialExamQuestion | undefined {
  return EXAM_QUESTIONS_BY_NUMBER.get(num);
}

export function getUniqueDuplicateGroups(): Array<{ groupId: string; numbers: number[]; title: string }> {
  const out: Array<{ groupId: string; numbers: number[]; title: string }> = [];
  for (const [groupId, numbers] of DUP_GROUPS.entries()) {
    if (numbers.length < 2) continue;
    const first = EXAM_QUESTIONS_BY_NUMBER.get(numbers[0]);
    out.push({
      groupId,
      numbers: [...numbers].sort((a, b) => a - b),
      title: first?.question ?? groupId,
    });
  }
  return out.sort((a, b) => a.numbers[0] - b.numbers[0]);
}

/**
 * Produces the canonical ordered sequence of content blocks for a question answer.
 * Used identically by the UI reader, rich HTML clipboard copy, and DOCX export
 * so inline images/diagrams NEVER shift to the end, reorder, or duplicate.
 */
export function buildCanonicalAnswerBlocks(
  q: OfficialExamQuestion,
  mode: 'full' | 'short' = 'full'
): ExamAnswerBlock[] {
  const a = q.answer;
  const blocks: ExamAnswerBlock[] = [];

  if (mode === 'short') {
    blocks.push({ kind: 'heading', level: 2, text: `${q.number}. ${q.question}` });
    if (q.sourceWordingNote) {
      blocks.push({ kind: 'callout', tone: 'verify', title: 'Примечание к формулировке PDF', text: q.sourceWordingNote });
    }
    blocks.push({ kind: 'callout', tone: 'pitch', title: 'Краткий ответ для экзамена', text: a.examShortPitch });
    if (a.formulas.length > 0) {
      blocks.push({ kind: 'heading', level: 3, text: 'Ключевые формулы' });
      for (const f of a.formulas) blocks.push({ kind: 'formula', item: f });
    }
    if (a.visualRefs.length > 0) {
      blocks.push({ kind: 'heading', level: 3, text: 'Опорные схемы' });
      for (const ref of a.visualRefs) blocks.push({ kind: 'visual', ref });
    }
    if (a.commonMistakes.length > 0) {
      blocks.push({ kind: 'heading', level: 3, text: 'Не перепутать' });
      blocks.push({ kind: 'list', ordered: false, items: a.commonMistakes });
    }
    return blocks;
  }

  // Full 13-part canonical structure
  blocks.push({ kind: 'heading', level: 2, text: `${q.number}. ${q.question}` });
  if (q.sourceWordingNote) {
    blocks.push({ kind: 'callout', tone: 'verify', title: 'Примечание к формулировке PDF', text: q.sourceWordingNote });
  }

  // 1. Краткая суть
  blocks.push({ kind: 'heading', level: 3, text: '1. Краткая суть' });
  blocks.push({ kind: 'paragraph', text: a.briefEssence, tag: a.primaryTag });

  // 2. Основной развёрнутый ответ
  blocks.push({ kind: 'heading', level: 3, text: '2. Основной развёрнутый ответ' });
  for (const p of a.detailedParagraphs) {
    blocks.push({ kind: 'paragraph', text: p, tag: a.primaryTag });
  }

  // 3. Определения и термины
  if (a.definitions.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '3. Определения и термины' });
    blocks.push({ kind: 'definition_list', items: a.definitions });
  }

  // 4. Принцип работы
  if (a.workingPrinciple.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '4. Принцип работы (по шагам)' });
    blocks.push({ kind: 'list', ordered: true, items: a.workingPrinciple });
  }

  // 5. Структура / состав
  if (a.structureItems.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '5. Структура и состав' });
    blocks.push({ kind: 'list', ordered: false, items: a.structureItems });
  }

  // 6. Формулы и расчёты
  if (a.formulas.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '6. Формулы и расчёты' });
    for (const f of a.formulas) blocks.push({ kind: 'formula', item: f });
  }

  // 7. Схемы, рисунки, графики и таблицы (сразу inline, в точном порядке)
  if (a.visualRefs.length > 0 || a.tables.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '7. Схемы, рисунки и таблицы' });
    for (const ref of a.visualRefs) blocks.push({ kind: 'visual', ref });
    for (const t of a.tables) blocks.push({ kind: 'table', item: t });
  }

  // 8. Практические примеры
  if (a.practicalExamples.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '8. Практические примеры' });
    blocks.push({ kind: 'list', ordered: false, items: a.practicalExamples });
  }

  // 9. Важные технические особенности
  if (a.technicalFeatures.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '9. Важные технические особенности' });
    blocks.push({ kind: 'list', ordered: false, items: a.technicalFeatures });
  }

  // 10. Типичные ошибки и что не перепутать
  if (a.commonMistakes.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '10. Типичные ошибки и что не перепутать' });
    blocks.push({ kind: 'list', ordered: false, items: a.commonMistakes });
  }

  // 11. Итоговый вывод
  blocks.push({ kind: 'callout', tone: 'conclusion', title: '11. Итоговый вывод', text: a.conclusion });

  // 12. Краткий вариант для экзамена
  blocks.push({ kind: 'callout', tone: 'pitch', title: '12. Краткий вариант для ответа на экзамене', text: a.examShortPitch });

  // 13. Возможные дополнительные вопросы преподавателя
  if (a.followUpQuestions.length > 0) {
    blocks.push({ kind: 'heading', level: 3, text: '13. Возможные дополнительные вопросы преподавателя' });
    blocks.push({ kind: 'qa_list', items: a.followUpQuestions });
  }

  return blocks;
}
