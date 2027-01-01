import test from 'node:test';
import assert from 'node:assert/strict';
import { MERGED_KNOWLEDGE_BASE } from '../data';
import { buildGlobalSearchIndex, createMockAdapters, exportKnowledgeBaseJson } from './index';

test('buildGlobalSearchIndex generates stable entries with routes and subjectId', () => {
  const entries = buildGlobalSearchIndex(MERGED_KNOWLEDGE_BASE);
  assert.ok(entries.length > 40);
  assert.ok(entries.every((e) => e.subjectId === 'subj-transport-networks'));
  assert.ok(entries.every((e) => e.route.startsWith('/subjects/subj-transport-networks/theory')));
  assert.ok(entries.some((e) => e.contentType === 'formula' && e.blockId === 'blk-01-02-kotelnikov'));
  assert.ok(entries.some((e) => e.contentType === 'table' && e.blockId === 'blk-04-04-table3'));
  assert.ok(entries.some((e) => e.contentType === 'exam_question'));
});

test('exportKnowledgeBaseJson produces valid portable schema v2 payload', () => {
  const raw = exportKnowledgeBaseJson(MERGED_KNOWLEDGE_BASE);
  const parsed = JSON.parse(raw) as {
    schemaVersion: string;
    subject: { id: string };
    topics: unknown[];
    sources: unknown[];
    report: { partsCombined: number };
  };
  assert.equal(parsed.schemaVersion, 'ryoku.theory.v2');
  assert.equal(parsed.subject.id, 'subj-transport-networks');
  assert.equal(parsed.topics.length, 5);
  assert.equal(parsed.report.partsCombined, 2);
});

test('createMockAdapters registers search index safely in non-browser environment', () => {
  const adapters = createMockAdapters('subj-transport-networks');
  const entries = buildGlobalSearchIndex(MERGED_KNOWLEDGE_BASE, adapters.navigationContext);
  assert.doesNotThrow(() => adapters.searchService.registerSubjectIndex('subj-transport-networks', entries));
  assert.equal(adapters.userContext.isAuthenticated, false);
  assert.equal(adapters.settingsContext.locale, 'ru');
});
