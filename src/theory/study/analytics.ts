import { TheoryKnowledgeBase } from '../types';
import { classifyReviewBucket, isDueForReview, isMastered, isNeedsAttention } from './sm2';
import { Flashcard, StudyState, StudySummary, WeakSpotItem } from './types';

/**
 * Честный анализ прогресса и пробелов.
 * Важно: неизученные/неоткрытые темы НИКОГДА не помечаются как слабые места.
 * Пробелы выявляются только по реальным ошибкам в тестах, оценкам «Не вспомнил» / «С трудом»
 * и просроченным активным повторениям.
 */
export function computeWeakSpots(
  kb: TheoryKnowledgeBase,
  cards: Flashcard[],
  studyState: StudyState,
  now: Date = new Date()
): WeakSpotItem[] {
  const cardsBySubtopic = new Map<string, Flashcard[]>();
  for (const card of cards) {
    const list = cardsBySubtopic.get(card.subtopicId) ?? [];
    list.push(card);
    cardsBySubtopic.set(card.subtopicId, list);
  }

  const errorCountBySubtopic = new Map<string, number>();
  for (const attempt of studyState.quizAttempts) {
    for (const res of attempt.results) {
      if (!res.correct) {
        errorCountBySubtopic.set(
          res.subtopicId,
          (errorCountBySubtopic.get(res.subtopicId) ?? 0) + 1
        );
      }
    }
  }

  const recallHardBySubtopic = new Map<string, number>();
  for (const ar of studyState.activeRecallResults) {
    if (ar.rating === 'again' || ar.rating === 'hard') {
      recallHardBySubtopic.set(
        ar.subtopicId,
        (recallHardBySubtopic.get(ar.subtopicId) ?? 0) + 1
      );
    }
  }

  const spots: WeakSpotItem[] = [];

  for (const topic of kb.topics) {
    for (const sub of topic.subtopics) {
      const subCards = cardsBySubtopic.get(sub.id) ?? [];
      let hardOrAgainCount = recallHardBySubtopic.get(sub.id) ?? 0;
      let overdueCount = 0;
      const recommendedCardIds: string[] = [];

      for (const card of subCards) {
        const rev = studyState.reviews[card.id];
        if (!rev || !rev.lastReviewedAt) continue;
        if (isNeedsAttention(rev)) {
          hardOrAgainCount += 1;
          recommendedCardIds.push(card.id);
        }
        if (isDueForReview(rev, now)) {
          overdueCount += 1;
          if (!recommendedCardIds.includes(card.id)) {
            recommendedCardIds.push(card.id);
          }
        }
      }

      const errorCount = errorCountBySubtopic.get(sub.id) ?? 0;
      if (errorCount === 0 && hardOrAgainCount === 0 && overdueCount === 0) {
        continue;
      }

      const reasons: string[] = [];
      if (errorCount > 0) {
        reasons.push(`Ошибок в мини-тестах: ${errorCount}`);
      }
      if (hardOrAgainCount > 0) {
        reasons.push(`Сложно вспомнить: ${hardOrAgainCount}`);
      }
      if (overdueCount > 0) {
        reasons.push(`Ожидают повторения: ${overdueCount}`);
      }

      const severity = errorCount * 3 + hardOrAgainCount * 2 + overdueCount;
      spots.push({
        subtopicId: sub.id,
        topicId: topic.id,
        subtopicNumber: sub.number,
        subtopicTitle: sub.title,
        topicTitle: `${topic.number} ${topic.title}`,
        reasons,
        severity,
        errorCount,
        hardOrAgainCount,
        overdueCount,
        recommendedCardIds: recommendedCardIds.slice(0, 6),
      });
    }
  }

  return spots.sort((a, b) => b.severity - a.severity);
}

export function computeStudySummary(
  kb: TheoryKnowledgeBase,
  cards: Flashcard[],
  studyState: StudyState,
  completedSubtopicIds: string[],
  visitedSubtopicIds: string[],
  now: Date = new Date()
): StudySummary {
  const allSubtopics = kb.topics.flatMap((t) =>
    t.subtopics.map((s) => ({ topic: t, sub: s }))
  );
  const completedSet = new Set(completedSubtopicIds);
  const visitedSet = new Set(visitedSubtopicIds);

  let completedSubtopics = 0;
  let inProgressSubtopics = 0;
  let unopenedSubtopics = 0;

  for (const { sub } of allSubtopics) {
    if (completedSet.has(sub.id)) {
      completedSubtopics += 1;
    } else if (visitedSet.has(sub.id)) {
      inProgressSubtopics += 1;
    } else {
      unopenedSubtopics += 1;
    }
  }

  let reviewedCards = 0;
  let masteredCards = 0;
  let dueCards = 0;
  let attentionCards = 0;
  let upcomingCards = 0;

  const masteredBySubtopic = new Map<string, number>();

  for (const card of cards) {
    const rev = studyState.reviews[card.id];
    const bucket = classifyReviewBucket(rev, now);
    if (!bucket) continue;
    reviewedCards += 1;
    if (bucket === 'mastered') {
      masteredCards += 1;
      masteredBySubtopic.set(card.subtopicId, (masteredBySubtopic.get(card.subtopicId) ?? 0) + 1);
    } else if (bucket === 'due') {
      dueCards += 1;
    } else if (bucket === 'attention') {
      attentionCards += 1;
    } else {
      upcomingCards += 1;
    }
  }

  const totalQuizQuestions = studyState.quizAttempts.reduce((acc, a) => acc + a.totalQuestions, 0);
  const totalQuizCorrect = studyState.quizAttempts.reduce((acc, a) => acc + a.correctCount, 0);
  const quizAccuracyPercent =
    totalQuizQuestions > 0 ? Math.round((totalQuizCorrect / totalQuizQuestions) * 100) : null;

  const weakSpots = computeWeakSpots(kb, cards, studyState, now);

  // Strongest subtopics strictly from mastered cards or 100% quiz accuracy with zero weak signals
  const weakSet = new Set(weakSpots.map((w) => w.subtopicId));
  const strongestSubtopics = allSubtopics
    .map(({ topic, sub }) => {
      const mCount = masteredBySubtopic.get(sub.id) ?? 0;
      const isStrong = mCount > 0 && !weakSet.has(sub.id);
      if (!isStrong) return null;
      return {
        subtopicId: sub.id,
        topicId: topic.id,
        label: `${sub.number} ${sub.title}`,
        scoreLabel: `Закреплено карточек: ${mCount}`,
        mCount,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.mCount - a.mCount)
    .slice(0, 5)
    .map(({ mCount: _, ...rest }) => rest);

  // Also include pure quiz/mastery fallback check
  const masteredCountDirect = cards.filter((c) => isMastered(studyState.reviews[c.id])).length;
  const hasSufficientData =
    reviewedCards > 0 || studyState.quizAttempts.length > 0 || studyState.activeRecallResults.length > 0 || masteredCountDirect > 0;

  return {
    totalSubtopics: allSubtopics.length,
    completedSubtopics,
    inProgressSubtopics,
    unopenedSubtopics,
    totalCards: cards.length,
    reviewedCards,
    masteredCards,
    dueCards,
    attentionCards,
    upcomingCards,
    favoriteCards: studyState.favoriteCardIds.length,
    quizAttemptsCount: studyState.quizAttempts.length,
    quizAccuracyPercent,
    activeRecallCount: studyState.activeRecallResults.length,
    openMistakesCount: studyState.mistakeKeys.length,
    strongestSubtopics,
    weakSpots,
    hasSufficientData,
  };
}
