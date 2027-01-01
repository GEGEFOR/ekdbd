import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { OFFICIAL_EXAM_META, buildCanonicalAnswerBlocks } from '../exam/questionsRegistry';
import { tokenizeExamText } from '../exam/richText';
import { OfficialExamQuestion } from '../exam/types';
import { ALL_VISUAL_SPECS } from '../visual';
import { fitImageDimensions, ResolvedExportImage, resolveExportImage } from './imageResolver';

const VISUAL_BY_ID = new Map(ALL_VISUAL_SPECS.map((s) => [s.id, s]));

const COLOR_RYOKU = '2F5D50';
const COLOR_INK = '1E2421';
const COLOR_MUTED = '5B635E';
const COLOR_BORDER = 'C8C4B8';
const COLOR_HEADER_BG = 'ECEAE3';
const COLOR_SOFT_BG = 'EDF3F0';
const COLOR_VERIFY_BG = 'FBF4E6';
const COLOR_VERIFY_BORDER = 'B45309';

function buildRichTextRuns(text: string, size = 21, baseColor = COLOR_INK): TextRun[] {
  return tokenizeExamText(text).map((seg) => {
    if (seg.kind === 'bold') {
      return new TextRun({
        text: seg.text,
        bold: true,
        size,
        color: COLOR_INK,
        highlight: 'yellow',
      });
    }
    if (seg.kind === 'number') {
      return new TextRun({
        text: seg.text,
        bold: true,
        font: 'Consolas',
        size: Math.max(18, size - 1),
        color: COLOR_RYOKU,
      });
    }
    if (seg.kind === 'term') {
      return new TextRun({
        text: seg.text,
        bold: true,
        size,
        color: COLOR_INK,
      });
    }
    return new TextRun({ text: seg.text, size, color: baseColor });
  });
}

export interface DocxExportResult {
  fileName: string;
  imagesIncluded: number;
  imagesMissing: number;
}

/**
 * Generates a print-ready, properly formatted .docx file from one or more exam questions,
 * preserving headings, tables, formulas, lists, captions, page numbering, and
 * embedded images in the EXACT canonical inline sequence.
 */
export async function exportExamQuestionsToDocx(
  questions: OfficialExamQuestion[],
  mode: 'full' | 'short',
  options?: { title?: string; fileName?: string }
): Promise<DocxExportResult> {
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

  let imagesIncluded = 0;
  let imagesMissing = 0;
  const children: Array<Paragraph | Table> = [];

  // Title header block
  const docTitle =
    options?.title ??
    (questions.length === 1
      ? `Вопрос №${questions[0].number} — ${OFFICIAL_EXAM_META.subject}`
      : `Экзаменационная подготовка — ${OFFICIAL_EXAM_META.subject} (${questions.length} вопр.)`);

  children.push(
    new Paragraph({
      text: docTitle,
      heading: HeadingLevel.TITLE,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `${OFFICIAL_EXAM_META.institution} · ${OFFICIAL_EXAM_META.session} · ${
            mode === 'full' ? 'Полные ответы (13 разделов)' : 'Краткие ответы для экзамена'
          }`,
          size: 18,
          color: COLOR_MUTED,
        }),
      ],
      spacing: { after: 280 },
      border: {
        bottom: { color: COLOR_RYOKU, space: 6, style: BorderStyle.SINGLE, size: 12 },
      },
    })
  );

  for (let qi = 0; qi < questions.length; qi++) {
    const q = questions[qi];
    if (qi > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const blocks = buildCanonicalAnswerBlocks(q, mode);
    for (const block of blocks) {
      switch (block.kind) {
        case 'heading': {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: block.text,
                  bold: true,
                  size: block.level === 2 ? 28 : 22,
                  color: block.level === 2 ? COLOR_INK : COLOR_RYOKU,
                }),
              ],
              heading: block.level === 2 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
              spacing: { before: block.level === 2 ? 160 : 200, after: 80 },
              keepNext: true,
            })
          );
          break;
        }
        case 'paragraph': {
          children.push(
            new Paragraph({
              children: buildRichTextRuns(block.text, 21, COLOR_INK),
              spacing: { after: 100, line: 276 },
            })
          );
          break;
        }
        case 'list': {
          block.items.forEach((item, idx) => {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: block.ordered ? `${idx + 1}. ` : '• ',
                    bold: true,
                    size: 21,
                    color: COLOR_RYOKU,
                  }),
                  ...buildRichTextRuns(item, 21, COLOR_INK),
                ],
                indent: { left: 360, hanging: 180 },
                spacing: { after: 60, line: 268 },
              })
            );
          });
          break;
        }
        case 'definition_list': {
          for (const d of block.items) {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `• ${d.term} — `, bold: true, size: 21, color: COLOR_INK }),
                  ...buildRichTextRuns(d.definition, 21, COLOR_INK),
                ],
                indent: { left: 300, hanging: 160 },
                spacing: { after: 60, line: 268 },
              })
            );
          }
          break;
        }
        case 'formula': {
          const f = block.item;
          children.push(
            new Paragraph({
              shading: { type: ShadingType.CLEAR, fill: 'F4F5F2' },
              border: {
                left: { color: COLOR_RYOKU, space: 8, style: BorderStyle.SINGLE, size: 18 },
              },
              indent: { left: 160, right: 120 },
              spacing: { before: 80, after: 100, line: 268 },
              children: [
                new TextRun({ text: `${f.title}\n`, bold: true, size: 20, color: COLOR_INK }),
                new TextRun({
                  text: f.plainText,
                  font: 'Consolas',
                  size: 21,
                  color: COLOR_RYOKU,
                }),
                new TextRun({
                  text: `\n${f.explanation}${f.example ? ` Пример: ${f.example}` : ''}`,
                  size: 19,
                  color: COLOR_MUTED,
                }),
              ],
            })
          );
          break;
        }
        case 'table': {
          const t = block.item;
          children.push(
            new Paragraph({
              children: [new TextRun({ text: t.caption, bold: true, size: 20, color: COLOR_INK })],
              spacing: { before: 120, after: 60 },
              keepNext: true,
            })
          );
          const colCount = Math.max(1, t.headers.length);
          const cellWidthPct = Math.floor(100 / colCount);
          const tableRows: TableRow[] = [
            new TableRow({
              tableHeader: true,
              children: t.headers.map(
                (h) =>
                  new TableCell({
                    width: { size: cellWidthPct, type: WidthType.PERCENTAGE },
                    shading: { type: ShadingType.CLEAR, fill: COLOR_HEADER_BG },
                    margins: { top: 80, bottom: 80, left: 100, right: 100 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: h, bold: true, size: 19, color: COLOR_INK })],
                      }),
                    ],
                  })
              ),
            }),
            ...t.rows.map(
              (row) =>
                new TableRow({
                  children: row.map(
                    (cell, ci) =>
                      new TableCell({
                        width: { size: cellWidthPct, type: WidthType.PERCENTAGE },
                        margins: { top: 70, bottom: 70, left: 100, right: 100 },
                        children: [
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: cell,
                                bold: ci === 0,
                                size: 19,
                                color: COLOR_INK,
                              }),
                            ],
                          }),
                        ],
                      })
                  ),
                })
            ),
          ];
          children.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                insideVertical: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
              },
              rows: tableRows,
            }),
            new Paragraph({ text: '', spacing: { after: 80 } })
          );
          break;
        }
        case 'visual': {
          const spec = VISUAL_BY_ID.get(block.ref.visualSpecId);
          const resolved = spec?.originalImageUrl ? imageMap.get(spec.originalImageUrl) ?? null : null;
          if (resolved) {
            imagesIncluded += 1;
            const dims = fitImageDimensions(resolved.width, resolved.height, 560, 380);
            children.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 40 },
                keepNext: true,
                children: [
                  new ImageRun({
                    data: resolved.bytes,
                    type: resolved.mimeType === 'image/png' ? 'png' : 'jpg',
                    transformation: dims,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 140 },
                children: [
                  new TextRun({
                    text: `${block.ref.caption} (${block.ref.sourceRef})`,
                    italics: true,
                    size: 18,
                    color: COLOR_MUTED,
                  }),
                ],
              })
            );
          } else {
            imagesMissing += 1;
            children.push(
              new Paragraph({
                spacing: { before: 80, after: 100 },
                children: [
                  new TextRun({
                    text: `[Схема: ${block.ref.caption} — ${block.ref.sourceRef}]`,
                    italics: true,
                    size: 19,
                    color: COLOR_MUTED,
                  }),
                ],
              })
            );
          }
          break;
        }
        case 'callout': {
          const isVerify = block.tone === 'verify';
          children.push(
            new Paragraph({
              shading: {
                type: ShadingType.CLEAR,
                fill: isVerify ? COLOR_VERIFY_BG : COLOR_SOFT_BG,
              },
              border: {
                left: {
                  color: isVerify ? COLOR_VERIFY_BORDER : COLOR_RYOKU,
                  space: 8,
                  style: BorderStyle.SINGLE,
                  size: 18,
                },
              },
              indent: { left: 160, right: 120 },
              spacing: { before: 100, after: 120, line: 276 },
              children: [
                new TextRun({
                  text: `${block.title}\n`,
                  bold: true,
                  size: 20,
                  color: isVerify ? COLOR_VERIFY_BORDER : COLOR_RYOKU,
                }),
                ...buildRichTextRuns(block.text, 20, COLOR_INK),
              ],
            })
          );
          break;
        }
        case 'qa_list': {
          for (const qa of block.items) {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `• ${qa.question} `, bold: true, size: 20, color: COLOR_INK }),
                  new TextRun({ text: `(${qa.hint})`, italics: true, size: 19, color: COLOR_MUTED }),
                ],
                indent: { left: 300, hanging: 160 },
                spacing: { after: 60, line: 268 },
              })
            );
          }
          break;
        }
      }
    }
  }

  const doc = new Document({
    creator: 'Ryoku',
    title: docTitle,
    sections: [
      {
        properties: {
          page: {
            margin: { top: 960, bottom: 960, left: 1080, right: 900 },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: `${OFFICIAL_EXAM_META.subject} · Стр. `, size: 16, color: COLOR_MUTED }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: COLOR_MUTED }),
                  new TextRun({ text: ' из ', size: 16, color: COLOR_MUTED }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: COLOR_MUTED }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName =
    options?.fileName ??
    (questions.length === 1
      ? `ryoku-exam-q${String(questions[0].number).padStart(2, '0')}-${mode}.docx`
      : `ryoku-exam-${questions.length}-questions-${mode}.docx`);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  return { fileName, imagesIncluded, imagesMissing };
}
