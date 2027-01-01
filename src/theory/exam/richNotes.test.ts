import test from 'node:test';
import assert from 'node:assert/strict';
import { getExpandedNotesForQuestion } from './notesBridge';
import { EXAM_QUESTIONS_BY_NUMBER } from './questionsRegistry';
import { extractKeyNumbers, stripMarkdownBold, tokenizeExamText } from './richText';

test('tokenizeExamText highlights bold markers, numbers with units, and telecom terms', () => {
  const sample =
    'Цикл **STM-1** длится 125 мкс, матрица 9 × 270 байт, скорость 155,52 Мбит/с по G.707.';
  const tokens = tokenizeExamText(sample);

  assert.ok(tokens.some((t) => t.kind === 'bold' && t.text === 'STM-1'));
  assert.ok(tokens.some((t) => t.kind === 'number' && t.text === '125 мкс'));
  assert.ok(tokens.some((t) => t.kind === 'number' && t.text === '9 × 270 байт'));
  assert.ok(tokens.some((t) => t.kind === 'number' && t.text === '155,52 Мбит/с'));
  assert.ok(tokens.some((t) => t.kind === 'term' && t.text === 'G.707'));

  assert.equal(stripMarkdownBold('Важно: **AU-4 PTR**'), 'Важно: AU-4 PTR');
});

test('extractKeyNumbers returns deduplicated concise telecom figures', () => {
  const nums = extractKeyNumbers([
    'Скорость 155,52 Мбит/с, длительность 125 мкс, повтор 125 мкс, 1 канал, стабильность ±4,6×10⁻⁶',
  ]);
  assert.ok(nums.includes('155,52 Мбит/с'));
  assert.equal(nums.filter((n) => n === '125 мкс').length, 1);
  assert.ok(!nums.includes('1 канал'));
});

test('getExpandedNotesForQuestion pulls real textbook blocks without duplicating diagrams', () => {
  for (const num of [1, 40, 59]) {
    const q = EXAM_QUESTIONS_BY_NUMBER.get(num);
    assert.ok(q, `Missing exam question #${num}`);
    const sections = getExpandedNotesForQuestion(q);
    assert.ok(sections.length > 0, `Expected linked textbook notes for Q${num}`);
    const totalItems = sections.reduce((sum, s) => sum + s.items.length, 0);
    assert.ok(totalItems > 0, `Expected textbook content items for Q${num}`);
    for (const sec of sections) {
      for (const item of sec.items) {
        assert.notEqual((item as { kind: string }).kind, 'diagram');
        assert.notEqual((item as { kind: string }).kind, 'image');
      }
    }
  }
});
