import { MERGED_KNOWLEDGE_BASE } from '../data';
import { ContentBlock, Subtopic, SupplementalItem } from '../types';
import { ExamSourceTag, OfficialExamQuestion } from './types';

export interface NotesBridgeItem {
  id: string;
  kind: 'heading' | 'paragraph' | 'list' | 'definition' | 'note' | 'process' | 'table' | 'formula' | 'supplement';
  title?: string;
  text?: string;
  items?: string[];
  ordered?: boolean;
  tone?: 'info' | 'warning' | 'exception' | 'review';
  steps?: Array<{ number: number; title: string; description: string; note?: string }>;
  headers?: string[];
  rows?: string[][];
  latex?: string;
  variables?: Array<{ symbol: string; meaning: string; unit?: string }>;
  citation: string;
  tag: ExamSourceTag;
}

export interface ExpandedNotesSection {
  subtopicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  summary?: string;
  keyFlow?: string[];
  items: NotesBridgeItem[];
}

const SUBTOPIC_BY_ID = new Map<string, Subtopic>();
for (const topic of MERGED_KNOWLEDGE_BASE.topics) {
  for (const sub of topic.subtopics) {
    SUBTOPIC_BY_ID.set(sub.id, sub);
  }
}

const SUPPLEMENTS_BY_SUBTOPIC = new Map<string, SupplementalItem[]>();
for (const sup of MERGED_KNOWLEDGE_BASE.supplements) {
  if (!sup.subtopicId) continue;
  const list = SUPPLEMENTS_BY_SUBTOPIC.get(sup.subtopicId) ?? [];
  list.push(sup);
  SUPPLEMENTS_BY_SUBTOPIC.set(sup.subtopicId, list);
}

function blockCitation(b: ContentBlock): string {
  const parts: string[] = [];
  if (b.trace.partNumber) parts.push(`ч.${b.trace.partNumber}`);
  if (b.trace.pageNumber) parts.push(`PDF стр. ${b.trace.pageNumber}`);
  if (b.trace.bookPageNumber) parts.push(`книга стр. ${b.trace.bookPageNumber}`);
  return parts.length > 0 ? parts.join(', ') : b.trace.fileName;
}

function blockTag(b: ContentBlock): ExamSourceTag {
  if (b.trace.status === 'needs_review' || b.trace.status === 'conflict') return 'verify';
  if (b.trace.sourceLabel === 'supplement') return 'ai';
  if (b.trace.sourceLabel === 'handwritten') return 'notes';
  return 'pdf';
}

function supplementTag(s: SupplementalItem): ExamSourceTag {
  if (s.confidence === 'needs_review') return 'verify';
  if (s.origin === 'ai_generated') return 'ai';
  return 'pdf';
}

/**
 * Pulls full textbook prose, definitions, callouts, formulas, tables, process steps,
 * and concrete supplement analogies from MERGED_KNOWLEDGE_BASE for an exam question's
 * linked subtopics. Skips image/diagram blocks because those are rendered inline in section 7.
 */
export function getExpandedNotesForQuestion(
  q: OfficialExamQuestion,
  options?: { maxSubtopics?: number }
): ExpandedNotesSection[] {
  const maxSubtopics = options?.maxSubtopics ?? 2;
  const subtopicIds = q.relatedSubtopicIds.slice(0, maxSubtopics);
  const existingTableCaptions = new Set(
    q.answer.tables.map((t) => t.caption.trim().toLowerCase())
  );
  const sections: ExpandedNotesSection[] = [];

  for (const subId of subtopicIds) {
    const sub = SUBTOPIC_BY_ID.get(subId);
    if (!sub) continue;

    const items: NotesBridgeItem[] = [];

    for (const blk of sub.blocks) {
      if (blk.type === 'diagram' || blk.type === 'image') {
        continue; // Diagrams are already rendered inline in canonical section 7
      }
      const citation = blockCitation(blk);
      const tag = blockTag(blk);

      if (blk.type === 'heading') {
        items.push({ id: blk.id, kind: 'heading', text: blk.text, citation, tag });
      } else if (blk.type === 'paragraph') {
        items.push({ id: blk.id, kind: 'paragraph', text: blk.text, citation, tag });
      } else if (blk.type === 'list') {
        items.push({
          id: blk.id,
          kind: 'list',
          title: blk.title,
          ordered: blk.ordered,
          items: blk.items,
          citation,
          tag,
        });
      } else if (blk.type === 'definition') {
        items.push({
          id: blk.id,
          kind: 'definition',
          title: blk.term,
          text: blk.definition,
          citation,
          tag,
        });
      } else if (blk.type === 'note') {
        items.push({
          id: blk.id,
          kind: 'note',
          title: blk.title,
          text: blk.text,
          tone: blk.tone,
          citation,
          tag,
        });
      } else if (blk.type === 'process') {
        items.push({
          id: blk.id,
          kind: 'process',
          title: blk.title,
          text: blk.description,
          steps: blk.steps,
          citation,
          tag,
        });
      } else if (blk.type === 'formula') {
        items.push({
          id: blk.id,
          kind: 'formula',
          title: blk.title ?? 'Формула из конспекта',
          latex: blk.latex,
          text: blk.description,
          variables: blk.variables,
          citation,
          tag,
        });
      } else if (blk.type === 'table' || blk.type === 'comparative_table') {
        if (existingTableCaptions.has(blk.caption.trim().toLowerCase())) continue;
        items.push({
          id: blk.id,
          kind: 'table',
          title: blk.caption,
          headers: blk.headers,
          rows: blk.rows,
          citation,
          tag,
        });
      }
    }

    // Append practical analogies & expanded explanations from supplements
    const sups = SUPPLEMENTS_BY_SUBTOPIC.get(subId) ?? [];
    for (const sup of sups) {
      items.push({
        id: sup.id,
        kind: 'supplement',
        title: sup.title,
        text: sup.content,
        citation: sup.sourceCitation,
        tag: supplementTag(sup),
      });
    }

    if (items.length > 0 || (sub.keyFlow && sub.keyFlow.length > 0)) {
      sections.push({
        subtopicId: sub.id,
        subtopicNumber: sub.number,
        subtopicTitle: sub.title,
        summary: sub.summary,
        keyFlow: sub.keyFlow,
        items,
      });
    }
  }

  return sections;
}

/**
 * Counts how many textbook note blocks are linked to a given exam question.
 */
export function countExpandedNoteBlocks(q: OfficialExamQuestion): number {
  return getExpandedNotesForQuestion(q).reduce((sum, s) => sum + s.items.length, 0);
}
