/**
 * Pure deterministic semantic highlighter for exam answers and textbook notes.
 * Produces typed inline tokens so React renders safe JSX (zero raw HTML injection),
 * copyHtml emits semantic <strong>/<mark>/<span>, and exportDocx emits native TextRuns.
 */

export type RichSegmentKind = 'text' | 'bold' | 'term' | 'number' | 'code';

export interface RichSegment {
  kind: RichSegmentKind;
  text: string;
}

// Numeric values paired with telecom units or dimension expressions (e.g. "125 мкс", "9 × 270", "155,52 Мбит/с", "10⁻¹¹", "±4,6×10⁻⁶", "<50 мс")
const NUMBER_UNIT_PATTERN = String.raw`(?:[±≈<>≤≥~]\s*)?\d+(?:[.,–—-]\d+)?(?:\s*[×xх]\s*\d+(?:[.,]\d+)?(?:\s*[×xх]\s*\d+)?)?(?:\s*(?:Тбит/с|Гбит/с|Мбит/с|кбит/с|бит/с|ТГц|ГГц|МГц|кГц|Гц|мкс|нс|мс|пс/\(нм[·•]км\)|дБ/км|дБм|дБ|нм|мкм|км|байт(?:а|ов)?|бит(?:а|ов)?|канал(?:а|ов)?|уровн(?:я|ей)|°C|%|Δ))|(?:[±≈]\s*)?10[⁻-][¹²³⁴⁵⁶⁷⁸⁹⁰]+|\b\d+\s*[×xх]\s*\d+(?:\s*[×xх]\s*\d+)?\b`;

// Key telecom standards, protocols, structures, and Russian/English abbreviations
const TERM_PATTERN = String.raw`(?<![\p{L}\p{N}])(?:ITU-T\s+G\.\d+(?:\.\d+)?[A-D/]*|G\.\d+(?:\.\d+)?[A-D/]*|RS\(\d+,\s*\d+\)|STM-(?:1|4|16|64|256|N)(?:/\d+)*|OTU[0-4k]|ODU[0-4k]|OPU[0-4k]|OCh|OMU|ODU|OSNR|RS-?SOH|MS-?SOH|RSOH|MSOH|POH|SOH|AU-4\s*PTR|TU-\d+\s*PTR|AU-PTR|TU-PTR|AU-[34n]|AUG|TU-12|TU-3|TU-n|TUG-[23m]|VC-(?:11|12|2|3|4|n)|C-(?:11|12|2|3|4|n)|MS-SPRing|SNCP|MSP|APS(?:/PCC)?|SMUX|ADM|OADM|ROADM|DXC|HUB|EDFA|SOA|RFA|DCF|DCM|DCU|FBG|AWG|TFF|OEO|WSS|OSC|PMD|DSP|FEC|TCM(?:1[–-]6|i)?|FAS|MFAS|SSM|DNU|PRC|SSU(?:-[ABL])?|SEC|Holdover|Free-run|Locked|PIN|APD|LD|LED|SMF|MMF|NZ-DSF|HDB3|AMI|CMI|NRZ|RZ|CWDM|DWDM|HDWDM|WDM|OTN|SDH|PDH|ATM|TDM|PAM|MPLS|Ethernet|GbE|АИМ-[12]|АИМ|ИКМ(?:-30)?|ВРК|ЦСП|ВОСП|ОЦК|ФНЧ|АЦП|ЦАП|ВТЧ|ГО(?:пр|пер)?|УТС|ПЭГ|ВЗГ|ГСЭ|ТСС|ЛФД|ОЭО|ОПрд|ОПриём|ОПрием|КИ(?:0|16|1[–-]15|17[–-]31)?|ТЧ|E[1-4]|T[13]|J[012]|B[123]|K[12]|A[12]|H[123]|S1|V[1-5])(?![\p{L}\p{N}])`;

const MARKDOWN_BOLD_PATTERN = String.raw`\*\*([^*]+)\*\*`;

// Master alternation — bold markers first, then numbers+units, then key terms
const TOKEN_REGEX = new RegExp(
  `${MARKDOWN_BOLD_PATTERN}|(${NUMBER_UNIT_PATTERN})|(${TERM_PATTERN})`,
  'gu'
);

/**
 * Splits a plain text string (optionally containing **bold** markers) into safe typed segments.
 */
export function tokenizeExamText(input: string): RichSegment[] {
  if (!input) return [];
  const out: RichSegment[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_REGEX.exec(input)) !== null) {
    if (match.index > lastIndex) {
      out.push({ kind: 'text', text: input.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      out.push({ kind: 'bold', text: match[1] });
    } else if (match[2] !== undefined) {
      out.push({ kind: 'number', text: match[2] });
    } else if (match[3] !== undefined) {
      out.push({ kind: 'term', text: match[3] });
    }

    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < input.length) {
    out.push({ kind: 'text', text: input.slice(lastIndex) });
  }

  return out;
}

/**
 * Strips **bold** markers so plain-text clipboard or self-check stays completely clean.
 */
export function stripMarkdownBold(input: string): string {
  return input.replace(/\*\*([^*]+)\*\*/g, '$1');
}

/**
 * Extracts concise numeric/unit highlights from an exam answer for a quick-scan memory strip.
 */
export function extractKeyNumbers(texts: string[], maxCount = 8): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  const re = new RegExp(NUMBER_UNIT_PATTERN, 'gu');

  for (const t of texts) {
    if (!t) continue;
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(t)) !== null) {
      const val = m[0].trim();
      const key = val.toLowerCase().replace(/\s+/g, ' ');
      // Skip tiny bare counts like "1 канал" or generic single digits
      if (val.length < 3 || seen.has(key)) continue;
      if (/^[12]\s*(?:канал|уровн|бит|байт)/i.test(val)) continue;
      seen.add(key);
      result.push(val);
      if (result.length >= maxCount) return result;
    }
  }
  return result;
}
