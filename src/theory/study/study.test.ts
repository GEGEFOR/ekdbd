import assert from 'node:assert/strict';
import test from 'node:test';
import { MERGED_KNOWLEDGE_BASE } from '../data';
import {
  buildQuizQuestionPool,
  classifyReviewBucket,
  computeStudySummary,
  computeWeakSpots,
  createEmptyStudyState,
  generateActiveRecallItems,
  generateFlashcardsFromKB,
  generateMiniQuiz,
  gradeQuizQuestion,
  loadStudyState,
  previewNextInterval,
  saveStudyState,
  scheduleReview,
  STUDY_STORAGE_KEY,
} from './index';
import { FlashcardType, QuizQuestionType } from './types';

test('SM-2 schedules intervals across all 4 ratings and tracks lapses', () => {
  const now = new Date('2026-01-10T10:00:00.000Z');
  const meta = { itemId: 'c1', topicId: 't1', subtopicId: 's1' };

  assert.equal(classifyReviewBucket(undefined, now), null);

  const firstGood = scheduleReview(undefined, meta, 'good', now);
  assert.equal(firstGood.reps, 1);
  assert.equal(firstGood.intervalDays, 2);
  assert.equal(firstGood.lapses, 0);
  assert.equal(classifyReviewBucket(firstGood, now), 'upcoming');

  const secondGood = scheduleReview(firstGood, meta, 'good', now);
  assert.equal(secondGood.reps, 2);
  assert.equal(secondGood.intervalDays, 5);
  assert.equal(classifyReviewBucket(secondGood, now), 'mastered');

  const lapsed = scheduleReview(secondGood, meta, 'again', now);
  assert.equal(lapsed.reps, 0);
  assert.equal(lapsed.intervalDays, 0);
  assert.equal(lapsed.lapses, 1);
  assert.equal(classifyReviewBucket(lapsed, now), 'attention');
  assert.equal(previewNextInterval(secondGood, meta, 'again', now), 'через 10 мин');

  const hardFirst = scheduleReview(undefined, meta, 'hard', now);
  assert.equal(hardFirst.intervalDays, 1);
  const easyFirst = scheduleReview(undefined, meta, 'easy', now);
  assert.equal(easyFirst.intervalDays, 4);
  assert.ok(easyFirst.easeFactor > hardFirst.easeFactor);

  // Due check after 5 days on firstGood
  const later = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  assert.equal(classifyReviewBucket(firstGood, later), 'due');
});

test('generateFlashcardsFromKB covers all 7 types with unique IDs and real KB references', () => {
  const cards = generateFlashcardsFromKB(MERGED_KNOWLEDGE_BASE);
  assert.ok(cards.length >= 60, `Expected at least 60 cards, got ${cards.length}`);

  const ids = new Set<string>();
  const typesFound = new Set<FlashcardType>();
  const validBlockIds = new Set<string>();

  for (const t of MERGED_KNOWLEDGE_BASE.topics) {
    for (const s of t.subtopics) {
      for (const b of s.blocks) validBlockIds.add(b.id);
    }
  }

  for (const card of cards) {
    assert.ok(!ids.has(card.id), `Duplicate card id: ${card.id}`);
    ids.add(card.id);
    typesFound.add(card.type);
    assert.ok(validBlockIds.has(card.blockId), `Missing blockId ${card.blockId}`);
    assert.ok(card.prompt.trim().length > 0);
    assert.ok(card.answer.trim().length > 0);

    // Excluded textbook lists must never become flashcards
    assert.ok(!card.prompt.toLowerCase().includes('контрольные вопросы'));
    assert.ok(!card.prompt.toLowerCase().includes('список литературы'));

    if (card.type === 'diagram') {
      assert.ok(
        card.imageUrl && card.imageUrl.startsWith('/assets/pdf-diagrams/'),
        `Diagram card ${card.id} should reference real cropped diagram image`
      );
    }
  }

  const required: FlashcardType[] = [
    'definition',
    'reverse',
    'classification',
    'comparison',
    'sequence',
    'cloze',
    'diagram',
  ];
  for (const req of required) {
    assert.ok(typesFound.has(req), `Missing flashcard type: ${req}`);
  }
});

test('quiz pool supports all 7 question types and grading works accurately', () => {
  const pool = buildQuizQuestionPool(MERGED_KNOWLEDGE_BASE);
  const foundTypes = new Set<QuizQuestionType>(pool.map((q) => q.type));
  const expectedTypes: QuizQuestionType[] = [
    'single',
    'multiple',
    'matching',
    'sequence',
    'cloze',
    'short',
    'open',
  ];
  for (const t of expectedTypes) {
    assert.ok(foundTypes.has(t), `Missing quiz question type: ${t}`);
  }

  const single = pool.find((q) => q.type === 'single')!;
  assert.equal(
    gradeQuizQuestion(single, { type: 'single', selectedIndex: single.correctOptionIndex! }).correct,
    true
  );
  assert.equal(
    gradeQuizQuestion(single, {
      type: 'single',
      selectedIndex: ((single.correctOptionIndex ?? 0) + 1) % (single.options?.length ?? 2),
    }).correct,
    false
  );

  const multiple = pool.find((q) => q.type === 'multiple')!;
  assert.equal(
    gradeQuizQuestion(multiple, {
      type: 'multiple',
      selectedIndices: [...(multiple.correctOptionIndices ?? [])],
    }).correct,
    true
  );
  assert.equal(
    gradeQuizQuestion(multiple, { type: 'multiple', selectedIndices: [] }).correct,
    false
  );

  const matching = pool.find((q) => q.type === 'matching')!;
  const rightAssignments: Record<string, string> = {};
  matching.matchingPairs?.forEach((p) => {
    rightAssignments[p.id] = p.right;
  });
  assert.equal(
    gradeQuizQuestion(matching, { type: 'matching', assignments: rightAssignments }).correct,
    true
  );

  const sequence = pool.find((q) => q.type === 'sequence')!;
  assert.equal(
    gradeQuizQuestion(sequence, {
      type: 'sequence',
      orderedItems: [...(sequence.correctSequence ?? [])],
    }).correct,
    true
  );

  const cloze = pool.find((q) => q.type === 'cloze')!;
  assert.equal(
    gradeQuizQuestion(cloze, { type: 'cloze', text: cloze.correctText ?? '' }).correct,
    true
  );

  const recall = generateActiveRecallItems(MERGED_KNOWLEDGE_BASE);
  assert.ok(recall.length >= 25);

  const emptyState = createEmptyStudyState();
  const subQuiz = generateMiniQuiz(MERGED_KNOWLEDGE_BASE, emptyState, {
    scope: 'topic',
    topicId: MERGED_KNOWLEDGE_BASE.topics[1].id,
    questionCount: 5,
  });
  assert.ok(subQuiz.questions.length > 0 && subQuiz.questions.length <= 5);

  // Mistakes scope returns only recorded mistake keys
  const withMistake = { ...emptyState, mistakeKeys: [single.key] };
  const mistakeQuiz = generateMiniQuiz(MERGED_KNOWLEDGE_BASE, withMistake, {
    scope: 'mistakes',
    questionCount: 5,
  });
  assert.equal(mistakeQuiz.questions.length, 1);
  assert.equal(mistakeQuiz.questions[0].key, single.key);
});

test('analytics remain honest: unvisited topics are never weak spots', () => {
  const cards = generateFlashcardsFromKB(MERGED_KNOWLEDGE_BASE);
  const empty = createEmptyStudyState();
  const summary = computeStudySummary(MERGED_KNOWLEDGE_BASE, cards, empty, [], []);

  assert.equal(summary.hasSufficientData, false);
  assert.equal(summary.quizAccuracyPercent, null);
  assert.equal(summary.weakSpots.length, 0);
  assert.equal(summary.reviewedCards, 0);

  // Even after reading a subtopic page without answering, it is NOT a weak spot
  const visitedOnly = computeWeakSpots(MERGED_KNOWLEDGE_BASE, cards, empty);
  assert.equal(visitedOnly.length, 0);

  // Recording a real lapse or quiz mistake creates a weak spot
  const targetCard = cards[0];
  const lapsedReview = scheduleReview(undefined, {
    itemId: targetCard.id,
    topicId: targetCard.topicId,
    subtopicId: targetCard.subtopicId,
  }, 'again');

  const withData = {
    ...empty,
    reviews: { [targetCard.id]: lapsedReview },
    mistakeKeys: [`single:${targetCard.blockId}`],
    quizAttempts: [
      {
        id: 'att-1',
        timestamp: new Date().toISOString(),
        scope: 'all' as const,
        scopeLabel: 'По всем главам',
        totalQuestions: 2,
        correctCount: 1,
        incorrectKeys: [`single:${targetCard.blockId}`],
        subtopicIds: [targetCard.subtopicId],
        results: [
          {
            questionKey: `single:${targetCard.blockId}`,
            topicId: targetCard.topicId,
            subtopicId: targetCard.subtopicId,
            blockId: targetCard.blockId,
            type: 'single' as const,
            prompt: 'test',
            correct: false,
            expectedAnswerSummary: 'a',
            userAnswerSummary: 'b',
            explanation: 'exp',
          },
        ],
      },
    ],
  };

  const activeSummary = computeStudySummary(
    MERGED_KNOWLEDGE_BASE,
    cards,
    withData,
    [targetCard.subtopicId],
    [targetCard.subtopicId]
  );
  assert.equal(activeSummary.hasSufficientData, true);
  assert.equal(activeSummary.quizAccuracyPercent, 50);
  assert.ok(activeSummary.weakSpots.length >= 1);
  assert.equal(activeSummary.weakSpots[0].subtopicId, targetCard.subtopicId);
});

test('study state persists cleanly to localStorage', () => {
  const store = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  };
  try {
    const state = createEmptyStudyState();
    state.favoriteCardIds = ['fc-1'];
    state.detailedViewMode = 'scans';
    state.manualReviewSubtopicIds = ['sub-0-1'];
    saveStudyState(state);
    assert.ok(store.has(STUDY_STORAGE_KEY));

    const loaded = loadStudyState();
    assert.deepEqual(loaded.favoriteCardIds, ['fc-1']);
    assert.equal(loaded.detailedViewMode, 'scans');
    assert.deepEqual(loaded.manualReviewSubtopicIds, ['sub-0-1']);
  } finally {
    (globalThis as { window?: unknown }).window = origWindow;
  }
});
