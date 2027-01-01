import test from 'node:test';
import assert from 'node:assert/strict';
import { MERGED_KNOWLEDGE_BASE } from './data';
import {
  computeKnowledgeBaseStats,
  getAdjacentSubtopics,
  getRelatedForSubtopic,
} from './relations';

test('getRelatedForSubtopic resolves cross-chapter semantic links in merged textbook', () => {
  const related = getRelatedForSubtopic(
    MERGED_KNOWLEDGE_BASE,
    'topic-02-pdh',
    'sub-02-04-stuffing'
  );
  assert.ok(related.length >= 1);
  assert.ok(related.some((r) => r.targetTopic.id === 'topic-03-sdh'));
});

test('getAdjacentSubtopics traverses continuously across merged chapters', () => {
  const first = getAdjacentSubtopics(
    MERGED_KNOWLEDGE_BASE,
    'topic-00-intro',
    'sub-00-01-overview'
  );
  assert.equal(first.prev, undefined);
  assert.equal(first.next?.subtopic.id, 'sub-01-01-pcm');

  const seam = getAdjacentSubtopics(
    MERGED_KNOWLEDGE_BASE,
    'topic-03-sdh',
    'sub-03-03-mux'
  );
  assert.equal(seam.prev?.subtopic.id, 'sub-03-02-stm1');
  assert.equal(seam.next?.subtopic.id, 'sub-03-04-stmn');
});

test('computeKnowledgeBaseStats accurately reflects both PDFs merged and review flags', () => {
  const stats = computeKnowledgeBaseStats(MERGED_KNOWLEDGE_BASE);
  assert.equal(stats.topicsCount, 5);
  assert.ok(stats.subtopicsCount >= 20);
  assert.equal(stats.mainPdfPartsReceived, 2);
  assert.equal(stats.mainPdfPartsExpected, 2);
  assert.ok(stats.tablesCount >= 6);
  assert.ok(stats.diagramsCount >= 8);
  assert.ok(stats.reviewCount >= 5);
});
