import test from 'node:test';
import assert from 'node:assert/strict';
import { MERGED_KNOWLEDGE_BASE } from '../data';
import { ALL_VISUAL_SPECS } from '../visual';
import {
  buildCanonicalAnswerBlocks,
  EXAM_QUESTIONS_BY_NUMBER,
  getUniqueDuplicateGroups,
  OFFICIAL_EXAM_QUESTIONS,
} from './questionsRegistry';
import { applyExamRating, createEmptyQuestionProgress, getExamMasteryStatus } from './storage';
import {
  computeExamReadiness,
  evaluateSelfCheckResponse,
  generateTrainingTicket,
} from './selfCheck';

test('exact 61 official exam questions with sequential numbering 1..61', () => {
  assert.equal(OFFICIAL_EXAM_QUESTIONS.length, 61);
  for (let i = 1; i <= 61; i++) {
    const q = OFFICIAL_EXAM_QUESTIONS[i - 1];
    assert.equal(q.number, i, `Expected question number ${i}`);
    assert.ok(q.question.trim().length > 5, `Empty question text at #${i}`);
  }
});

test('preserves Q13 verbatim typo ("STM-:") and links to Q40', () => {
  const q13 = EXAM_QUESTIONS_BY_NUMBER.get(13);
  const q40 = EXAM_QUESTIONS_BY_NUMBER.get(40);
  assert.ok(q13 && q40);
  assert.ok(q13.question.startsWith('STM-:'));
  assert.ok(q13.sourceWordingNote && q13.sourceWordingNote.includes('STM-:'));
  assert.ok(q13.relatedQuestionNumbers.includes(40));
  assert.ok(q40.relatedQuestionNumbers.includes(13));
});

test('all duplicate question links are bidirectional and no duplicates are merged away', () => {
  const groups = getUniqueDuplicateGroups();
  assert.ok(groups.length >= 12, `Expected >=12 duplicate groups, got ${groups.length}`);
  for (const g of groups) {
    for (const num of g.numbers) {
      const q = EXAM_QUESTIONS_BY_NUMBER.get(num)!;
      for (const other of g.numbers) {
        if (other === num) continue;
        assert.ok(
          q.duplicateQuestionNumbers.includes(other),
          `Q#${num} missing bidirectional dup link to Q#${other}`
        );
      }
    }
  }
});

test('all referenced subtopicIds and visualSpecIds exist in KB / visual registry', () => {
  const subIds = new Set(MERGED_KNOWLEDGE_BASE.topics.flatMap((t) => t.subtopics.map((s) => s.id)));
  const visIds = new Set(ALL_VISUAL_SPECS.map((v) => v.id));

  for (const q of OFFICIAL_EXAM_QUESTIONS) {
    assert.ok(q.relatedSubtopicIds.length > 0, `Q#${q.number} missing relatedSubtopicIds`);
    for (const sid of q.relatedSubtopicIds) {
      assert.ok(subIds.has(sid), `Q#${q.number} references unknown subtopicId "${sid}"`);
    }
    for (const ref of q.answer.visualRefs) {
      assert.ok(
        visIds.has(ref.visualSpecId),
        `Q#${q.number} references unknown visualSpecId "${ref.visualSpecId}"`
      );
    }
  }
});

test('every canonical full answer preserves inline visual order inside section 7', () => {
  for (const q of OFFICIAL_EXAM_QUESTIONS) {
    assert.ok(q.answer.briefEssence.length > 20, `Q#${q.number} briefEssence too short`);
    assert.ok(q.answer.detailedParagraphs.length > 0, `Q#${q.number} detailedParagraphs empty`);
    assert.ok(q.answer.examShortPitch.length > 30, `Q#${q.number} examShortPitch too short`);
    assert.ok(q.answer.conclusion.length > 15, `Q#${q.number} conclusion too short`);
    assert.ok(q.answer.selfCheckKeywords.length >= 4, `Q#${q.number} needs >=4 selfCheckKeywords`);

    const blocks = buildCanonicalAnswerBlocks(q, 'full');
    const visualBlocks = blocks.filter((b) => b.kind === 'visual');
    assert.equal(
      visualBlocks.length,
      q.answer.visualRefs.length,
      `Q#${q.number} dropped or duplicated visuals in canonical blocks`
    );
    if (visualBlocks.length > 0) {
      const firstVisualIdx = blocks.findIndex((b) => b.kind === 'visual');
      const conclusionIdx = blocks.findIndex(
        (b) => b.kind === 'callout' && b.tone === 'conclusion'
      );
      assert.ok(
        firstVisualIdx < conclusionIdx,
        `Q#${q.number}: visuals must appear inline BEFORE conclusion, not dumped at the end`
      );
    }
  }
});

test('honest mastery: merely opening a question never marks it practiced or confident', () => {
  const opened = { ...createEmptyQuestionProgress(1), openedCount: 5, lastOpenedAt: new Date().toISOString() };
  assert.equal(getExamMasteryStatus(opened), 'not_started');

  const ratedOnce = applyExamRating(opened, 1, 'good');
  assert.equal(getExamMasteryStatus(ratedOnce), 'practiced');

  const ratedTwice = applyExamRating(ratedOnce, 1, 'good');
  assert.equal(getExamMasteryStatus(ratedTwice), 'confident');

  const readiness = computeExamReadiness({
    progressByNumber: { 1: opened, 2: ratedTwice },
    trainingTickets: [],
    updatedAt: new Date().toISOString(),
  });
  assert.equal(readiness.openedOnlyCount, 1);
  assert.equal(readiness.confident, 1);
});

test('training tickets are always explicitly marked non-official and contain unique questions', () => {
  const t = generateTrainingTicket(3, 42);
  assert.equal(t.isOfficial, false);
  assert.ok(t.label.includes('Тренировочный'));
  assert.equal(t.questionNumbers.length, 3);
  assert.equal(new Set(t.questionNumbers).size, 3);
});

test('meaning-based self-check scores relevant responses higher than irrelevant ones', () => {
  const q40 = EXAM_QUESTIONS_BY_NUMBER.get(40)!;
  const weak = evaluateSelfCheckResponse('это какая-то сеть передачи данных', q40);
  const strong = evaluateSelfCheckResponse(
    'STM-1 матрица 9 на 270 байт, всего 2430 байт (19 440 бит) за 125 мкс, скорость 155,52 Мбит/с. Заголовок RSOH, указатель AU-4 PTR, MSOH и полезная нагрузка 261 столбец (2349 байт).',
    q40
  );
  assert.ok(strong.scorePercent >= 75, `Expected strong score >= 75, got ${strong.scorePercent}`);
  assert.ok(strong.scorePercent > weak.scorePercent);
});
