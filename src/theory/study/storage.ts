import { StudyState } from './types';

export const STUDY_STORAGE_KEY = 'ryoku.study.state.v1';

export function createEmptyStudyState(): StudyState {
  return {
    reviews: {},
    favoriteCardIds: [],
    manualReviewSubtopicIds: [],
    quizAttempts: [],
    activeRecallResults: [],
    mistakeKeys: [],
    detailedViewMode: 'both',
    updatedAt: new Date().toISOString(),
  };
}

export function loadStudyState(): StudyState {
  if (typeof window === 'undefined') return createEmptyStudyState();
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEY);
    if (!raw) return createEmptyStudyState();
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    const detailedViewMode =
      parsed.detailedViewMode === 'text' || parsed.detailedViewMode === 'scans'
        ? parsed.detailedViewMode
        : 'both';
    return {
      reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
      favoriteCardIds: Array.isArray(parsed.favoriteCardIds) ? parsed.favoriteCardIds : [],
      manualReviewSubtopicIds: Array.isArray(parsed.manualReviewSubtopicIds)
        ? parsed.manualReviewSubtopicIds
        : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
      activeRecallResults: Array.isArray(parsed.activeRecallResults)
        ? parsed.activeRecallResults
        : [],
      mistakeKeys: Array.isArray(parsed.mistakeKeys) ? parsed.mistakeKeys : [],
      detailedViewMode,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createEmptyStudyState();
  }
}

export function saveStudyState(state: StudyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearStudyState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STUDY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
