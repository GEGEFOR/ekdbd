export type SourceLabel =
  | 'main_pdf'
  | 'handwritten'
  | 'supplement'
  | 'preferred'
  | 'needs_review';

export type VerificationStatus = 'verified' | 'auto_ocr' | 'needs_review' | 'conflict';

export type RelationType =
  | 'concept_classification'
  | 'process_stages'
  | 'formula_variables'
  | 'method_application'
  | 'theory_diagram'
  | 'comparison'
  | 'prerequisite';

export type SupplementOrigin = 'main_pdf' | 'other_source' | 'ai_generated';

export type BlockType =
  | 'heading'
  | 'paragraph'
  | 'list'
  | 'definition'
  | 'table'
  | 'comparative_table'
  | 'formula'
  | 'diagram'
  | 'image'
  | 'note'
  | 'process';

export interface RevisionEntry {
  id: string;
  timestamp: string;
  author: string;
  summary: string;
  previousText: string;
  newText: string;
}

export interface SourceTrace {
  sourceId: string;
  fileName: string;
  partNumber?: number;
  pageNumber?: number;
  bookPageNumber?: string;
  sourceLabel: SourceLabel;
  originalText?: string;
  ocrText?: string;
  editedText?: string;
  originalImageUrl?: string;
  status: VerificationStatus;
  confidenceNote?: string;
  revisions: RevisionEntry[];
}

export interface VersionDiff {
  id: string;
  field: string;
  changeType: 'addition' | 'clarification' | 'contradiction';
  mainPdfVersion: string;
  handwrittenVersion: string;
  preferredOrigin?: 'main_pdf' | 'handwritten' | 'unresolved';
  teacherNote?: string;
  status: VerificationStatus;
}

export interface TermReference {
  term: string;
  targetTopicId: string;
  targetSubtopicId: string;
  targetBlockId: string;
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  role?: 'input' | 'process' | 'decision' | 'output' | 'storage';
  detail?: string;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  direction?: 'forward' | 'bidirectional' | 'feedback';
  dashed?: boolean;
}

export interface DiagramVersion {
  id: string;
  label: string;
  sourceLabel: SourceLabel;
  isPreferred?: boolean;
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  legend?: string[];
  originalImageUrl?: string;
  originalUnavailableNote?: string;
}

export interface ProcessStep {
  number: number;
  title: string;
  description: string;
  note?: string;
}

export interface BaseBlock {
  id: string;
  type: BlockType;
  anchorLabel?: string;
  keywords?: string[];
  trace: SourceTrace;
  diffs?: VersionDiff[];
}

export interface HeadingBlock extends BaseBlock {
  type: 'heading';
  level: 2 | 3;
  text: string;
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph';
  text: string;
  termLinks?: TermReference[];
}

export interface ListBlock extends BaseBlock {
  type: 'list';
  ordered: boolean;
  title?: string;
  items: string[];
}

export interface DefinitionBlock extends BaseBlock {
  type: 'definition';
  term: string;
  definition: string;
  synonyms?: string[];
  notation?: string;
  sourceNote?: string;
}

export interface TableBlock extends BaseBlock {
  type: 'table' | 'comparative_table';
  caption: string;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface FormulaBlock extends BaseBlock {
  type: 'formula';
  title?: string;
  latex: string;
  description?: string;
  variables: FormulaVariable[];
  conditions?: string;
}

export interface DiagramBlock extends BaseBlock {
  type: 'diagram';
  figureNumber: string;
  title: string;
  caption: string;
  activeVersionId: string;
  versions: DiagramVersion[];
  complexityWarning?: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  figureNumber: string;
  title: string;
  caption: string;
  imageUrl?: string;
  alt: string;
  aspectHint?: 'landscape' | 'portrait' | 'square';
  annotations?: string[];
}

export interface NoteBlock extends BaseBlock {
  type: 'note';
  tone: 'info' | 'warning' | 'exception' | 'review';
  title: string;
  text: string;
}

export interface ProcessBlock extends BaseBlock {
  type: 'process';
  title: string;
  description?: string;
  steps: ProcessStep[];
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | DefinitionBlock
  | TableBlock
  | FormulaBlock
  | DiagramBlock
  | ImageBlock
  | NoteBlock
  | ProcessBlock;

export interface TopicRelation {
  id: string;
  fromTopicId: string;
  fromSubtopicId?: string;
  fromBlockId?: string;
  toTopicId: string;
  toSubtopicId?: string;
  toBlockId?: string;
  type: RelationType;
  reason: string;
}

export interface SupplementalItem {
  id: string;
  topicId: string;
  subtopicId?: string;
  origin: SupplementOrigin;
  originLabel: string;
  title: string;
  content: string;
  confidence: 'confirmed' | 'reference' | 'ai_explanation' | 'needs_review';
  sourceCitation: string;
}

export interface Subtopic {
  id: string;
  number: string;
  title: string;
  summary?: string;
  keyFlow?: string[];
  blocks: ContentBlock[];
}

export interface Topic {
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  isDemo?: boolean;
  subtopics: Subtopic[];
}

export interface SourceDocument {
  id: string;
  title: string;
  fileName: string;
  kind: 'main_pdf' | 'handwritten' | 'exam_questions' | 'supplement';
  priority: number;
  partNumber?: number;
  totalParts?: number;
  pageCount?: number;
  bookPageRange?: string;
  status: 'received_waiting_part' | 'merged_pending_review' | 'processed' | 'pending_upload';
  assetPath?: string;
  uploadedAt?: string;
  notes?: string;
}

export interface ExamAnswerSegment {
  origin: 'main_pdf' | 'handwritten' | 'ai_explanation';
  label: string;
  text: string;
  sourceCitation: string;
}

export interface ExamConnectionStep {
  step: string;
  detail: string;
  targetTopicId?: string;
  targetSubtopicId?: string;
}

export interface ExamSourceScanRef {
  label: string;
  imageUrl: string;
  bookPageNumber?: string;
}

export interface ExamQuestion {
  id: string;
  number: string;
  question: string;
  isDemo?: boolean;
  relatedTopicIds: string[];
  relatedSubtopicIds: string[];
  sufficiency: 'complete' | 'partial' | 'missing_sources' | 'awaiting_pdf';
  gaps: string[];
  requiredTerms: string[];
  requiredDiagrams: string[];
  detailedExplanation?: string;
  connectionChain?: ExamConnectionStep[];
  sourceScans?: ExamSourceScanRef[];
  answerSegments: ExamAnswerSegment[];
}

export interface ContinuityCheckReport {
  partsCombined: number;
  totalPagesProcessed: number;
  discoveredTopicsCount: number;
  transferredDiagramsCount: number;
  transferredTablesCount: number;
  lowConfidenceFragments: string[];
  pagesNeedingReview: string[];
  missingOrDuplicateNotes: string[];
  continuityStatus: 'waiting_for_part_2' | 'pending_verification' | 'verified';
}

export interface TheoryKnowledgeBase {
  subject: {
    id: string;
    title: string;
    subtitle: string;
    isStructureFinalized: boolean;
    activeNotice: string;
  };
  sources: SourceDocument[];
  topics: Topic[];
  relations: TopicRelation[];
  supplements: SupplementalItem[];
  examQuestions: ExamQuestion[];
  report: ContinuityCheckReport;
  updatedAt: string;
}

export interface TheoryStorageAdapter {
  load(): TheoryKnowledgeBase | null;
  save(data: TheoryKnowledgeBase): void;
  clear(): void;
}

export type DetailedViewMode = 'both' | 'text' | 'scans';

export type ExamTicketStatus = 'draft' | 'partial' | 'ready' | 'needs_sources';

export interface ExamTicket {
  id: string;
  number: string;
  title: string;
  questionIds: string[];
  relatedTopicIds: string[];
  relatedSubtopicIds: string[];
  status: ExamTicketStatus;
  notes?: string;
}

