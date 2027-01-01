import {
  ContentBlock,
  RelationType,
  SourceDocument,
  SourceLabel,
  Subtopic,
  TheoryKnowledgeBase,
  Topic,
  TopicRelation,
  VerificationStatus,
} from './types';

export const RELATION_LABELS: Record<RelationType, string> = {
  concept_classification: 'Понятие и классификация',
  process_stages: 'Процесс и его этапы',
  formula_variables: 'Формула и переменные',
  method_application: 'Метод и применение',
  theory_diagram: 'Положение и схема',
  comparison: 'Сопоставление версий',
  prerequisite: 'Связанная база',
};

export const SOURCE_LABEL_META: Record<SourceLabel, { text: string; toneClass: string }> = {
  main_pdf: {
    text: 'Основной PDF',
    toneClass: 'text-[var(--color-ryoku)]',
  },
  handwritten: {
    text: 'Рукописный конспект',
    toneClass: 'text-[var(--color-handwritten)]',
  },
  supplement: {
    text: 'Дополнение',
    toneClass: 'text-[var(--color-ai-note)]',
  },
  preferred: {
    text: 'Предпочтительный вариант',
    toneClass: 'text-[var(--color-ryoku)] font-semibold',
  },
  needs_review: {
    text: 'Требует проверки',
    toneClass: 'text-[var(--color-review)] font-semibold',
  },
};

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  verified: 'Проверено',
  auto_ocr: 'Распознано автоматически',
  needs_review: 'Требует проверки',
  conflict: 'Расхождение источников',
};

export interface ResolvedRelation {
  relation: TopicRelation;
  direction: 'outgoing' | 'incoming';
  targetTopic: Topic;
  targetSubtopic?: Subtopic;
  targetBlock?: ContentBlock;
  typeLabel: string;
}

export function findTopicAndSubtopic(
  kb: TheoryKnowledgeBase,
  topicId: string,
  subtopicId?: string
): { topic?: Topic; subtopic?: Subtopic } {
  const topic = kb.topics.find((t) => t.id === topicId);
  if (!topic) return {};
  if (!subtopicId) return { topic };
  const subtopic = topic.subtopics.find((s) => s.id === subtopicId);
  return { topic, subtopic };
}

export function getRelatedForSubtopic(
  kb: TheoryKnowledgeBase,
  topicId: string,
  subtopicId: string
): ResolvedRelation[] {
  const resolved: ResolvedRelation[] = [];
  const seen = new Set<string>();

  for (const rel of kb.relations) {
    const isOutgoing =
      rel.fromTopicId === topicId && (!rel.fromSubtopicId || rel.fromSubtopicId === subtopicId);
    const isIncoming =
      rel.toTopicId === topicId && (!rel.toSubtopicId || rel.toSubtopicId === subtopicId);

    if (!isOutgoing && !isIncoming) continue;

    const targetTopicId = isOutgoing ? rel.toTopicId : rel.fromTopicId;
    const targetSubtopicId = isOutgoing ? rel.toSubtopicId : rel.fromSubtopicId;
    const targetBlockId = isOutgoing ? rel.toBlockId : rel.fromBlockId;

    // Avoid linking a subtopic directly to itself unless pointing to a distinct block
    if (targetTopicId === topicId && targetSubtopicId === subtopicId && !targetBlockId) {
      continue;
    }

    const key = `${rel.id}-${isOutgoing ? 'out' : 'in'}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const { topic, subtopic } = findTopicAndSubtopic(kb, targetTopicId, targetSubtopicId);
    if (!topic) continue;

    const block = subtopic?.blocks.find((b) => b.id === targetBlockId);
    resolved.push({
      relation: rel,
      direction: isOutgoing ? 'outgoing' : 'incoming',
      targetTopic: topic,
      targetSubtopic: subtopic,
      targetBlock: block,
      typeLabel: RELATION_LABELS[rel.type],
    });
  }

  return resolved;
}

export function getAdjacentSubtopics(
  kb: TheoryKnowledgeBase,
  topicId: string,
  subtopicId: string
): {
  prev?: { topic: Topic; subtopic: Subtopic };
  next?: { topic: Topic; subtopic: Subtopic };
} {
  const flat: Array<{ topic: Topic; subtopic: Subtopic }> = [];
  for (const topic of kb.topics) {
    for (const subtopic of topic.subtopics) {
      flat.push({ topic, subtopic });
    }
  }
  const index = flat.findIndex((item) => item.topic.id === topicId && item.subtopic.id === subtopicId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index < flat.length - 1 ? flat[index + 1] : undefined,
  };
}

export function computeKnowledgeBaseStats(kb: TheoryKnowledgeBase): {
  topicsCount: number;
  subtopicsCount: number;
  blocksCount: number;
  definitionsCount: number;
  formulasCount: number;
  diagramsCount: number;
  tablesCount: number;
  reviewCount: number;
  mainPdfPartsReceived: number;
  mainPdfPartsExpected: number;
} {
  let subtopicsCount = 0;
  let blocksCount = 0;
  let definitionsCount = 0;
  let formulasCount = 0;
  let diagramsCount = 0;
  let tablesCount = 0;
  let reviewCount = 0;

  for (const topic of kb.topics) {
    subtopicsCount += topic.subtopics.length;
    for (const sub of topic.subtopics) {
      for (const block of sub.blocks) {
        blocksCount += 1;
        if (block.type === 'definition') definitionsCount += 1;
        if (block.type === 'formula') formulasCount += 1;
        if (block.type === 'diagram' || block.type === 'image') diagramsCount += 1;
        if (block.type === 'table' || block.type === 'comparative_table') tablesCount += 1;
        if (block.trace.status === 'needs_review' || block.trace.status === 'conflict') {
          reviewCount += 1;
        }
      }
    }
  }

  const mainPdfDocs = kb.sources.filter((s: SourceDocument) => s.kind === 'main_pdf');
  const mainPdfPartsReceived = mainPdfDocs.filter(
    (s) => s.status === 'received_waiting_part' || s.status === 'merged_pending_review' || s.status === 'processed'
  ).length;
  const mainPdfPartsExpected = mainPdfDocs.reduce((max, s) => Math.max(max, s.totalParts ?? 1), mainPdfDocs.length || 1);

  return {
    topicsCount: kb.topics.length,
    subtopicsCount,
    blocksCount,
    definitionsCount,
    formulasCount,
    diagramsCount,
    tablesCount,
    reviewCount,
    mainPdfPartsReceived,
    mainPdfPartsExpected,
  };
}
