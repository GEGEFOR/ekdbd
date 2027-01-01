import { ContentBlock, Subtopic, TheoryKnowledgeBase, Topic } from './types';

export type SearchMatchType =
  | 'Заголовок'
  | 'Определение'
  | 'Термин'
  | 'Формула'
  | 'Схема'
  | 'Таблица'
  | 'Алгоритм'
  | 'Фрагмент текста'
  | 'Синоним'
  | 'Смысл запроса';

export interface SearchResult {
  id: string;
  topicId: string;
  topicNumber: string;
  topicTitle: string;
  subtopicId: string;
  subtopicNumber: string;
  subtopicTitle: string;
  blockId?: string;
  matchType: SearchMatchType;
  matchedTerm?: string;
  snippet: string;
  score: number;
  sourceLabel?: string;
}

const STOP_WORDS = new Set([
  'и', 'в', 'во', 'не', 'что', 'он', 'на', 'я', 'с', 'со', 'как', 'а', 'то', 'все',
  'она', 'так', 'его', 'но', 'да', 'ты', 'к', 'у', 'же', 'вы', 'за', 'бы', 'по',
  'только', 'ее', 'мне', 'было', 'вот', 'от', 'меня', 'еще', 'нет', 'о', 'из',
  'ему', 'теперь', 'когда', 'даже', 'ну', 'вдруг', 'ли', 'если', 'уже', 'или',
  'ни', 'быть', 'был', 'него', 'до', 'вас', 'нибудь', 'опять', 'уж', 'вам',
  'ведь', 'там', 'потом', 'себя', 'ничего', 'ей', 'может', 'они', 'тут', 'где',
  'есть', 'надо', 'ней', 'для', 'мы', 'тебя', 'их', 'чем', 'была', 'сам', 'чтоб',
  'без', 'будто', 'чего', 'раз', 'тоже', 'себе', 'под', 'будет', 'ж', 'тогда',
  'кто', 'этот', 'того', 'потому', 'этого', 'какой', 'совсем', 'ним', 'здесь',
  'этом', 'один', 'почти', 'мой', 'тем', 'чтобы', 'нее', 'сейчас', 'были', 'куда',
  'зачем', 'всех', 'никогда', 'можно', 'при', 'наконец', 'два', 'об', 'другой',
  'хоть', 'после', 'над', 'больше', 'тот', 'через', 'эти', 'нас', 'про', 'всего',
  'них', 'какая', 'много', 'разве', 'три', 'эту', 'моя', 'впрочем', 'хорошо', 'свою',
  'этой', 'перед', 'иногда', 'лучше', 'чуть', 'том', 'нельзя', 'такой', 'им', 'более',
  'всегда', 'конечно', 'всю', 'между', 'какое', 'какие', 'каким', 'означает', 'значит',
  'работает', 'устроен', 'устроена', 'нужен', 'нужна', 'нужно',
]);

const SYNONYM_GROUPS: string[][] = [
  ['определение', 'термин', 'понятие', 'формулировка', 'значение', 'обозначение', 'глоссарий'],
  ['схема', 'диаграмма', 'блок-схема', 'чертеж', 'рисунок', 'иллюстрация', 'график', 'визуализация'],
  ['формула', 'уравнение', 'выражение', 'расчет', 'вычисление', 'переменная', 'математика', 'соотношение'],
  ['таблица', 'сравнение', 'сопоставление', 'матрица', 'параметры', 'классификация'],
  ['источник', 'оригинал', 'pdf', 'скан', 'первоисточник', 'документ', 'файл', 'версия'],
  ['рукопись', 'рукописный', 'конспект', 'тетрадь', 'заметки', 'преподаватель'],
  ['проверка', 'ошибка', 'расхождение', 'противоречие', 'ocr', 'распознавание', 'точность', 'контроль', 'неуверенно'],
  ['процесс', 'алгоритм', 'этап', 'шаг', 'последовательность', 'порядок', 'процедура', 'цикл'],
  ['экзамен', 'вопрос', 'ответ', 'билет', 'пробел', 'подготовка', 'полнота'],
  ['связь', 'связанный', 'ссылка', 'зависимость', 'отношение', 'контекст'],
  ['дополнение', 'примечание', 'пояснение', 'уточнение', 'комментарий', 'исключение', 'ai'],
  ['правка', 'редактирование', 'исправление', 'история', 'изменение', 'ревизия'],
  ['икм', 'pcm', 'импульсно-кодовая', 'оцк'],
  ['врк', 'tdma', 'tdm', 'временное разделение'],
  ['стаффинг', 'выравнивание', 'ксс', 'бцс', 'stuffing'],
  ['мультиплексирование', 'уплотнение', 'mux', 'demux', 'объединение'],
  ['регенератор', 'усилитель', 'edfa', 'раман', 'повторитель'],
  ['синхронизация', 'фапч', 'утс', 'тсс', 'holdover', 'удержание'],
  ['топология', 'кольцо', 'звезда', 'цепь', 'ячеистая', 'резервирование'],
  ['дискретизация', 'растрирование', 'котельников', 'найквист', 'sampling'],
];

const RU_SUFFIXES = [
  'ациями', 'яциями', 'ениями', 'аниями', 'остями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему',
  'ыми', 'ими', 'ация', 'яция', 'ение', 'ание', 'ость', 'ения', 'ания', 'уют', 'иют', 'ать',
  'ять', 'ить', 'еть', 'ывать', 'ивать', 'овать', 'евать', 'ый', 'ий', 'ая', 'яя', 'ое', 'ее',
  'ые', 'ие', 'ов', 'ев', 'ей', 'ом', 'ем', 'ой', 'их', 'ых', 'ую', 'юю', 'ам', 'ям', 'ах',
  'ях', 'ом', 'ем', 'ия', 'ию', 'ии', 'а', 'я', 'у', 'ю', 'ы', 'и', 'е', 'о', 'ь', 'й',
];

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s\-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stemRussian(word: string): string {
  const clean = normalizeText(word).replace(/-/g, '');
  if (clean.length <= 3) return clean;
  for (const suffix of RU_SUFFIXES) {
    if (clean.endsWith(suffix) && clean.length - suffix.length >= 3) {
      return clean.slice(0, -suffix.length);
    }
  }
  return clean;
}

export function tokenizeQuery(query: string): { rawTokens: string[]; stems: string[]; isNaturalLanguage: boolean } {
  const normalized = normalizeText(query);
  if (!normalized) return { rawTokens: [], stems: [], isNaturalLanguage: false };

  const allWords = normalized.split(' ').filter((w) => w.length >= 2);
  const meaningful = allWords.filter((w) => !STOP_WORDS.has(w));
  const rawTokens = meaningful.length > 0 ? meaningful : allWords;
  const stems = Array.from(new Set(rawTokens.map(stemRussian)));
  const isNaturalLanguage = allWords.length >= 3 || /[?]$/.test(query.trim());

  return { rawTokens, stems, isNaturalLanguage };
}

export function expandSynonyms(stems: string[]): Set<string> {
  const expanded = new Set<string>();
  const stemSet = new Set(stems);

  for (const group of SYNONYM_GROUPS) {
    const groupStems = group.map(stemRussian);
    const matchesGroup = groupStems.some((gs) =>
      stemSet.has(gs) || stems.some((qs) => qs.length >= 4 && gs.length >= 4 && (gs.startsWith(qs) || qs.startsWith(gs)))
    );
    if (matchesGroup) {
      for (const gs of groupStems) {
        if (!stemSet.has(gs)) expanded.add(gs);
      }
    }
  }
  return expanded;
}

function buildSnippet(text: string, queryTerms: string[], maxLength = 170): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;

  const lower = normalizeText(clean);
  let matchIdx = -1;
  for (const term of queryTerms) {
    if (term.length < 2) continue;
    const idx = lower.indexOf(term);
    if (idx !== -1) {
      matchIdx = idx;
      break;
    }
  }

  if (matchIdx === -1) {
    return `${clean.slice(0, maxLength).trimEnd()}…`;
  }

  const start = Math.max(0, matchIdx - 48);
  const end = Math.min(clean.length, start + maxLength);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

function scoreField(
  fieldText: string,
  queryNormalized: string,
  rawTokens: string[],
  stems: string[],
  synonymStems: Set<string>,
  baseWeight: number
): { score: number; hitKind: 'exact' | 'stem' | 'synonym' | 'none'; matchedTerm?: string } {
  const normalizedField = normalizeText(fieldText);
  if (!normalizedField) return { score: 0, hitKind: 'none' };

  if (queryNormalized.length >= 3 && normalizedField.includes(queryNormalized)) {
    return { score: baseWeight * 2.2, hitKind: 'exact', matchedTerm: queryNormalized };
  }

  const fieldWords = normalizedField.split(' ').filter((w) => w.length >= 2);
  const fieldStems = fieldWords.map(stemRussian);

  let matchedExactCount = 0;
  let matchedStemCount = 0;
  let matchedSynCount = 0;
  let firstMatched: string | undefined;

  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];
    const stem = stems[i];
    if (normalizedField.includes(token)) {
      matchedExactCount += 1;
      if (!firstMatched) firstMatched = token;
      continue;
    }
    const foundStem = fieldStems.some((fs) => fs === stem || (stem.length >= 4 && fs.startsWith(stem)));
    if (foundStem) {
      matchedStemCount += 1;
      if (!firstMatched) firstMatched = token;
    }
  }

  if (matchedExactCount > 0 || matchedStemCount > 0) {
    const coverage = (matchedExactCount + matchedStemCount * 0.85) / Math.max(1, rawTokens.length);
    return {
      score: baseWeight * (0.7 + coverage),
      hitKind: matchedExactCount > 0 ? 'exact' : 'stem',
      matchedTerm: firstMatched,
    };
  }

  for (const syn of synonymStems) {
    if (fieldStems.some((fs) => fs === syn || (syn.length >= 4 && fs.startsWith(syn)))) {
      matchedSynCount += 1;
      if (!firstMatched) firstMatched = syn;
    }
  }

  if (matchedSynCount > 0) {
    return {
      score: baseWeight * 0.35 * Math.min(1.4, matchedSynCount),
      hitKind: 'synonym',
      matchedTerm: firstMatched,
    };
  }

  return { score: 0, hitKind: 'none' };
}

function getBlockSearchableText(block: ContentBlock): {
  primaryText: string;
  secondaryText: string;
  defaultMatchType: SearchMatchType;
} {
  switch (block.type) {
    case 'heading':
      return { primaryText: block.text, secondaryText: (block.keywords ?? []).join(' '), defaultMatchType: 'Заголовок' };
    case 'definition':
      return {
        primaryText: `${block.term}. ${block.definition}`,
        secondaryText: [...(block.synonyms ?? []), block.notation ?? '', ...(block.keywords ?? [])].join(' '),
        defaultMatchType: 'Определение',
      };
    case 'formula':
      return {
        primaryText: `${block.title ?? ''} ${block.description ?? ''} ${block.latex}`,
        secondaryText: `${block.variables.map((v) => `${v.symbol} ${v.meaning} ${v.unit ?? ''}`).join(' ')} ${block.conditions ?? ''} ${(block.keywords ?? []).join(' ')}`,
        defaultMatchType: 'Формула',
      };
    case 'diagram': {
      const versionText = block.versions
        .map((v) => `${v.label} ${v.caption} ${v.nodes.map((n) => `${n.label} ${n.sublabel ?? ''} ${n.detail ?? ''}`).join(' ')} ${(v.legend ?? []).join(' ')}`)
        .join(' ');
      return {
        primaryText: `${block.figureNumber}. ${block.title}. ${block.caption}`,
        secondaryText: `${versionText} ${(block.keywords ?? []).join(' ')}`,
        defaultMatchType: 'Схема',
      };
    }
    case 'image':
      return {
        primaryText: `${block.figureNumber}. ${block.title}. ${block.caption}`,
        secondaryText: `${block.alt} ${(block.annotations ?? []).join(' ')} ${(block.keywords ?? []).join(' ')}`,
        defaultMatchType: 'Схема',
      };
    case 'table':
    case 'comparative_table':
      return {
        primaryText: `${block.caption}. ${block.headers.join(' · ')}`,
        secondaryText: `${block.rows.map((r) => r.join(' ')).join(' ')} ${block.footnote ?? ''} ${(block.keywords ?? []).join(' ')}`,
        defaultMatchType: 'Таблица',
      };
    case 'process':
      return {
        primaryText: `${block.title}. ${block.description ?? ''}`,
        secondaryText: `${block.steps.map((s) => `${s.number}. ${s.title} ${s.description} ${s.note ?? ''}`).join(' ')} ${(block.keywords ?? []).join(' ')}`,
        defaultMatchType: 'Алгоритм',
      };
    case 'list':
      return {
        primaryText: `${block.title ?? ''} ${block.items.join('; ')}`,
        secondaryText: (block.keywords ?? []).join(' '),
        defaultMatchType: 'Фрагмент текста',
      };
    case 'note':
      return {
        primaryText: `${block.title}. ${block.text}`,
        secondaryText: (block.keywords ?? []).join(' '),
        defaultMatchType: 'Фрагмент текста',
      };
    case 'paragraph':
    default:
      return {
        primaryText: block.text,
        secondaryText: (block.keywords ?? []).join(' '),
        defaultMatchType: 'Фрагмент текста',
      };
  }
}

export function searchKnowledgeBase(kb: TheoryKnowledgeBase, rawQuery: string): SearchResult[] {
  const queryNormalized = normalizeText(rawQuery);
  if (!queryNormalized) return [];

  const { rawTokens, stems, isNaturalLanguage } = tokenizeQuery(rawQuery);
  if (rawTokens.length === 0) return [];

  const synonymStems = expandSynonyms(stems);
  const results: SearchResult[] = [];

  for (const topic of kb.topics) {
    // Topic-level match
    const topicHit = scoreField(
      `${topic.number} ${topic.title} ${topic.subtitle ?? ''}`,
      queryNormalized,
      rawTokens,
      stems,
      synonymStems,
      14
    );
    if (topicHit.score > 0 && topic.subtopics[0]) {
      results.push({
        id: `topic-${topic.id}`,
        topicId: topic.id,
        topicNumber: topic.number,
        topicTitle: topic.title,
        subtopicId: topic.subtopics[0].id,
        subtopicNumber: topic.subtopics[0].number,
        subtopicTitle: topic.subtopics[0].title,
        matchType: topicHit.hitKind === 'synonym' ? 'Синоним' : 'Заголовок',
        matchedTerm: topicHit.matchedTerm,
        snippet: topic.subtitle ?? topic.title,
        score: topicHit.score,
      });
    }

    for (const subtopic of topic.subtopics) {
      const subHit = scoreField(
        `${subtopic.number} ${subtopic.title} ${subtopic.summary ?? ''}`,
        queryNormalized,
        rawTokens,
        stems,
        synonymStems,
        12
      );
      if (subHit.score > 0) {
        results.push({
          id: `subtopic-${subtopic.id}`,
          topicId: topic.id,
          topicNumber: topic.number,
          topicTitle: topic.title,
          subtopicId: subtopic.id,
          subtopicNumber: subtopic.number,
          subtopicTitle: subtopic.title,
          matchType: subHit.hitKind === 'synonym' ? 'Синоним' : 'Заголовок',
          matchedTerm: subHit.matchedTerm,
          snippet: subtopic.summary ?? subtopic.title,
          score: subHit.score,
        });
      }

      for (const block of subtopic.blocks) {
        const { primaryText, secondaryText, defaultMatchType } = getBlockSearchableText(block);
        const primaryHit = scoreField(primaryText, queryNormalized, rawTokens, stems, synonymStems, 10);
        const secondaryHit = scoreField(secondaryText, queryNormalized, rawTokens, stems, synonymStems, 8);
        const bestHit = primaryHit.score >= secondaryHit.score ? primaryHit : secondaryHit;

        if (bestHit.score <= 0) continue;

        let matchType: SearchMatchType = defaultMatchType;
        if (bestHit.hitKind === 'synonym') {
          matchType = 'Синоним';
        } else if (block.type === 'definition' && block.synonyms?.some((s) => normalizeText(s).includes(rawTokens[0]))) {
          matchType = 'Термин';
        } else if (isNaturalLanguage && bestHit.hitKind === 'stem') {
          matchType = 'Смысл запроса';
        }

        const snippetSource = primaryHit.score >= secondaryHit.score ? primaryText : `${primaryText} — ${secondaryText}`;
        results.push({
          id: `block-${block.id}`,
          topicId: topic.id,
          topicNumber: topic.number,
          topicTitle: topic.title,
          subtopicId: subtopic.id,
          subtopicNumber: subtopic.number,
          subtopicTitle: subtopic.title,
          blockId: block.id,
          matchType,
          matchedTerm: bestHit.matchedTerm,
          snippet: buildSnippet(snippetSource, [queryNormalized, ...rawTokens, ...stems]),
          score: bestHit.score + (block.type === 'definition' ? 1.5 : 0),
          sourceLabel: block.trace.fileName,
        });
      }
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 24);
}
