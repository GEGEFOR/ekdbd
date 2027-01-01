import { ExamMasteryStatus, ExamPrepState, ExamQuestionProgress } from './types';

export const EXAM_PREP_STORAGE_KEY = 'ryoku.exam.prep.v1';

export function createEmptyExamPrepState(): ExamPrepState {
  return {
    progressByNumber: {},
    trainingTickets: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyQuestionProgress(questionNumber: number): ExamQuestionProgress {
  return {
    questionNumber,
    openedCount: 0,
    bookmarked: false,
    needsReview: false,
    selfCheckCount: 0,
    reps: 0,
    intervalDays: 0,
    easeFactor: 2.5,
  };
}

export function loadExamPrepState(): ExamPrepState {
  if (typeof window === 'undefined') return createEmptyExamPrepState();
  try {
    const raw = window.localStorage.getItem(EXAM_PREP_STORAGE_KEY);
    if (!raw) return createEmptyExamPrepState();
    const parsed = JSON.parse(raw) as Partial<ExamPrepState>;
    return {
      progressByNumber:
        parsed.progressByNumber && typeof parsed.progressByNumber === 'object'
          ? parsed.progressByNumber
          : {},
      trainingTickets: Array.isArray(parsed.trainingTickets) ? parsed.trainingTickets : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createEmptyExamPrepState();
  }
}

export function saveExamPrepState(state: ExamPrepState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EXAM_PREP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Honest mastery calculation:
 * Merely opening a question NEVER makes it "practiced" or "confident".
 * Mastery requires active self-check or spaced repetition rating.
 */
export function getExamMasteryStatus(progress?: ExamQuestionProgress): ExamMasteryStatus {
  if (!progress) return 'not_started';
  if (progress.needsReview || progress.lastRating === 'again') return 'review';
  if (
    progress.reps >= 2 &&
    (progress.lastRating === 'good' || progress.lastRating === 'easy') &&
    (progress.lastSelfCheckScore === undefined || progress.lastSelfCheckScore >= 70)
  ) {
    return 'confident';
  }
  if (progress.selfCheckCount > 0 || progress.lastRating !== undefined) {
    return 'practiced';
  }
  return 'not_started';
}

/**
 * Updates SM-2 spaced repetition state for an official exam question.
 */
export function applyExamRating(
  prev: ExamQuestionProgress | undefined,
  questionNumber: number,
  rating: 'again' | 'hard' | 'good' | 'easy',
  now: Date = new Date()
): ExamQuestionProgress {
  const base = prev ?? createEmptyQuestionProgress(questionNumber);
  let reps = base.reps;
  let intervalDays = base.intervalDays;
  let easeFactor = base.easeFactor;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, +(easeFactor - 0.2).toFixed(2));
  } else if (rating === 'hard') {
    reps = Math.max(1, reps);
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
    easeFactor = Math.max(1.3, +(easeFactor - 0.15).toFixed(2));
  } else if (rating === 'good') {
    reps += 1;
    intervalDays = reps === 1 ? 1 : reps === 2 ? 4 : Math.round((intervalDays || 4) * easeFactor);
  } else {
    reps += 1;
    intervalDays = reps === 1 ? 3 : Math.round((intervalDays || 4) * easeFactor * 1.3);
    easeFactor = +(easeFactor + 0.15).toFixed(2);
  }

  const nextDate = new Date(now.getTime() + Math.max(0.25, intervalDays) * 24 * 60 * 60 * 1000);

  return {
    ...base,
    reps,
    intervalDays,
    easeFactor,
    lastRating: rating,
    needsReview: rating === 'again' || rating === 'hard',
    nextReviewAt: nextDate.toISOString(),
  };
}
