import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MERGED_KNOWLEDGE_BASE } from './index';
import { buildBookPages, BOOK_CHAPTER_JUMPS, getPageImageUrl, getSubtopicPageImages } from './helpers';

test('getPageImageUrl maps Part 1, seam duplicates, and Part 2 to extracted page scans', () => {
  assert.equal(getPageImageUrl(1, 2), '/assets/pdf-pages/p1/page-02.jpg');
  assert.equal(getPageImageUrl(1, 63), '/assets/pdf-pages/p1/page-63.jpg');
  // Seam duplicates (Part 2 pp. 1..3) reuse Part 1 pp. 61..63
  assert.equal(getPageImageUrl(2, 1), '/assets/pdf-pages/p1/page-61.jpg');
  assert.equal(getPageImageUrl(2, 2), '/assets/pdf-pages/p1/page-62.jpg');
  assert.equal(getPageImageUrl(2, 3), '/assets/pdf-pages/p1/page-63.jpg');
  // Part 2 continuation
  assert.equal(getPageImageUrl(2, 4), '/assets/pdf-pages/p2/page-04.jpg');
  assert.equal(getPageImageUrl(2, 65), '/assets/pdf-pages/p2/page-65.jpg');
  // Out-of-range or blank page
  assert.equal(getPageImageUrl(2, 66), undefined);
});

test('buildBookPages exposes 124 unique sequential textbook scans (pages 4..127) on disk', () => {
  const pages = buildBookPages();
  assert.equal(pages.length, 124);
  assert.equal(pages[0].bookPageNumber, 4);
  assert.equal(pages[pages.length - 1].bookPageNumber, 127);

  const seenUrls = new Set<string>();
  for (let i = 0; i < pages.length; i += 1) {
    const p = pages[i];
    assert.equal(p.bookPageNumber, 4 + i);
    assert.ok(!seenUrls.has(p.imageUrl), `Duplicate imageUrl in book reader: ${p.imageUrl}`);
    seenUrls.add(p.imageUrl);
    const fsPath = path.join(process.cwd(), 'public', p.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(fsPath), `Book page scan missing on disk: ${fsPath}`);
  }

  for (const jump of BOOK_CHAPTER_JUMPS) {
    assert.ok(
      pages.some((p) => p.bookPageNumber === jump.bookPage),
      `Chapter jump target missing from book pages: ${jump.label} (${jump.bookPage})`
    );
  }
});

test('every diagram block and exam sourceScan points to an existing extracted JPEG file', () => {
  const checked = new Set<string>();
  const assertAssetExists = (url: string | undefined, label: string) => {
    assert.ok(url, `Missing originalImageUrl for ${label}`);
    if (checked.has(url)) return;
    checked.add(url);
    const fsPath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(fs.existsSync(fsPath), `Extracted PDF image missing on disk: ${fsPath} (${label})`);
  };

  for (const topic of MERGED_KNOWLEDGE_BASE.topics) {
    for (const sub of topic.subtopics) {
      assert.ok(sub.keyFlow && sub.keyFlow.length >= 3, `Expected keyFlow (>=3 steps) on subtopic ${sub.id}`);
      for (const block of sub.blocks) {
        if (block.type === 'diagram') {
          assertAssetExists(block.trace.originalImageUrl, block.id);
          assert.ok(block.versions.length > 0, `Expected diagram versions for ${block.id}`);
          for (const ver of block.versions) {
            assert.ok(
              ver.originalImageUrl?.startsWith('/assets/pdf-diagrams/'),
              `Expected cropped diagram path in /assets/pdf-diagrams/ for ${block.id}/${ver.id}, got ${ver.originalImageUrl}`
            );
            assertAssetExists(ver.originalImageUrl, `${block.id}/${ver.id}`);
          }
        }
      }
      const subScans = getSubtopicPageImages(sub.blocks);
      assert.ok(subScans.length > 0, `Expected source scans for subtopic ${sub.id}`);
      for (const scan of subScans) {
        assertAssetExists(scan.imageUrl, `subtopic ${sub.id}`);
      }
    }
  }

  for (const q of MERGED_KNOWLEDGE_BASE.examQuestions) {
    assert.ok(q.connectionChain && q.connectionChain.length >= 3, `Expected connectionChain on ${q.id}`);
    assert.ok(q.sourceScans && q.sourceScans.length >= 2, `Expected sourceScans on ${q.id}`);
    for (const scan of q.sourceScans ?? []) {
      assertAssetExists(scan.imageUrl, `exam ${q.id}`);
    }
  }
});
