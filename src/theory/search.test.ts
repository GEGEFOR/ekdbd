import test from 'node:test';
import assert from 'node:assert/strict';
import { MERGED_KNOWLEDGE_BASE } from './data';
import { normalizeText, searchKnowledgeBase, stemRussian, tokenizeQuery } from './search';

test('normalizeText handles ё, punctuation, and case', () => {
  assert.equal(normalizeText('Объединённый, «PDF» — часть 1!'), 'объединенный pdf часть 1');
});

test('stemRussian normalizes common Russian inflections', () => {
  assert.equal(stemRussian('проверки'), stemRussian('проверка'));
  assert.equal(stemRussian('распознавания'), stemRussian('распознавание'));
});

test('tokenizeQuery detects natural-language questions and strips stop words', () => {
  const result = tokenizeQuery('Как работает проверка точности распознавания?');
  assert.equal(result.isNaturalLanguage, true);
  assert.equal(result.rawTokens.includes('как'), false);
  assert.equal(result.rawTokens.includes('проверка'), true);
});

test('searchKnowledgeBase finds Kotelnikov theorem formula in merged textbook', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'Котельников');
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.blockId === 'blk-01-02-kotelnikov'));
});

test('searchKnowledgeBase finds stuffing across PDH chapter', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'стаффинг');
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.topicId === 'topic-02-pdh'));
});

test('searchKnowledgeBase finds EDFA amplifiers in SDH and WDM chapters', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'EDFA');
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.topicId === 'topic-03-sdh' || r.topicId === 'topic-04-wdm-otn'));
});

test('searchKnowledgeBase finds OTN hierarchy and tables', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'OTU4');
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.blockId === 'blk-04-05-table4'));
});

test('searchKnowledgeBase finds synonym query for PCM ("ИКМ")', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'PCM');
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.blockId === 'blk-01-01-def-pcm'));
});

test('searchKnowledgeBase returns empty array for unmatched query', () => {
  const results = searchKnowledgeBase(MERGED_KNOWLEDGE_BASE, 'абсолютнонеизвестноеслово12345');
  assert.equal(results.length, 0);
});
