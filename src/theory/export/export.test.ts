import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_QUESTIONS_BY_NUMBER } from '../exam/questionsRegistry';
import { buildHtmlAndTextFromQuestions } from './copyHtml';
import { fitImageDimensions, ResolvedExportImage } from './imageResolver';

test('HTML export preserves exact inline image placement before conclusion', () => {
  const q59 = EXAM_QUESTIONS_BY_NUMBER.get(59)!; // DWDM (Fig. 74 + Fig. 75)
  const fakeImg: ResolvedExportImage = {
    dataUrl: 'data:image/jpeg;base64,/9j/FAKE',
    bytes: new Uint8Array([0xff, 0xd8]),
    width: 1200,
    height: 800,
    mimeType: 'image/jpeg',
    fileName: 'fig-74.jpg',
  };
  const map = new Map<string, ResolvedExportImage | null>([
    ['/assets/pdf-diagrams/fig-74.jpg', fakeImg],
    ['/assets/pdf-diagrams/fig-75.jpg', fakeImg],
  ]);

  const res = buildHtmlAndTextFromQuestions([q59], 'full', map);
  assert.equal(res.imagesIncluded, 2);
  assert.equal(res.imagesMissing, 0);

  const imgIdx = res.html.indexOf('<img ');
  const conclusionIdx = res.html.indexOf('11. Итоговый вывод');
  assert.ok(imgIdx > 0, 'Expected embedded <img> in HTML output');
  assert.ok(conclusionIdx > imgIdx, 'Images must stay inline BEFORE the conclusion, never dumped at the end');
});

test('fitImageDimensions preserves aspect ratio within page bounds', () => {
  const dims = fitImageDimensions(1600, 800, 560, 380);
  assert.equal(dims.width, 560);
  assert.equal(dims.height, 280);

  const tall = fitImageDimensions(600, 1200, 560, 380);
  assert.equal(tall.height, 380);
  assert.equal(tall.width, 190);
});
