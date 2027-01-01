import { DetailedViewMode } from '../types';

export type FlashcardType =
  | 'definition'
  | 'reverse'
  | 'classification'
  | 'comparison'
  | 'sequence'
  | 'cloze'
  | 'diagram';

export const FLASHCARD_TYPE_LABELS: Record<FlashcardType, string> = {
  definition: 'Определение',
  reverse: 'Обратное воспроизведение',
  classification: 'Классификация',
  comparison: 'Сравнение',
  sequence: 'Последовательность',
  cloze: 'Заполнение пропусков',
  diagram: 'Вопрос по схеме',
};

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export const REVIEW_RATING_LABELS: Record<ReviewRating, string> = {
  again: 'Не вспомнил',
  hard: 'Вспомнил с трудом',
  good: 'Вспомнил правильно',
  easy: 'Знаю уверенно',
};

export type ReviewBucket = 'due' | 'upcoming' | 'attention' | 'mastered';

export interface Flashcard {
  id: string;
  type: FlashcardType;
  topicId: string;
  topicTitle: string;
  subtopicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  blockId: string;
  bookPageNumber?: string;
  prompt: string;
  answer: string;
  answerItems?: string[];
  hint?: string;
  latex?: string;
  imageUrl?: string;
  imageAlt?: string;
  needsReview?: boolean;
  reviewNote?: string;
}

export interface ReviewState {
  itemId: string;
  subtopicId: string;
  topicId: string;
  reps: number;
  intervalDays: number;
  easeFactor: number;
  lapses: number;
  lastRating?: ReviewRating;
  lastReviewedAt?: string;
  nextReviewAt: string;
  history: Array<{ at: string; rating: ReviewRating }>;
}

export type ActiveRecallKind =
  | 'definition'
  | 'features'
  | 'process'
  | 'comparison'
  | 'formula';

export interface ActiveRecallItem {
  id: string;
  kind: ActiveRecallKind;
  kindLabel: string;
  topicId: string;
  subtopicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  blockId: string;
  prompt: string;
  referenceAnswer: string;
  keyPoints: string[];
  latex?: string;
  needsReview?: boolean;
}

export type QuizScope = 'subtopic' | 'topic' | 'multi' | 'all' | 'mistakes';

export type QuizQuestionType =
  | 'single'
  | 'multiple'
  | 'matching'
  | 'sequence'
  | 'cloze'
  | 'short'
  | 'open';

export const QUIZ_QUESTION_TYPE_LABELS: Record<QuizQuestionType, string> = {
  single: 'Один правильный ответ',
  multiple: 'Несколько ответов',
  matching: 'Соответствие',
  sequence: 'Последовательность',
  cloze: 'Пропуск в определении',
  short: 'Краткий ответ',
  open: 'Развёрнутый ответ (самопроверка)',
};

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  key: string; // stable identity bound to block + type for tracking mistakes
  type: QuizQuestionType;
  topicId: string;
  subtopicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  blockId: string;
  prompt: string;
  explanation: string;
  options?: string[];
  correctOptionIndex?: number;
  correctOptionIndices?: number[];
  matchingPairs?: MatchingPair[];
  matchingRightOptions?: string[];
  sequenceItems?: string[]; // shuffled display order
  correctSequence?: string[];
  clozeTemplate?: string;
  correctText?: string;
  acceptedTerms?: string[];
  keyPoints?: string[];
  latex?: string;
  needsReview?: boolean;
}

export type QuizUserAnswer =
  | { type: 'single'; selectedIndex: number | null }
  | { type: 'multiple'; selectedIndices: number[] }
  | { type: 'matching'; assignments: Record<string, string> }
  | { type: 'sequence'; orderedItems: string[] }
  | { type: 'cloze'; text: string }
  | { type: 'short'; text: string }
  | { type: 'open'; text: string; selfPassed: boolean | null };

export interface QuizAnswerResult {
  questionKey: string;
  correct: boolean;
  partial?: boolean;
  feedback: string;
  userAnswerSummary: string;
  expectedAnswerSummary: string;
}

export interface QuizAttempt {
  id: string;
  timestamp: string;
  scope: QuizScope;
  scopeLabel: string;
  totalQuestions: number;
  correctCount: number;
  incorrectKeys: string[];
  subtopicIds: string[];
  results: Array<{
    questionKey: string;
    topicId: string;
    subtopicId: string;
    blockId: string;
    type: QuizQuestionType;
    prompt: string;
    correct: boolean;
    expectedAnswerSummary: string;
    userAnswerSummary: string;
    explanation: string;
  }>;
}

export interface ActiveRecallResult {
  itemId: string;
  subtopicId: string;
  topicId: string;
  rating: ReviewRating;
  timestamp: string;
}

export interface StudyState {
  reviews: Record<string, ReviewState>;
  favoriteCardIds: string[];
  manualReviewSubtopicIds: string[];
  quizAttempts: QuizAttempt[];
  activeRecallResults: ActiveRecallResult[];
  mistakeKeys: string[];
  detailedViewMode: DetailedViewMode;
  updatedAt: string;
}

export interface WeakSpotItem {
  subtopicId: string;
  topicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  topicTitle: string;
  reasons: string[];
  severity: number; // higher = needs attention first
  errorCount: number;
  hardOrAgainCount: number;
  overdueCount: number;
  recommendedCardIds: string[];
}

export interface StudySummary {
  totalSubtopics: number;
  completedSubtopics: number;
  inProgressSubtopics: number;
  unopenedSubtopics: number;
  totalCards: number;
  reviewedCards: number;
  masteredCards: number;
  dueCards: number;
  attentionCards: number;
  upcomingCards: number;
  favoriteCards: number;
  quizAttemptsCount: number;
  quizAccuracyPercent: number | null; // null when no attempts yet
  activeRecallCount: number;
  openMistakesCount: number;
  strongestSubtopics: Array<{
    subtopicId: string;
    topicId: string;
    label: string;
    scoreLabel: string;
  }>;
  weakSpots: WeakSpotItem[];
  hasSufficientData: boolean;
}
