import { ReviewBucket, ReviewRating, ReviewState } from './types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;

export function createInitialReviewState(
  itemId: string,
  topicId: string,
  subtopicId: string,
  now: Date = new Date()
): ReviewState {
  return {
    itemId,
    topicId,
    subtopicId,
    reps: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE,
    lapses: 0,
    nextReviewAt: now.toISOString(),
    history: [],
  };
}

/**
 * Адаптированный алгоритм интервального повторения SM-2 для 4 оценок:
 * again (Не вспомнил), hard (С трудом), good (Правильно), easy (Уверенно).
 */
export function scheduleReview(
  current: ReviewState | undefined,
  meta: { itemId: string; topicId: string; subtopicId: string },
  rating: ReviewRating,
  now: Date = new Date()
): ReviewState {
  const base = current ?? createInitialReviewState(meta.itemId, meta.topicId, meta.subtopicId, now);
  let reps = base.reps;
  let intervalDays = base.intervalDays;
  let easeFactor = base.easeFactor;
  let lapses = base.lapses;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0; // Повторить сегодня (через 10 минут)
    easeFactor = Math.max(MIN_EASE, Number((easeFactor - 0.2).toFixed(2)));
    lapses += 1;
  } else if (rating === 'hard') {
    if (reps === 0) {
      intervalDays = 1;
      reps = 1;
    } else if (reps === 1) {
      intervalDays = 2;
      reps = 2;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * 1.2));
      reps += 1;
    }
    easeFactor = Math.max(MIN_EASE, Number((easeFactor - 0.15).toFixed(2)));
  } else if (rating === 'good') {
    if (reps === 0) {
      intervalDays = 2;
    } else if (reps === 1) {
      intervalDays = 5;
    } else {
      intervalDays = Math.max(3, Math.round(intervalDays * easeFactor));
    }
    reps += 1;
  } else {
    // easy
    if (reps === 0) {
      intervalDays = 4;
    } else if (reps === 1) {
      intervalDays = 8;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    reps += 1;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
  }

  const nextMs =
    rating === 'again'
      ? now.getTime() + 10 * 60 * 1000
      : now.getTime() + intervalDays * MS_PER_DAY;

  return {
    itemId: base.itemId,
    topicId: meta.topicId,
    subtopicId: meta.subtopicId,
    reps,
    intervalDays,
    easeFactor,
    lapses,
    lastRating: rating,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: new Date(nextMs).toISOString(),
    history: [...base.history.slice(-19), { at: now.toISOString(), rating }],
  };
}

export function previewNextInterval(
  current: ReviewState | undefined,
  meta: { itemId: string; topicId: string; subtopicId: string },
  rating: ReviewRating,
  now: Date = new Date()
): string {
  const next = scheduleReview(current, meta, rating, now);
  if (rating === 'again') return 'через 10 мин';
  return formatIntervalRu(next.intervalDays);
}

export function formatIntervalRu(days: number): string {
  if (days <= 0) return 'сегодня';
  if (days === 1) return 'через 1 день';
  const mod10 = days % 10;
  const mod100 = days % 100;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
    return `через ${days} дня`;
  }
  return `через ${days} дн.`;
}

export function isDueForReview(state: ReviewState | undefined, now: Date = new Date()): boolean {
  if (!state) return false;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}

export function isNeedsAttention(state: ReviewState | undefined): boolean {
  if (!state) return false;
  return state.lastRating === 'again' || state.lastRating === 'hard' || state.lapses > 0;
}

export function isMastered(state: ReviewState | undefined): boolean {
  if (!state) return false;
  return (
    state.reps >= 2 &&
    state.intervalDays >= 4 &&
    state.lastRating !== 'again' &&
    state.lastRating !== 'hard'
  );
}

/**
 * Классифицирует карточку с реальной историей повторений по одной из 4 корзин.
 * Карточки без истории повторений возвращают null — простое открытие страницы не считается изучением.
 */
export function classifyReviewBucket(
  state: ReviewState | undefined,
  now: Date = new Date()
): ReviewBucket | null {
  if (!state || !state.lastReviewedAt) return null;
  if (state.lastRating === 'again' || (state.lapses > 0 && state.reps < 2)) {
    return 'attention';
  }
  if (isDueForReview(state, now)) {
    return 'due';
  }
  if (isMastered(state)) {
    return 'mastered';
  }
  return 'upcoming';
}

export function formatRelativeDueRu(nextReviewAt: string, now: Date = new Date()): string {
  const diffMs = new Date(nextReviewAt).getTime() - now.getTime();
  if (diffMs <= 0) return 'Пора повторить';
  const diffHours = Math.round(diffMs / (60 * 60 * 1000));
  if (diffHours < 1) return 'Менее чем через час';
  if (diffHours < 24) return `Через ${diffHours} ч.`;
  const diffDays = Math.ceil(diffMs / MS_PER_DAY);
  return formatIntervalRu(diffDays);
}
