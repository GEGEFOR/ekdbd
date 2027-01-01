import { Fragment } from 'react';
import { tokenizeExamText } from '../../exam/richText';

interface RichTextProps {
  text: string;
  className?: string;
  /** Keep compact styling inside dense tables/lists */
  compact?: boolean;
}

/**
 * Renders exam answer text with safe inline semantic highlighting:
 * - **explicit accents** → warm highlighter marker (like a study guide pen)
 * - numbers + units (125 мкс, 155,52 Мбит/с, 10⁻¹¹) → crisp monospace emerald tint
 * - telecom terms & standards (STM-1, DWDM, AU-4 PTR, G.694.1) → semibold underlined emphasis
 */
export function RichText({ text, className, compact = false }: RichTextProps) {
  const segments = tokenizeExamText(text);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.kind === 'bold') {
          return (
            <mark
              key={i}
              className="rounded-[3px] bg-[#FEF3C7]/90 px-1 py-[1px] font-semibold text-[#1E2421]"
            >
              {seg.text}
            </mark>
          );
        }
        if (seg.kind === 'number') {
          return (
            <span
              key={i}
              className={`rounded-[3px] bg-[var(--color-ryoku-soft)] font-mono font-semibold text-[var(--color-ryoku)] whitespace-nowrap ${
                compact ? 'px-1 text-[0.94em]' : 'px-1 py-[1px] text-[0.92em]'
              }`}
            >
              {seg.text}
            </span>
          );
        }
        if (seg.kind === 'term') {
          return (
            <strong
              key={i}
              className="font-semibold text-[var(--color-ink)] underline decoration-[var(--color-ryoku-line)] decoration-[1.5px] underline-offset-[3px]"
            >
              {seg.text}
            </strong>
          );
        }
        return <Fragment key={i}>{seg.text}</Fragment>;
      })}
    </span>
  );
}
