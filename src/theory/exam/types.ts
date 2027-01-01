export type ExamSourceTag = 'pdf' | 'notes' | 'ai' | 'verify';

export const EXAM_SOURCE_TAG_META: Record<
  ExamSourceTag,
  { label: string; shortLabel: string; className: string }
> = {
  pdf: {
    label: 'Учебный PDF',
    shortLabel: 'PDF',
    className:
      'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]',
  },
  notes: {
    label: 'Конспект',
    shortLabel: 'Конспект',
    className:
      'border-[var(--color-handwritten-line)] bg-[var(--color-handwritten-soft)] text-[var(--color-handwritten)]',
  },
  ai: {
    label: 'Пояснение к ответу',
    shortLabel: 'Пояснение',
    className:
      'border-[var(--color-ai-note-line)] bg-[var(--color-ai-note-soft)] text-[var(--color-ink-secondary)]',
  },
  verify: {
    label: 'Требует проверки',
    shortLabel: 'Проверить',
    className:
      'border-[var(--color-review-line)] bg-[var(--color-review-soft)] text-[var(--color-review)]',
  },
};

export type ExamTopicGroup = 'digital' | 'pdh' | 'sdh' | 'wdm_otn';

export const EXAM_TOPIC_GROUP_LABELS: Record<ExamTopicGroup, string> = {
  digital: 'Основы ЦСП и ИКМ',
  pdh: 'Плезиохронная иерархия PDH',
  sdh: 'Синхронная иерархия SDH',
  wdm_otn: 'ВОСП, WDM / CWDM / DWDM и OTN',
};

export interface ExamFormulaItem {
  title: string;
  latex: string;
  plainText: string;
  explanation: string;
  variables?: Array<{ symbol: string; meaning: string }>;
  example?: string;
}

export interface ExamTableItem {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ExamVisualRef {
  /** Matches VisualExplanationSpec.id from ALL_VISUAL_SPECS */
  visualSpecId: string;
  caption: string;
  /** Real textbook figure/page reference (never fabricated) */
  sourceRef: string;
}

export interface ExamFollowUpQuestion {
  question: string;
  hint: string;
}

export interface ExamSourceRef {
  label: string;
  fileName: string;
  pages?: string;
  tag: ExamSourceTag;
  note?: string;
}

/**
 * Complete 13-part structured exam answer content.
 * Used both for interactive UI rendering and canonical ordered export.
 */
export interface ExamAnswerContent {
  /** 1. Краткая суть */
  briefEssence: string;
  /** 2. Основной развёрнутый ответ */
  detailedParagraphs: string[];
  /** 3. Определения и термины */
  definitions: Array<{ term: string; definition: string }>;
  /** 4. Принцип работы (по шагам) */
  workingPrinciple: string[];
  /** 5. Структура / состав */
  structureItems: string[];
  /** 6. Формулы и расчёты */
  formulas: ExamFormulaItem[];
  /** 7. Схемы, рисунки, графики и таблицы (показываются сразу inline) */
  visualRefs: ExamVisualRef[];
  tables: ExamTableItem[];
  /** 8. Практические примеры */
  practicalExamples: string[];
  /** 9. Важные технические особенности */
  technicalFeatures: string[];
  /** 10. Типичные ошибки и что не перепутать */
  commonMistakes: string[];
  /** 11. Итоговый вывод */
  conclusion: string;
  /** 12. Краткий вариант для быстрого ответа на экзамене */
  examShortPitch: string;
  /** 13. Возможные дополнительные вопросы преподавателя */
  followUpQuestions: ExamFollowUpQuestion[];
  /** Key concepts used for meaning-based self-check rubric */
  selfCheckKeywords: string[];
  /** Ordered sequence exercise steps */
  sequenceSteps?: string[];
  /** Matching exercise pairs */
  matchingPairs?: Array<{ left: string; right: string }>;
  /** Cloze fill-in-the-blank prompt */
  cloze?: { template: string; answer: string; hint: string };
  /** Source provenance references */
  sourceRefs: ExamSourceRef[];
  /** Honest verification notes / gaps */
  gaps: string[];
  /** Primary provenance tag */
  primaryTag: ExamSourceTag;
}

/**
 * Canonical ordered block used identically by UI preview, HTML clipboard copy, and DOCX export.
 * Guarantees exact sequence of text, formulas, tables, and inline images.
 */
export type ExamAnswerBlock =
  | { kind: 'heading'; level: 2 | 3; text: string }
  | { kind: 'paragraph'; text: string; tag?: ExamSourceTag }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'definition_list'; items: Array<{ term: string; definition: string }> }
  | { kind: 'formula'; item: ExamFormulaItem }
  | { kind: 'table'; item: ExamTableItem }
  | { kind: 'visual'; ref: ExamVisualRef }
  | { kind: 'callout'; tone: 'pitch' | 'warning' | 'conclusion' | 'verify'; title: string; text: string }
  | { kind: 'qa_list'; items: ExamFollowUpQuestion[] };

export interface OfficialExamDocumentMeta {
  title: string;
  ministry: string;
  institution: string;
  department: string;
  commission: string;
  subject: string;
  course: string;
  session: string;
  specialty: string;
  cityYear: string;
  teachers: string[];
  sourcePdfPath: string;
  totalQuestions: number;
}

export interface OfficialExamQuestion {
  id: string;
  /** Exact official number 1..61 from the PDF */
  number: number;
  /** Exact verbatim wording from the PDF */
  question: string;
  /** Optional note about exact PDF phrasing (e.g. typo in Q13 "STM-:") */
  sourceWordingNote?: string;
  /** Key pointing to canonical 13-part answer template */
  answerKey: string;
  topicGroup: ExamTopicGroup;
  relatedTopicIds: string[];
  relatedSubtopicIds: string[];
  /** Exact duplicate question numbers (1-based, excluding self) */
  duplicateQuestionNumbers: number[];
  /** Closely related question numbers (1-based, excluding duplicates and self) */
  relatedQuestionNumbers: number[];
  /** Optional duplicate group ID */
  duplicateGroupId?: string;
  /** Resolved full 13-part answer */
  answer: ExamAnswerContent;
}

export type ExamMasteryStatus = 'not_started' | 'review' | 'practiced' | 'confident';

export const EXAM_MASTERY_LABELS: Record<ExamMasteryStatus, string> = {
  not_started: 'Не начато',
  review: 'Нужно повторить',
  practiced: 'В процессе',
  confident: 'Уверенно',
};

export interface ExamQuestionProgress {
  questionNumber: number;
  /** Visited timestamps do NOT grant mastery */
  openedCount: number;
  lastOpenedAt?: string;
  bookmarked: boolean;
  needsReview: boolean;
  selfCheckCount: number;
  lastSelfCheckScore?: number; // 0..100
  lastSelfCheckAt?: string;
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
  nextReviewAt?: string;
  reps: number;
  intervalDays: number;
  easeFactor: number;
  note?: string;
}

export interface TrainingTicket {
  id: string;
  label: string;
  /** Always false — source PDF only has 61 numbered questions, no official tickets */
  isOfficial: false;
  questionNumbers: number[];
  createdAt: string;
  completedAt?: string;
  durationSec: number;
  prepMinutes: number;
}

export interface ExamPrepState {
  progressByNumber: Record<number, ExamQuestionProgress>;
  trainingTickets: TrainingTicket[];
  updatedAt: string;
}

export interface SelfCheckEvaluation {
  scorePercent: number;
  matchedKeywords: string[];
  missedKeywords: string[];
  feedback: string;
  suggestedRating: 'again' | 'hard' | 'good' | 'easy';
}
