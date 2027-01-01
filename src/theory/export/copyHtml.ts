import { buildCanonicalAnswerBlocks } from '../exam/questionsRegistry';
import { stripMarkdownBold, tokenizeExamText } from '../exam/richText';
import { OfficialExamQuestion } from '../exam/types';
import { ALL_VISUAL_SPECS } from '../visual';
import { ResolvedExportImage, resolveExportImage } from './imageResolver';

const VISUAL_BY_ID = new Map(ALL_VISUAL_SPECS.map((s) => [s.id, s]));

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRichHtml(text: string): string {
  return tokenizeExamText(text)
    .map((seg) => {
      const esc = escapeHtml(seg.text);
      if (seg.kind === 'bold') {
        return `<mark style="background:#FEF3C7;color:#1E2421;font-weight:600;padding:0 2px;">${esc}</mark>`;
      }
      if (seg.kind === 'number') {
        return `<span style="background:#EDF3F0;color:#2F5D50;font-family:Consolas,monospace;font-weight:600;padding:0 2px;">${esc}</span>`;
      }
      if (seg.kind === 'term') {
        return `<strong style="color:#1E2421;">${esc}</strong>`;
      }
      return esc;
    })
    .join('');
}

export interface RenderedExportPayload {
  html: string;
  plainText: string;
  imagesIncluded: number;
  imagesMissing: number;
}

/**
 * Pure deterministic builder converting canonical ordered answer blocks into
 * rich semantic HTML and clean plain text. Preserves EXACT inline image order.
 */
export function buildHtmlAndTextFromQuestions(
  questions: OfficialExamQuestion[],
  mode: 'full' | 'short',
  imageMap: Map<string, ResolvedExportImage | null>,
  documentTitle?: string
): RenderedExportPayload {
  const htmlParts: string[] = [];
  const textParts: string[] = [];
  let imagesIncluded = 0;
  let imagesMissing = 0;

  htmlParts.push(
    `<div style="font-family: 'Segoe UI', Arial, sans-serif; color: #1E2421; line-height: 1.5; max-width: 780px;">`
  );

  if (documentTitle) {
    htmlParts.push(
      `<h1 style="font-size: 20px; margin: 0 0 12px 0; color: #2F5D50; border-bottom: 2px solid #2F5D50; padding-bottom: 6px;">${escapeHtml(documentTitle)}</h1>`
    );
    textParts.push(`${documentTitle}\n${'='.repeat(Math.min(60, documentTitle.length))}`);
  }

  for (let qi = 0; qi < questions.length; qi++) {
    const q = questions[qi];
    const blocks = buildCanonicalAnswerBlocks(q, mode);
    if (qi > 0) {
      htmlParts.push(`<hr style="border: none; border-top: 1px solid #C8C4B8; margin: 22px 0;" />`);
      textParts.push('\n' + '-'.repeat(50) + '\n');
    }

    for (const block of blocks) {
      switch (block.kind) {
        case 'heading': {
          if (block.level === 2) {
            htmlParts.push(
              `<h2 style="font-size: 17px; margin: 16px 0 8px 0; color: #1E2421;">${escapeHtml(block.text)}</h2>`
            );
            textParts.push(`\n${block.text}`);
          } else {
            htmlParts.push(
              `<h3 style="font-size: 14px; margin: 14px 0 6px 0; color: #2F5D50;">${escapeHtml(block.text)}</h3>`
            );
            textParts.push(`\n${block.text}`);
          }
          break;
        }
        case 'paragraph': {
          htmlParts.push(`<p style="margin: 0 0 8px 0; font-size: 13.5px;">${renderRichHtml(block.text)}</p>`);
          textParts.push(stripMarkdownBold(block.text));
          break;
        }
        case 'list': {
          const tag = block.ordered ? 'ol' : 'ul';
          const itemsHtml = block.items
            .map((it) => `<li style="margin-bottom: 4px;">${renderRichHtml(it)}</li>`)
            .join('');
          htmlParts.push(`<${tag} style="margin: 4px 0 10px 0; padding-left: 22px; font-size: 13.5px;">${itemsHtml}</${tag}>`);
          block.items.forEach((it, idx) => {
            const clean = stripMarkdownBold(it);
            textParts.push(block.ordered ? `${idx + 1}. ${clean}` : `• ${clean}`);
          });
          break;
        }
        case 'definition_list': {
          const itemsHtml = block.items
            .map(
              (d) =>
                `<li style="margin-bottom: 4px;"><strong>${escapeHtml(d.term)}</strong> — ${renderRichHtml(d.definition)}</li>`
            )
            .join('');
          htmlParts.push(`<ul style="margin: 4px 0 10px 0; padding-left: 22px; font-size: 13.5px;">${itemsHtml}</ul>`);
          block.items.forEach((d) => textParts.push(`• ${d.term} — ${stripMarkdownBold(d.definition)}`));
          break;
        }
        case 'formula': {
          const f = block.item;
          htmlParts.push(
            `<div style="margin: 8px 0; padding: 10px 12px; background: #F4F5F2; border-left: 3px solid #2F5D50; font-size: 13px;">` +
              `<div><strong>${escapeHtml(f.title)}</strong></div>` +
              `<div style="font-family: Consolas, monospace; font-size: 13.5px; margin: 4px 0; color: #1E2421;">${escapeHtml(f.plainText)}</div>` +
              `<div style="color: #4A524D;">${escapeHtml(f.explanation)}</div>` +
              (f.example ? `<div style="margin-top: 4px; color: #2F5D50;">Пример: ${escapeHtml(f.example)}</div>` : '') +
              `</div>`
          );
          textParts.push(`  [${f.title}] ${f.plainText} — ${f.explanation}`);
          break;
        }
        case 'table': {
          const t = block.item;
          const thHtml = t.headers
            .map(
              (h) =>
                `<th style="border: 1px solid #C8C4B8; background: #ECEAE3; padding: 6px 8px; text-align: left; font-size: 12.5px;">${escapeHtml(h)}</th>`
            )
            .join('');
          const rowsHtml = t.rows
            .map(
              (row) =>
                `<tr>${row
                  .map(
                    (cell, ci) =>
                      `<td style="border: 1px solid #C8C4B8; padding: 6px 8px; font-size: 12.5px;${
                        ci === 0 ? ' font-weight: 600;' : ''
                      }">${escapeHtml(cell)}</td>`
                  )
                  .join('')}</tr>`
            )
            .join('');
          htmlParts.push(
            `<figure style="margin: 10px 0;">` +
              `<figcaption style="font-size: 12.5px; font-weight: 600; margin-bottom: 4px;">${escapeHtml(t.caption)}</figcaption>` +
              `<table style="border-collapse: collapse; width: 100%;">${`<thead><tr>${thHtml}</tr></thead><tbody>${rowsHtml}</tbody>`}</table>` +
              `</figure>`
          );
          textParts.push(`Таблица: ${t.caption}`);
          textParts.push(t.headers.join(' | '));
          t.rows.forEach((r) => textParts.push(r.join(' | ')));
          break;
        }
        case 'visual': {
          const spec = VISUAL_BY_ID.get(block.ref.visualSpecId);
          const resolved = spec?.originalImageUrl ? imageMap.get(spec.originalImageUrl) ?? null : null;
          if (resolved) {
            imagesIncluded += 1;
            htmlParts.push(
              `<figure style="margin: 10px 0; padding: 8px; border: 1px solid #DFDDD4; background: #FFFFFF; text-align: center;">` +
                `<img src="${resolved.dataUrl}" alt="${escapeHtml(block.ref.caption)}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />` +
                `<figcaption style="font-size: 12px; color: #4A524D; margin-top: 6px;">${escapeHtml(block.ref.caption)} (${escapeHtml(block.ref.sourceRef)})</figcaption>` +
                `</figure>`
            );
          } else {
            imagesMissing += 1;
            htmlParts.push(
              `<figure style="margin: 8px 0; padding: 8px 10px; border: 1px dashed #B9B5A8; background: #FAF9F6; font-size: 12px; color: #4A524D;">` +
                `[Схема: ${escapeHtml(block.ref.caption)} — ${escapeHtml(block.ref.sourceRef)}]` +
                `</figure>`
            );
          }
          textParts.push(`[Схема] ${block.ref.caption} (${block.ref.sourceRef})`);
          break;
        }
        case 'callout': {
          const bg =
            block.tone === 'pitch'
              ? '#EDF3F0'
              : block.tone === 'verify'
              ? '#FBF4E6'
              : '#F4F5F2';
          const border =
            block.tone === 'pitch'
              ? '#2F5D50'
              : block.tone === 'verify'
              ? '#B45309'
              : '#6E7973';
          htmlParts.push(
            `<div style="margin: 10px 0; padding: 10px 12px; background: ${bg}; border-left: 3px solid ${border}; font-size: 13.5px;">` +
              `<div style="font-weight: 600; margin-bottom: 3px; color: ${border};">${escapeHtml(block.title)}</div>` +
              `<div>${renderRichHtml(block.text)}</div>` +
              `</div>`
          );
          textParts.push(`\n${block.title}: ${stripMarkdownBold(block.text)}`);
          break;
        }
        case 'qa_list': {
          const itemsHtml = block.items
            .map(
              (qa) =>
                `<li style="margin-bottom: 6px;"><strong>${escapeHtml(qa.question)}</strong><br /><span style="color: #4A524D;">Подсказка: ${renderRichHtml(qa.hint)}</span></li>`
            )
            .join('');
          htmlParts.push(`<ul style="margin: 4px 0 10px 0; padding-left: 22px; font-size: 13px;">${itemsHtml}</ul>`);
          block.items.forEach((qa) => textParts.push(`• ${qa.question} — ${stripMarkdownBold(qa.hint)}`));
          break;
        }
      }
    }
  }

  htmlParts.push('</div>');

  return {
    html: htmlParts.join('\n'),
    plainText: textParts.join('\n'),
    imagesIncluded,
    imagesMissing,
  };
}

export interface CopyResult {
  status: 'rich_html' | 'plain_text' | 'failed';
  message: string;
  imagesIncluded: number;
  imagesMissing: number;
}

/**
 * Copies one or more exam answers (short or full) using HTML Clipboard API
 * so headings, tables, formulas, and inline images preserve their EXACT sequence.
 * Gives honest feedback on Android/iOS/browsers that downgrade to plain text.
 */
export async function copyExamQuestionsToClipboard(
  questions: OfficialExamQuestion[],
  mode: 'full' | 'short',
  documentTitle?: string
): Promise<CopyResult> {
  const imageUrls = new Set<string>();
  for (const q of questions) {
    for (const ref of q.answer.visualRefs) {
      const spec = VISUAL_BY_ID.get(ref.visualSpecId);
      if (spec?.originalImageUrl) imageUrls.add(spec.originalImageUrl);
    }
  }

  const imageMap = new Map<string, ResolvedExportImage | null>();
  await Promise.all(
    Array.from(imageUrls).map(async (url) => {
      imageMap.set(url, await resolveExportImage(url));
    })
  );

  const payload = buildHtmlAndTextFromQuestions(questions, mode, imageMap, documentTitle);

  // Attempt rich HTML ClipboardItem (supported on modern Chromium/Safari/Edge/desktop)
  const canWriteRich =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard?.write) &&
    typeof ClipboardItem !== 'undefined';

  if (canWriteRich) {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([payload.html], { type: 'text/html' }),
        'text/plain': new Blob([payload.plainText], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      const missingNote =
        payload.imagesMissing > 0
          ? ` (${payload.imagesMissing} изобр. не загрузилось — вставлены подписи)`
          : '';
      const imgNote =
        payload.imagesIncluded > 0
          ? ` и ${payload.imagesIncluded} схем(ы) на своих местах`
          : '';
      return {
        status: 'rich_html',
        message: `Скопировано с форматированием${imgNote}${missingNote}. При вставке в Word/Docs/Notion порядок сохраняется; на части мобильных редакторов картинки могут быть пропущены.`,
        imagesIncluded: payload.imagesIncluded,
        imagesMissing: payload.imagesMissing,
      };
    } catch {
      // Fall through to plain text clipboard
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(payload.plainText);
      return {
        status: 'plain_text',
        message:
          'Браузер ограничил копирование HTML/картинок — скопирован структурированный текст с подписями схем. Для гарантированной вставки со всеми изображениями нажмите «Скачать DOCX».',
        imagesIncluded: 0,
        imagesMissing: payload.imagesMissing + payload.imagesIncluded,
      };
    } catch {
      // Fall through
    }
  }

  return {
    status: 'failed',
    message:
      'Не удалось получить доступ к буферу обмена. Используйте кнопку «Скачать DOCX» для сохранения ответа со всеми схемами и таблицами.',
    imagesIncluded: 0,
    imagesMissing: payload.imagesMissing + payload.imagesIncluded,
  };
}
