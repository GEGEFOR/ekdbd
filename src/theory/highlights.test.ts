import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addHighlight,
  countHighlightsForUrls,
  normalizeHighlightRect,
  PdfHighlight,
  removeHighlight,
  updateHighlight,
} from './highlights';

test('normalizeHighlightRect handles reverse drags, clamping, and minimum threshold', () => {
  const rect = normalizeHighlightRect(110, 45, 20, 15);
  assert.deepEqual(rect, { x: 20, y: 15, width: 80, height: 30 });

  // Tiny accidental clicks are ignored
  assert.equal(normalizeHighlightRect(10, 10, 10.5, 11), null);
});

test('highlight CRUD helpers add, update, remove, and count cleanly', () => {
  const item: PdfHighlight = {
    id: 'hl-1',
    imageUrl: '/assets/pdf-pages/p1/page-05.jpg',
    x: 10,
    y: 20,
    width: 40,
    height: 8,
    color: 'yellow',
    createdAt: '2026-12-28T08:00:00Z',
  };

  let map = addHighlight({}, item);
  assert.equal(countHighlightsForUrls(map, [item.imageUrl]), 1);

  map = updateHighlight(map, item.imageUrl, item.id, { color: 'green', note: 'На экзамен' });
  assert.equal(map[item.imageUrl][0].color, 'green');
  assert.equal(map[item.imageUrl][0].note, 'На экзамен');

  map = removeHighlight(map, item.imageUrl, item.id);
  assert.equal(countHighlightsForUrls(map, [item.imageUrl]), 0);
  assert.equal(map[item.imageUrl], undefined);
});
