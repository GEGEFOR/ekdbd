import { OFFICIAL_EXAM_QUESTIONS } from './questionsRegistry';
import { getExamMasteryStatus } from './storage';
import {
  ExamPrepState,
  OfficialExamQuestion,
  SelfCheckEvaluation,
  TrainingTicket,
} from './types';

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N},.×+\-/]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic meaning-based self-check comparing a student's free-form response
 * against the key technical concepts of an official exam question.
 */
export function evaluateSelfCheckResponse(
  userText: string,
  question: OfficialExamQuestion
): SelfCheckEvaluation {
  const normalized = normalizeText(userText);
  const keywords = question.answer.selfCheckKeywords;

  if (!normalized || keywords.length === 0) {
    return {
      scorePercent: 0,
      matchedKeywords: [],
      missedKeywords: [...keywords],
      feedback: 'Введите своими словами ключевые тезисы ответа, затем нажмите «Проверить».',
      suggestedRating: 'again',
    };
  }

  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const kw of keywords) {
    const kNorm = normalizeText(kw);
    if (!kNorm) continue;
    const matched = normalized.includes(kNorm);
    if (matched) matchedKeywords.push(kw);
    else missedKeywords.push(kw);
  }

  const total = matchedKeywords.length + missedKeywords.length;
  const scorePercent = total > 0 ? Math.round((matchedKeywords.length / total) * 100) : 0;

  let suggestedRating: SelfCheckEvaluation['suggestedRating'] = 'again';
  let feedback = '';

  if (scorePercent >= 80) {
    suggestedRating = 'easy';
    feedback = 'Отличный ответ: затронуты почти все ключевые понятия и связи.';
  } else if (scorePercent >= 55) {
    suggestedRating = 'good';
    feedback = 'Хорошая база, но стоит уточнить несколько пропущенных деталей ниже.';
  } else if (scorePercent >= 30) {
    suggestedRating = 'hard';
    feedback = 'Смысл уловлен частично — перечитайте разделы 1, 4 и 12, затем повторите.';
  } else {
    suggestedRating = 'again';
    feedback = 'Ключевых понятий пока недостаточно. Откройте краткий вариант ответа и попробуйте снова.';
  }

  return {
    scorePercent,
    matchedKeywords,
    missedKeywords,
    feedback,
    suggestedRating,
  };
}

/**
 * Generates an explicitly-labeled TRAINING ticket (never an official ticket).
 * Picks questions from distinct topic groups when possible to mirror realistic exam coverage.
 */
export function generateTrainingTicket(
  questionsPerTicket: 2 | 3 = 3,
  seed: number = Date.now(),
  pool: OfficialExamQuestion[] = OFFICIAL_EXAM_QUESTIONS
): TrainingTicket {
  const rng = (mod: number, step: number) => Math.abs((seed * 1103515245 + step * 12345) >>> 0) % mod;
  const groups = ['digital', 'pdh', 'sdh', 'wdm_otn'] as const;
  const picked: number[] = [];
  const usedKeys = new Set<string>();

  for (let i = 0; i < groups.length && picked.length < questionsPerTicket; i++) {
    const groupIdx = (rng(groups.length, i + 1) + i) % groups.length;
    const candidates = pool.filter(
      (q) => q.topicGroup === groups[groupIdx] && !usedKeys.has(q.answerKey)
    );
    if (candidates.length === 0) continue;
    const chosen = candidates[rng(candidates.length, i * 17 + 3)];
    picked.push(chosen.number);
    usedKeys.add(chosen.answerKey);
  }

  let guard = 0;
  while (picked.length < questionsPerTicket && guard < 100) {
    guard += 1;
    const chosen = pool[rng(pool.length, guard * 31 + 7)];
    if (!picked.includes(chosen.number)) {
      picked.push(chosen.number);
    }
  }

  return {
    id: `training-${seed}`,
    label: `Тренировочный билет №${String(seed % 900 + 100)}`,
    isOfficial: false,
    questionNumbers: picked.sort((a, b) => a - b),
    createdAt: new Date().toISOString(),
    durationSec: 0,
    prepMinutes: questionsPerTicket === 2 ? 15 : 20,
  };
}

export interface ExamReadinessSummary {
  total: number;
  uniqueTopicsCount: number;
  notStarted: number;
  review: number;
  practiced: number;
  confident: number;
  bookmarked: number;
  openedOnlyCount: number;
  averageSelfCheckScore: number | null;
}

export function computeExamReadiness(state: ExamPrepState): ExamReadinessSummary {
  const uniqueKeys = new Set<string>();
  let notStarted = 0;
  let review = 0;
  let practiced = 0;
  let confident = 0;
  let bookmarked = 0;
  let openedOnlyCount = 0;
  const scores: number[] = [];

  for (const q of OFFICIAL_EXAM_QUESTIONS) {
    uniqueKeys.add(q.answerKey);
    const p = state.progressByNumber[q.number];
    const status = getExamMasteryStatus(p);
    if (status === 'confident') confident += 1;
    else if (status === 'practiced') practiced += 1;
    else if (status === 'review') review += 1;
    else notStarted += 1;

    if (p?.bookmarked) bookmarked += 1;
    if (p && p.openedCount > 0 && p.selfCheckCount === 0 && !p.lastRating) {
      openedOnlyCount += 1;
    }
    if (p?.lastSelfCheckScore !== undefined && p.selfCheckCount > 0) {
      scores.push(p.lastSelfCheckScore);
    }
  }

  const averageSelfCheckScore =
    scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

  return {
    total: OFFICIAL_EXAM_QUESTIONS.length,
    uniqueTopicsCount: uniqueKeys.size,
    notStarted,
    review,
    practiced,
    confident,
    bookmarked,
    openedOnlyCount,
    averageSelfCheckScore,
  };
}
