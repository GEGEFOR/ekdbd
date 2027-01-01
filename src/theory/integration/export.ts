import { ContentBlock, TheoryKnowledgeBase } from '../types';
import { GlobalSearchContentType, GlobalSearchIndexEntry, NavigationContext } from './contracts';

function mapBlockContentType(type: ContentBlock['type']): GlobalSearchContentType {
  switch (type) {
    case 'definition':
      return 'definition';
    case 'formula':
      return 'formula';
    case 'diagram':
    case 'image':
      return 'diagram';
    case 'table':
    case 'comparative_table':
      return 'table';
    case 'process':
      return 'process';
    case 'list':
      return 'list';
    case 'note':
      return 'note';
    case 'heading':
    case 'paragraph':
    default:
      return 'paragraph';
  }
}

function extractBlockSummary(block: ContentBlock): { title: string; snippet: string } {
  switch (block.type) {
    case 'heading':
      return { title: block.text, snippet: block.text };
    case 'definition':
      return { title: block.term, snippet: block.definition.slice(0, 220) };
    case 'formula':
      return {
        title: block.title ?? 'Формула',
        snippet: `${block.description ?? ''} ${block.latex}`.trim().slice(0, 220),
      };
    case 'diagram':
      return {
        title: `${block.figureNumber}. ${block.title}`,
        snippet: block.caption.slice(0, 220),
      };
    case 'image':
      return {
        title: `${block.figureNumber}. ${block.title}`,
        snippet: block.caption.slice(0, 220),
      };
    case 'table':
    case 'comparative_table':
      return {
        title: block.caption,
        snippet: `${block.headers.join(' · ')}`.slice(0, 220),
      };
    case 'process':
      return {
        title: block.title,
        snippet: (block.description ?? block.steps.map((s) => s.title).join(' → ')).slice(0, 220),
      };
    case 'list':
      return {
        title: block.title ?? 'Перечень',
        snippet: block.items.join('; ').slice(0, 220),
      };
    case 'note':
      return { title: block.title, snippet: block.text.slice(0, 220) };
    case 'paragraph':
    default:
      return {
        title: block.anchorLabel ?? block.text.slice(0, 72),
        snippet: block.text.slice(0, 220),
      };
  }
}

function defaultBuildRoute(
  subjectId: string,
  topicId: string,
  subtopicId?: string,
  blockId?: string
): string {
  const params = new URLSearchParams();
  params.set('topic', topicId);
  if (subtopicId) params.set('subtopic', subtopicId);
  if (blockId) params.set('block', blockId);
  return `/subjects/${subjectId}/theory?${params.toString()}`;
}

/**
 * Формирует нормализованный поисковый индекс предмета для передачи
 * в будущий глобальный поиск основной платформы Ryoku.
 */
export function buildGlobalSearchIndex(
  kb: TheoryKnowledgeBase,
  nav?: Pick<NavigationContext, 'buildRoute'>
): GlobalSearchIndexEntry[] {
  const subjectId = kb.subject.id;
  const routeOf = (topicId: string, subtopicId?: string, blockId?: string) =>
    nav ? nav.buildRoute(topicId, subtopicId, blockId) : defaultBuildRoute(subjectId, topicId, subtopicId, blockId);

  const entries: GlobalSearchIndexEntry[] = [];

  for (const topic of kb.topics) {
    entries.push({
      subjectId,
      topicId: topic.id,
      title: `${topic.number}. ${topic.title}`,
      keywords: [topic.number, topic.title, ...(topic.subtitle ? [topic.subtitle] : [])],
      snippet: (topic.subtitle ?? topic.title).slice(0, 220),
      contentType: 'topic',
      route: routeOf(topic.id),
    });

    for (const subtopic of topic.subtopics) {
      entries.push({
        subjectId,
        topicId: topic.id,
        subtopicId: subtopic.id,
        title: `${subtopic.number} ${subtopic.title}`,
        keywords: [subtopic.number, subtopic.title],
        snippet: (subtopic.summary ?? subtopic.title).slice(0, 220),
        contentType: 'subtopic',
        route: routeOf(topic.id, subtopic.id),
      });

      for (const block of subtopic.blocks) {
        const { title, snippet } = extractBlockSummary(block);
        entries.push({
          subjectId,
          topicId: topic.id,
          subtopicId: subtopic.id,
          blockId: block.id,
          title,
          keywords: block.keywords ?? [],
          snippet,
          contentType: mapBlockContentType(block.type),
          route: routeOf(topic.id, subtopic.id, block.id),
          bookPageNumber: block.trace.bookPageNumber,
          status: block.trace.status,
        });
      }
    }
  }

  for (const q of kb.examQuestions) {
    const firstTopic = q.relatedTopicIds[0] ?? kb.topics[0]?.id ?? '';
    entries.push({
      subjectId,
      topicId: firstTopic,
      subtopicId: q.relatedSubtopicIds[0],
      blockId: q.id,
      title: `Вопрос ${q.number}: ${q.question}`,
      keywords: q.requiredTerms,
      snippet: q.answerSegments.map((s) => s.text).join(' ').slice(0, 220),
      contentType: 'exam_question',
      route: `/subjects/${subjectId}/theory?view=exam&question=${encodeURIComponent(q.id)}`,
    });
  }

  return entries;
}

export function exportKnowledgeBaseJson(kb: TheoryKnowledgeBase): string {
  return JSON.stringify(
    {
      schemaVersion: 'ryoku.theory.v2',
      exportedAt: new Date().toISOString(),
      subject: kb.subject,
      sources: kb.sources,
      report: kb.report,
      topics: kb.topics,
      relations: kb.relations,
      supplements: kb.supplements,
      examQuestions: kb.examQuestions,
    },
    null,
    2
  );
}

export function downloadJsonFile(fileName: string, jsonContent: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
