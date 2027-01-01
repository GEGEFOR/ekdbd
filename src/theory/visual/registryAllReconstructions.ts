import { VisualExplanationSpec, VisualNode } from './types';

function makeNode(
  n: Omit<VisualNode, 'inputs' | 'outputs' | 'connections' | 'systemRole'> &
    Partial<Pick<VisualNode, 'inputs' | 'outputs' | 'connections' | 'systemRole'>>
): VisualNode {
  return {
    ...n,
    inputs: n.inputs ?? 'Входной сигнал предыдущего элемента схемы.',
    outputs: n.outputs ?? 'Преобразованный или переданный сигнал к следующему узлу.',
    connections: n.connections ?? 'Соединён согласно оригинальной схеме учебника.',
    systemRole: n.systemRole ?? n.purpose,
  };
}

/**
 * Faithful interactive reconstruction overrides for all 10 remaining diagram specs,
 * bringing 100% (28/28) of textbook diagrams to the multi-level PDF-faithful standard.
 * Identity fields (blockId, topicId, subtopicId, sourceFile, pdfPage, bookPage) are preserved from the base registry.
 */
export const RECONSTRUCTION_SPEC_OVERRIDES: Record<string, VisualExplanationSpec> = {
  // =========================================================================
  // Рис. 12 — Все три мировые иерархии PDH (Яп., Евр., Ам.)
  // =========================================================================
  'vis-02-01-pdh': {
    id: 'vis-02-01-pdh',
    blockId: 'blk-02-01-diag-12',
    topicId: 'topic-02-pdh',
    subtopicId: 'sub-02-01-overview',
    kind: 'diagram',
    figureLabel: 'Рис. 12',
    title: 'Схемы PDH: европейская, японская и американская иерархии',
    shortSummary: 'Полная схема ветвления из DS0 (64 кбит/с) в три мировые иерархии PDH с коэффициентами объединения и пунктирными межсистемными связями.',
    sourceFile: 'Evernote__7_-part-1__1__61df6a60.pdf',
    pdfPage: 19,
    bookPage: '21',
    originalImageUrl: '/assets/pdf-diagrams/fig-12.jpg',
    reconstructionId: 'fig-12',
    viewBox: { width: 806, height: 320 },
    legendItems: [
      { symbol: '—▶', label: 'Штатное плезиохронное объединение внутри одной иерархии', kind: 'line', color: '#2F5D50' },
      { symbol: '---▶', label: 'Межсистемные пунктирные связи (Евр. ↔ Яп./Ам.)', kind: 'dash', color: '#B45309' },
      { symbol: '▯ (пункт.)', label: 'Пятая ступень (DSj5, E5) — не стандартизована повсеместно', kind: 'box', color: '#1E2421' },
    ],
    compositeGroups: [
      { id: 'eu', shortLabel: 'Европейская (E1–E5)', label: 'Европейская иерархия PDH (принята в РФ)', description: '30 каналов ОЦК → E1 (2048) → ×4 → E2 → ×4 → E3 → ×4 → E4 → E5.', nodeIds: ['ds0', 'e1', 'e2', 'e3', 'e4'], focusViewBox: { x: 0, y: 106, width: 806, height: 112 }, stepIndex: 1 },
      { id: 'jp', shortLabel: 'Японская (DSj)', label: 'Японская иерархия PDH (DS1 → DSj5)', description: '×24 → DS1 (1544) → ×4 → DS2 → ×5 → DSj3 → ×3 → DSj4 → DSj5.', nodeIds: ['ds0', 'jp-hier'], focusViewBox: { x: 0, y: 14, width: 806, height: 110 }, stepIndex: 0 },
      { id: 'us', shortLabel: 'Американская (DS)', label: 'Американская иерархия PDH (DS1 → DS4)', description: '×24 → DS1 (1544) → ×4 → DS2 → ×7 → DS3 → ×6 → DS4.', nodeIds: ['ds0', 'us-hier'], focusViewBox: { x: 0, y: 185, width: 806, height: 115 }, stepIndex: 3 },
      { id: 'cross', shortLabel: 'Межсистемные связи', label: 'Пунктирные переходы между иерархиями', description: 'E1×3→DS2 (Яп./Ам.), DSj3×4→E4 и DS3×3→E4.', nodeIds: ['e1', 'e4', 'jp-hier', 'us-hier'], linkedNodeIds: ['jp-hier', 'us-hier'], stepIndex: 2 },
    ],
    hotspots: [
      { nodeId: 'ds0', number: 1, label: 'DS0 (64 кбит/с)', x: 3, y: 40, width: 11, height: 20 },
      { nodeId: 'e1', number: 2, label: 'E1 (2048 кбит/с)', x: 19, y: 40, width: 11, height: 20 },
      { nodeId: 'e2', number: 3, label: 'E2 (8448 кбит/с)', x: 36, y: 40, width: 11, height: 20 },
      { nodeId: 'e3', number: 4, label: 'E3 (34368 кбит/с)', x: 52, y: 40, width: 11, height: 20 },
      { nodeId: 'e4', number: 5, label: 'E4 / E5 (139264 / 564992)', x: 69, y: 40, width: 28, height: 20 },
      { nodeId: 'jp-hier', number: 6, label: 'Японская ветвь (DS1–DSj5)', x: 19, y: 12, width: 78, height: 22 },
      { nodeId: 'us-hier', number: 7, label: 'Американская ветвь (DS1–DS4)', x: 19, y: 67, width: 62, height: 22 },
    ],
    nodes: [
      makeNode({ id: 'ds0', number: 1, label: 'DS0 (64 кбит/с)', symbol: 'DS0', x: 18, y: 128, width: 72, height: 52, role: 'input', purpose: 'Базовый цифровой канал ОЦК (один телефонный разговор с ИКМ-кодированием).', principle: '8000 отсчётов/с × 8 бит = 64 кбит/с — единый корень всех трёх мировых иерархий.', relatedNodeIds: ['e1', 'jp-hier', 'us-hier'] }),
      makeNode({ id: 'e1', number: 2, label: 'E1 (2048 кбит/с)', symbol: 'E1', x: 146, y: 129, width: 80, height: 50, role: 'process', purpose: 'Первичная ступень европейской иерархии (30 речевых + 2 служебных канала).', principle: '32 × 64 кбит/с = 2048 кбит/с. Пунктирные линии ×3 позволяют ввести E1 в DS2 (Яп. и Ам.).', relatedNodeIds: ['ds0', 'e2', 'jp-hier', 'us-hier'] }),
      makeNode({ id: 'e2', number: 3, label: 'E2 (8448 кбит/с)', symbol: 'E2', x: 282, y: 129, width: 80, height: 50, role: 'process', purpose: 'Вторичный поток (4×E1, 120 ОЦК).', principle: 'Скорость чуть выше 4×2048 = 8192 кбит/с из-за служебных бит стаффинга (+256 кбит/с).', relatedNodeIds: ['e1', 'e3'] }),
      makeNode({ id: 'e3', number: 4, label: 'E3 (34368 кбит/с)', symbol: 'E3', x: 418, y: 129, width: 84, height: 50, role: 'process', purpose: 'Третичный поток (4×E2, 480 ОЦК).', principle: 'Снова добавляется служебный запас на асинхронное выравнивание скоростей (стаффинг).', relatedNodeIds: ['e2', 'e4'] }),
      makeNode({ id: 'e4', number: 5, label: 'E4 / E5 (139 264 / 564 992 кбит/с)', symbol: 'E4/E5', x: 556, y: 129, width: 226, height: 50, role: 'output', purpose: 'Четвёртая и пунктирная пятая ступени европейской иерархии.', principle: 'E4 принимает 4×E3, а также через межсистемные шлюзы — 4×DSj3 (Яп.) или 3×DS3 (Ам.).', relatedNodeIds: ['e3', 'jp-hier', 'us-hier'] }),
      makeNode({ id: 'jp-hier', number: 6, label: 'Японская иерархия (DS1–DSj5)', symbol: 'Яп.', x: 146, y: 40, width: 636, height: 50, role: 'process', purpose: 'Ветвь Японии: ×24 → 1544 → ×4 → 6312 → ×5 → 32064 → ×3 → 97728 → 397200 кбит/с.', principle: 'Отличается от американской начиная с 3-й ступени (DSj3 = 5×DS2).', relatedNodeIds: ['ds0', 'e1', 'e4'] }),
      makeNode({ id: 'us-hier', number: 7, label: 'Американская иерархия (DS1–DS4)', symbol: 'Ам.', x: 146, y: 220, width: 494, height: 50, role: 'process', purpose: 'Ветвь Северной Америки: ×24 → 1544 → ×4 → 6312 → ×7 → 44736 → ×6 → 274176 кбит/с.', principle: 'Использует коэффициенты ×7 и ×6 на старших ступенях.', relatedNodeIds: ['ds0', 'e1', 'e4'] }),
    ],
    edges: [
      { id: 'l0', from: 'ds0', to: 'e1', kind: 'data', label: '×30' },
      { id: 'l1', from: 'e1', to: 'e2', kind: 'data', label: '×4' },
      { id: 'l2', from: 'e2', to: 'e3', kind: 'data', label: '×4' },
      { id: 'l3', from: 'e3', to: 'e4', kind: 'data', label: '×4' },
      { id: 'l-jp', from: 'ds0', to: 'jp-hier', kind: 'data', label: 'Яп.' },
      { id: 'l-us', from: 'ds0', to: 'us-hier', kind: 'data', label: 'Ам.' },
      { id: 'l-cross', from: 'e1', to: 'e4', kind: 'control', label: 'межсист.' },
    ],
    steps: [
      { id: 's1', title: 'Единый базовый канал DS0 (64 кбит/с)', explanation: 'Все три мировые иерархии стартуют с одного цифрового канала ОЦК 64 кбит/с.', whyChanged: 'В Европе объединяют 30 речевых каналов (+2 служебных), а в Японии и США — по 24 канала.', activeNodeIds: ['ds0', 'e1'], activeEdgeIds: ['l0'], sequenceLabel: 'DS0 → ×30 E1 / ×24 DS1' },
      { id: 's2', title: 'Поэтапное уплотнение E1 → E2 → E3 → E4', explanation: 'В европейской ветви каждая следующая ступень умножает число потоков на 4, добавляя служебные биты стаффинга.', whyChanged: 'Из-за несинхронности генераторов фактическая скорость всегда чуть выше простого умножения.', activeNodeIds: ['e1', 'e2', 'e3'], activeEdgeIds: ['l1', 'l2'], sequenceLabel: '2048 → 8448 → 34368' },
      { id: 's3', title: 'Межсистемные пунктирные связи', explanation: 'Пунктирные стрелки показывают точки стыка между континентами: 3×E1 → DS2 и DSj3/DS3 → E4.', whyChanged: 'Это позволяет передавать международный трафик между регионами с разными стандартами.', activeNodeIds: ['e1', 'e4', 'jp-hier', 'us-hier'], activeEdgeIds: ['l-cross'], sequenceLabel: 'Евр. ↔ Яп. ↔ Ам.' },
      { id: 's4', title: 'Высшие ступени E4 / E5 и DSj5 / DS4', explanation: 'Пунктирные рамки E5 (564 992) и DSj5 (397 200) показывают предельные ступени PDH, которые впоследствии были вытеснены SDH.', whyChanged: 'Из-за жёсткого поэтапного демультиплексирования PDH стал неудобен на скоростях выше 140 Мбит/с.', activeNodeIds: ['e4', 'jp-hier', 'us-hier'], activeEdgeIds: ['l3', 'l-jp', 'l-us'], sequenceLabel: '→ 139,264 Мбит/с+' },
    ],
    deepGuide: {
      whatIsShown: 'Полная сравнительная схема трёх мировых иерархий PDH (японской, европейской и американской), выходящих из общего корня DS0 = 64 кбит/с.',
      whyNeeded: 'Объясняет происхождение «странных» цифр скоростей PDH (8448, 34368, 139264 кбит/с) и показывает историческую несовместимость стандартов разных стран.',
      componentsSummary: ['DS0 — базовый канал 64 кбит/с.', 'Европейская ветвь (в центре): E1–E5 (2048…564992 кбит/с).', 'Японская ветвь (сверху): DS1–DSj5.', 'Американская ветвь (снизу): DS1–DS4.', 'Пунктирные диагональные связи — межсистемный стык.'],
      howConnected: 'Сплошные стрелки идут слева направо по коэффициентам уплотнения, пунктирные — по диагонали между иерархиями.',
      howItWorks: ['1. DS0 формирует 1-ю ступень (×30 в ЕС, ×24 в Яп./Ам.).', '2. На каждой ступени добавляются биты синхронизации и стаффинга.', '3. Пунктирные линии позволяют переходить между ветвями на уровнях DS2 и E4.'],
      whatIfChanged: ['Если убрать стаффинг, скорость E2 была бы ровно 8192 вместо 8448 кбит/с, но малейший уход частот разрушил бы поток.'],
      detailsToNotice: ['Пунктирные прямоугольники у E5 и DSj5 — необязательные пятые ступени.', 'Не путайте DSj3 (32 064, ×5) и DS3 (44 736, ×7)!'],
      keyTakeaways: ['Европейская иерархия строится по формуле ×30, ×4, ×4, ×4.', 'PDH требует полного «разбора» до E1 для выделения одного канала.'],
      examPitch: 'Назовите корень DS0 (64 кбит/с), перечислите ступени E1–E4 с точными скоростями и покажите пунктирные стыки с японской и американской ветвями.',
    },
    quiz: [
      { id: 'q-fig12-1', kind: 'purpose', prompt: 'Почему скорость E2 равна 8448 кбит/с, а не ровно 4 × 2048 = 8192 кбит/с?', options: ['Из-за добавления служебных бит синхронизации и стаффинга', 'Из-за удвоения частоты дискретизации', 'Потому что в E2 входит 35 каналов E1'], correctIndex: 0, explanation: 'На каждой ступени PDH добавляются биты заголовка и выравнивания скоростей (стаффинга).', relatedNodeId: 'e2' },
      { id: 'q-fig12-2', kind: 'identify_element', prompt: 'Что означают пунктирные диагональные стрелки на Рис. 12?', options: ['Резервный оптический путь', 'Межсистемные переходы между европейской, японской и американской ветвями', 'Обратную связь ФАПЧ'], correctIndex: 1, explanation: 'Они показывают стык 3×E1→DS2 и DSj3/DS3→E4 между региональными стандартами PDH.', relatedNodeId: 'e4' },
    ],
  },

  // =========================================================================
  // Рис. 19 — Схема приёмника синхросигнала (цикловая синхронизация)
  // =========================================================================
  'vis-02-03-frame-sync': {
    id: 'vis-02-03-frame-sync',
    blockId: 'blk-02-03-rx',
    topicId: 'topic-02-pdh',
    subtopicId: 'sub-02-03-frame-sync',
    kind: 'diagram',
    figureLabel: 'Рис. 19',
    title: 'Схема приёмника синхросигнала (цикловой синхронизации)',
    shortSummary: 'Точная блок-схема с главной шиной ИКМ, опознавателем, анализатором, решающим устройством, ВТЧ и ГОпр с петлёй фазового сдвига.',
    sourceFile: 'Evernote__7_-part-1__1__61df6a60.pdf',
    pdfPage: 32,
    bookPage: '34',
    originalImageUrl: '/assets/pdf-diagrams/fig-19.jpg',
    reconstructionId: 'fig-19',
    viewBox: { width: 640, height: 340 },
    legendItems: [
      { symbol: 'ВТЧ', label: 'Выделитель тактовой частоты из группового потока', kind: 'box', color: '#0F766E' },
      { symbol: 'ГОпр', label: 'Генераторное оборудование приёмника (формирует окна)', kind: 'box', color: '#2F5D50' },
      { symbol: '→', label: 'Петля обратной связи коррекции фазы на 1 бит', kind: 'line', color: '#B45309' },
    ],
    compositeGroups: [
      { id: 'search', shortLabel: 'Цепь поиска ЦС', label: 'Вход → Опознаватель → Анализатор → Решающее устройство', description: 'Поиск истинного циклового синхросигнала и защита от ложных совпадений.', nodeIds: ['rx', 'cmp', 'check', 'shift'], focusViewBox: { x: 0, y: 12, width: 350, height: 300 }, stepIndex: 0 },
      { id: 'clock', shortLabel: 'ВТЧ и ГОпр', label: 'Тактовый канал: ВТЧ → ГОпр → импульсы', description: 'Выделение тактовой частоты и генерация разрядных и канальных импульсов.', nodeIds: ['rx', 'vtch', 'lock'], focusViewBox: { x: 340, y: 12, width: 300, height: 300 }, stepIndex: 3 },
    ],
    hotspots: [
      { nodeId: 'rx', number: 1, label: 'Групповой ИКМ-сигнал', x: 4, y: 6, width: 92, height: 12 },
      { nodeId: 'cmp', number: 2, label: 'Опознаватель', x: 8, y: 24, width: 32, height: 14 },
      { nodeId: 'check', number: 3, label: 'Анализатор', x: 8, y: 45, width: 32, height: 14 },
      { nodeId: 'shift', number: 4, label: 'Решающее устройство', x: 8, y: 64, width: 32, height: 18 },
      { nodeId: 'vtch', number: 5, label: 'ВТЧ', x: 64, y: 20, width: 23, height: 16 },
      { nodeId: 'lock', number: 6, label: 'ГОпр', x: 60, y: 45, width: 32, height: 18 },
    ],
    nodes: [
      makeNode({ id: 'rx', number: 1, label: 'Групповой ИКМ-сигнал', symbol: 'ИКМ', x: 32, y: 40, width: 568, height: 26, role: 'input', purpose: 'Основная транзитная шина к декодеру с отводами на Опознаватель и ВТЧ.', principle: 'Питает одновременно тракт распознавания ЦС и схему тактовой синхронизации.', relatedNodeIds: ['cmp', 'vtch'] }),
      makeNode({ id: 'cmp', number: 2, label: 'Опознаватель', symbol: 'ОПОЗН.', x: 50, y: 92, width: 208, height: 42, role: 'process', purpose: 'Сравнивает текущую битовую комбинацию с эталонным цикловым синхросигналом (ЦС).', principle: 'Синхронизируется тактовыми импульсами от ВТЧ.', relatedNodeIds: ['rx', 'check', 'vtch'] }),
      makeNode({ id: 'check', number: 3, label: 'Анализатор', symbol: 'АНАЛ.', x: 50, y: 162, width: 208, height: 42, role: 'decision', purpose: 'Защита от ложного ЦС и случайных ошибок (инерционность входа/выхода из синхронизма).', principle: 'Сопоставляет отклик Опознавателя со стробом (окном) от ГОпр.', relatedNodeIds: ['cmp', 'shift', 'lock'] }),
      makeNode({ id: 'shift', number: 4, label: 'Решающее устройство', symbol: 'РУ', x: 50, y: 232, width: 208, height: 58, role: 'decision', purpose: 'При потере синхронизма выдаёт команду на сдвиг фазы ГОпр на 1 тактовый интервал.', principle: 'Замыкает петлю скользящего поиска до устойчивого совпадения ЦС.', relatedNodeIds: ['check', 'lock'] }),
      makeNode({ id: 'vtch', number: 5, label: 'ВТЧ', symbol: 'ВТЧ', x: 410, y: 78, width: 116, height: 50, role: 'clock', purpose: 'Выделитель тактовой частоты из линейного группового сигнала.', principle: 'Передаёт тактовые импульсы одновременно в ГОпр и в Опознаватель.', relatedNodeIds: ['rx', 'cmp', 'lock'] }),
      makeNode({ id: 'lock', number: 6, label: 'ГОпр', symbol: 'ГОпр', x: 382, y: 162, width: 172, height: 56, role: 'output', purpose: 'Генераторное оборудование приёмника: формирует сетку разрядных и канальных импульсов.', principle: 'Выдаёт 5 выходных последовательностей импульсов для правильного разделения всех каналов.', relatedNodeIds: ['vtch', 'check', 'shift'] }),
    ],
    edges: [
      { id: 'e1', from: 'rx', to: 'cmp', kind: 'data', label: 'биты' },
      { id: 'e2', from: 'check', to: 'shift', kind: 'control', label: 'нет ЦС' },
      { id: 'e3', from: 'shift', to: 'lock', kind: 'control', label: 'сдвиг' },
      { id: 'e4', from: 'cmp', to: 'check', kind: 'data', label: 'отклик' },
      { id: 'e5', from: 'vtch', to: 'lock', kind: 'clock', label: 'fт' },
    ],
    steps: [
      { id: 's1', title: 'Отвод сигнала в Опознаватель и ВТЧ', explanation: 'Групповой ИКМ-сигнал идёт к декодеру, а ответвления подают поток в Опознаватель и выделитель тактовой частоты ВТЧ.', whyChanged: 'Без тактовой частоты нельзя даже отличить один бит от другого.', activeNodeIds: ['rx', 'cmp', 'vtch'], activeEdgeIds: ['e1', 'e5'], sequenceLabel: 'ИКМ → Опознаватель + ВТЧ' },
      { id: 's2', title: 'Проверка в Анализаторе через окно ГОпр', explanation: 'Анализатор проверяет, появляется ли ЦС именно в ожидаемом окне от ГОпр и несколько циклов подряд.', whyChanged: 'Это исключает ложную синхронизацию по случайным речевым данным.', activeNodeIds: ['cmp', 'check', 'lock'], activeEdgeIds: ['e4'], sequenceLabel: 'Опознаватель → Анализатор' },
      { id: 's3', title: 'Команда сдвига от Решающего устройства', explanation: 'Если ЦС не подтвердился, Решающее устройство сдвигает фазу ГОпр на один такт (скользящий поиск).', whyChanged: 'Петля крутится до тех пор, пока окно ГОпр не совпадёт с истинным ЦС.', activeNodeIds: ['check', 'shift', 'lock'], activeEdgeIds: ['e2', 'e3'], sequenceLabel: 'РУ → ±1 бит → ГОпр' },
      { id: 's4', title: 'Синхронизм и выдача канальных импульсов', explanation: 'После подтверждения ЦС ГОпр формирует устойчивую сетку разрядных и канальных импульсов для декодера.', whyChanged: 'Все каналы E1 корректно распределяются по своим абонентам.', activeNodeIds: ['vtch', 'lock'], activeEdgeIds: ['e5'], sequenceLabel: 'ГОпр → декодер' },
    ],
    deepGuide: {
      whatIsShown: 'Классическая схема приёмника циклового синхросигнала (Рис. 19), включающая цепь поиска ЦС слева и тактово-генераторную цепь справа.',
      whyNeeded: 'Позволяет приёмнику безошибочно найти начало каждого цикла передачи в сплошном потоке нулей и единиц.',
      componentsSummary: ['Опознаватель — детектор эталонной комбинации ЦС.', 'Анализатор — защита от ложных срабатываний и одиночных помех.', 'Решающее устройство — логика переключения режимов и сдвига фазы.', 'ВТЧ — выделитель тактовой частоты.', 'ГОпр — генераторное оборудование приёмника.'],
      howConnected: 'Две вертикальные ветви связаны тремя горизонтальными связями: такты от ВТЧ в Опознаватель, окно от ГОпр в Анализатор и команда сдвига от РУ в ГОпр.',
      howItWorks: ['1. ВТЧ выделяет такты fт.', '2. Опознаватель ищет код ЦС.', '3. Анализатор сверяет его с окном ГОпр.', '4. При расхождении РУ сдвигает фазу ГОпр до захвата ЦС.'],
      whatIfChanged: ['Без Анализатора одиночный битовый сбой вызвал бы постоянный срыв связи.'],
      detailsToNotice: ['Обратите внимание на 5 стрелок вниз под ГОпр — это сетка разрядных и канальных импульсов.'],
      keyTakeaways: ['Цикловая синхронизация невозможна без предварительной тактовой (ВТЧ).', 'Анализатор обеспечивает помехоустойчивость.'],
      examPitch: 'Опишите взаимодействие левого контура (Опознаватель → Анализатор → РУ) и правого (ВТЧ → ГОпр), обязательно упомянув сдвиг фазы на 1 бит.',
    },
    quiz: [
      { id: 'q-fig19-1', kind: 'purpose', prompt: 'Какой блок защищает приёмник от случайного срабатывания на ложный ЦС внутри речевых данных?', options: ['ВТЧ', 'Анализатор', 'Декодер'], correctIndex: 1, explanation: 'Анализатор проверяет регулярность появления ЦС в ожидаемом окне ГОпр.', relatedNodeId: 'check' },
    ],
  },

  // =========================================================================
  // Рис. 21 — Побитовое (а) и групповое (б) мультиплексирование
  // =========================================================================
  'vis-02-04-stuffing': {
    id: 'vis-02-04-stuffing',
    blockId: 'blk-02-04-diag-21',
    topicId: 'topic-02-pdh',
    subtopicId: 'sub-02-04-stuffing',
    kind: 'diagram',
    figureLabel: 'Рис. 21',
    title: 'Побитовое (а) и групповое (б) временное мультиплексирование',
    shortSummary: 'Обе временные диаграммы из учебника: посимвольное чередование 4 потоков (а) и групповое пословное объединение (б) с позицией синхросигнала и циклом передачи.',
    sourceFile: 'Evernote__7_-part-1__1__61df6a60.pdf',
    pdfPage: 34,
    bookPage: '36',
    originalImageUrl: '/assets/pdf-diagrams/fig-21.jpg',
    reconstructionId: 'fig-21',
    viewBox: { width: 700, height: 540 },
    legendItems: [
      { symbol: '▭', label: 'Цветные импульсы 4 объединяемых цифровых потоков', kind: 'box', color: '#2F5D50' },
      { symbol: '---', label: 'Вертикальные пунктиры: временное выравнивание по тактам', kind: 'dash', color: '#5B635E' },
      { symbol: '{…}', label: 'Фигурные скобки: синхросигнал и перенос группы символов', kind: 'line', color: '#4338CA' },
    ],
    compositeGroups: [
      { id: 'bit', shortLabel: 'а) Побитовое', label: 'Вариант а: посимвольное (побитовое) мультиплексирование', description: 'Из каждого потока по очереди берётся по одному биту; в начале цикла ставится синхросигнал.', nodeIds: ['wr', 'det', 'buf'], focusViewBox: { x: 0, y: 0, width: 700, height: 280 }, stepIndex: 0 },
      { id: 'group', shortLabel: 'б) Групповое', label: 'Вариант б: групповое (пословное) мультиплексирование', description: 'Из каждого потока переносится сразу группа символов (слово/байт) подряд.', nodeIds: ['mux', 'out'], focusViewBox: { x: 0, y: 280, width: 700, height: 260 }, stepIndex: 2 },
    ],
    hotspots: [
      { nodeId: 'buf', number: 2, label: '4 входных потока (а)', x: 18, y: 2, width: 70, height: 24 },
      { nodeId: 'det', number: 3, label: 'Синхросигнал цикла', x: 18, y: 24, width: 70, height: 9 },
      { nodeId: 'wr', number: 1, label: 'Объединённый поток (а)', x: 18, y: 31, width: 70, height: 13 },
      { nodeId: 'mux', number: 4, label: 'Групповой поток (б)', x: 18, y: 78, width: 60, height: 14 },
      { nodeId: 'out', number: 5, label: 'Линейный выход', x: 75, y: 78, width: 16, height: 14 },
    ],
    nodes: [
      makeNode({ id: 'wr', number: 1, label: 'Объединённый поток (а)', symbol: 'Побитово', x: 164, y: 210, width: 494, height: 42, role: 'process', purpose: 'Результирующий сигнал при посимвольном чередовании: биты 1, 2, 3, 4 потоков идут по одному.', principle: 'Используется в PDH благодаря минимальному объёму буферной памяти.', relatedNodeIds: ['buf', 'det'] }),
      makeNode({ id: 'buf', number: 2, label: 'Эластичный буфер / входы', symbol: 'БУФ', x: 28, y: 136, width: 44, height: 24, role: 'input', purpose: 'Выравнивает фазовые флуктуации и накопление символов перед мультиплексированием.', principle: 'В побитовом режиме нужен минимальный буфер; в групповом — минимум на целую группу бит.', relatedNodeIds: ['wr', 'det', 'mux'] }),
      makeNode({ id: 'det', number: 3, label: 'Синхросигнал цикла', symbol: 'ЦС', x: 164, y: 188, width: 494, height: 20, role: 'clock', purpose: 'Служебная комбинация в начале каждого цикла передачи.', principle: 'Позволяет приёмнику отделить начало цикла от данных 1–4 потоков.', relatedNodeIds: ['wr', 'mux'] }),
      makeNode({ id: 'mux', number: 4, label: 'Групповой поток (б)', symbol: 'Группой', x: 164, y: 468, width: 430, height: 40, role: 'process', purpose: 'Объединение целыми группами символов (например, по байту в SDH).', principle: 'Облегчает выделение отдельного канала, но требует более ёмкой буферной памяти.', relatedNodeIds: ['buf', 'det', 'out'] }),
      makeNode({ id: 'out', number: 5, label: 'Линейный выход', symbol: 'Выход', x: 600, y: 472, width: 54, height: 24, role: 'output', purpose: 'Ускоренный агрегатный цифровой поток в линию связи.', principle: 'Скорость равна сумме скоростей входов плюс служебные и стаффинговые биты.', relatedNodeIds: ['mux'] }),
    ],
    edges: [
      { id: 'e1', from: 'buf', to: 'wr', kind: 'data', label: 'биты' },
      { id: 'e2', from: 'wr', to: 'det', kind: 'clock', label: 'ЦС' },
      { id: 'c1', from: 'buf', to: 'det', kind: 'control', label: 'контроль' },
      { id: 'c2', from: 'det', to: 'mux', kind: 'control', label: 'цикл' },
      { id: 'e3', from: 'mux', to: 'out', kind: 'data', label: 'группа' },
    ],
    steps: [
      { id: 's1', title: 'Побитовое считывание 4 потоков (а)', explanation: 'Сначала из 4 входных потоков считывается по одному символу в каждом такте.', whyChanged: 'Вертикальные пунктиры показывают строгую очерёдность вставки битов в общий поток.', activeNodeIds: ['buf', 'wr'], activeEdgeIds: ['e1'], sequenceLabel: 'b₁ b₂ b₃ b₄ b₁…' },
      { id: 's2', title: 'Вставка синхросигнала в начало цикла', explanation: 'Между циклами передачи обязательно вставляется группа бит синхросигнала (фигурная скобка).', whyChanged: 'Без неё приёмник не сможет отличить, какой бит какому из 4 потоков принадлежит.', activeNodeIds: ['det', 'wr'], activeEdgeIds: ['e2', 'c1'], sequenceLabel: '[ЦС] + данные' },
      { id: 's3', title: 'Групповое (пословное) объединение (б)', explanation: 'На нижней диаграмме фигурная скобка переносит целую группу символов 1-го потока, затем 2-го и т. д.', whyChanged: 'Так удобнее работать с байтовыми каналами (как в SDH), но задержка чуть выше.', activeNodeIds: ['mux', 'out'], activeEdgeIds: ['c2', 'e3'], sequenceLabel: '[G₁][G₂][G₃][G₄]' },
    ],
    deepGuide: {
      whatIsShown: 'Сравнение двух базовых способов временного объединения цифровых потоков: побитового (рис. 21 а) и группового (рис. 21 б).',
      whyNeeded: 'Объясняет фундаментальное отличие между архитектурой PDH (побитовое чередование) и SDH (побайтовое/групповое чередование).',
      componentsSummary: ['4 входных потока с цветными импульсами.', 'Синхросигнал в начале каждого цикла передачи.', 'Объединённый цифровой поток (а — побитно, б — группами).', 'Границы цикла передачи (нижняя стрелка).'],
      howConnected: 'Пунктирные линии на обеих диаграммах показывают, откуда именно берётся каждый импульс или группа в общем потоке.',
      howItWorks: ['1. Побитово: минимальный буфер, но сложно выделять целые байты (PDH).', '2. Группой: проще работать с байтовыми каналами 64 кбит/с (SDH).'],
      whatIfChanged: ['При неравных частотах потоков в цикл добавляются команды стаффинга (согласования скоростей).'],
      detailsToNotice: ['Обратите внимание, что длительность импульсов в объединённом потоке в ~4 раза меньше, чем во входных потоках.'],
      keyTakeaways: ['PDH использует побитовое чередование, SDH — побайтовое.', 'Синхросигнал обязательно открывает каждый цикл.'],
      examPitch: 'Покажите на верхней диаграмме сдвиг на 1 бит между потоками и минимальный буфер, а на нижней — перенос целой группы фигурной скобкой.',
    },
    quiz: [
      { id: 'q-fig21-1', kind: 'purpose', prompt: 'Какой вариант мультиплексирования требует меньшего объёма буферной памяти и используется в PDH?', options: ['Побитовое (вариант а)', 'Групповое (вариант б)', 'Оба требуют одинаковый буфер'], correctIndex: 0, explanation: 'Побитовое объединение не ждёт накопления целого слова или байта.', relatedNodeId: 'wr' },
    ],
  },

  // =========================================================================
  // Рис. 34 — Побайтовое чередование при сборке STM-N
  // =========================================================================
  'vis-03-04-stmn': {
    id: 'vis-03-04-stmn',
    blockId: 'blk-03-04-diag-34',
    topicId: 'topic-03-sdh',
    subtopicId: 'sub-03-04-stmn',
    kind: 'diagram',
    figureLabel: 'Рис. 34',
    title: 'Побайтовое чередование при сборке STM-N (STM-4)',
    shortSummary: 'Точная схема сборки 4 потоков STM-1 в STM-4 с фигурными скобками: байты b₀ⁱ…b₃ⁱ из каждой строки собираются в единый ускоренный поток.',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 4,
    bookPage: '66',
    originalImageUrl: '/assets/pdf-diagrams/fig-34.jpg',
    reconstructionId: 'fig-34',
    viewBox: { width: 780, height: 350 },
    legendItems: [
      { symbol: 'b₀ⁱ…b₃ⁱ', label: 'Индекс снизу — номер байта; сверху — номер исходного STM-1', kind: 'box', color: '#2F5D50' },
      { symbol: '}', label: 'Фигурная скобка — побайтовое мультиплексирование (чередование)', kind: 'line', color: '#1E2421' },
    ],
    hotspots: [
      { nodeId: 'm1', number: 1, label: 'STM-1 #1 (байты b¹)', x: 8, y: 8, width: 46, height: 24 },
      { nodeId: 'm2', number: 2, label: 'STM-1 #2 (байты b²)', x: 20, y: 30, width: 34, height: 26 },
      { nodeId: 'm3', number: 3, label: 'STM-1 #3 и #4', x: 8, y: 58, width: 46, height: 38 },
      { nodeId: 'interleave', number: 4, label: 'Побайтовое чередование', x: 54, y: 12, width: 8, height: 78 },
      { nodeId: 'out', number: 5, label: 'Выходной поток STM-4', x: 61, y: 42, width: 35, height: 20 },
    ],
    nodes: [
      makeNode({ id: 'm1', number: 1, label: 'STM-1 #1', symbol: 'bⁱ=1', x: 28, y: 24, width: 300, height: 60, role: 'input', purpose: 'Первый исходный синхронный транспортный модуль (155,52 Мбит/с).', principle: 'Байты b₀¹…b₃¹ выделены зелёным цветом, чтобы отследить их положение на выходе.', relatedNodeIds: ['interleave', 'out'] }),
      makeNode({ id: 'm2', number: 2, label: 'STM-1 #2', symbol: 'bⁱ=2', x: 120, y: 98, width: 220, height: 60, role: 'input', purpose: 'Второй исходный модуль STM-1 (155,52 Мбит/с).', principle: 'Его байты вставляются сразу после байтов первого модуля.', relatedNodeIds: ['interleave', 'out'] }),
      makeNode({ id: 'm3', number: 3, label: 'STM-1 #3 и #4', symbol: 'bⁱ=3,4', x: 28, y: 172, width: 300, height: 130, role: 'input', purpose: 'Третий и четвёртый модули STM-1 в примере сборки STM-4.', principle: 'На оригинальном скане 4-й модуль частично обрезан снизу; реконструкция показывает его целиком.', relatedNodeIds: ['interleave', 'out'] }),
      makeNode({ id: 'interleave', number: 4, label: 'Побайтовое чередование', symbol: 'MUX', x: 436, y: 48, width: 30, height: 234, role: 'process', purpose: 'Строго циклическое чередование байтов от всех N входных модулей.', principle: 'При синхронности входов не требуется стаффинг — байты ложатся в жёсткие позиции цикла.', relatedNodeIds: ['m1', 'm2', 'm3', 'out'] }),
      makeNode({ id: 'out', number: 5, label: 'STM-4 (STM-N)', symbol: 'STM-N', x: 466, y: 140, width: 292, height: 64, role: 'output', purpose: 'Выходной линейный поток: 4 × 155,52 = 622,08 Мбит/с.', principle: 'Сохраняется длительность цикла 125 мкс, но число столбцов растёт в N раз (270 × N).', relatedNodeIds: ['interleave'] }),
    ],
    edges: [
      { id: 'e1', from: 'm1', to: 'interleave', kind: 'data', label: 'b¹' },
      { id: 'e2', from: 'm2', to: 'interleave', kind: 'data', label: 'b²' },
      { id: 'e3', from: 'm3', to: 'interleave', kind: 'data', label: 'b³ / b⁴' },
      { id: 'e4', from: 'interleave', to: 'out', kind: 'data', label: 'STM-4' },
    ],
    steps: [
      { id: 's1', title: 'Формирование строк байтов внутри STM-1 #1–#4', explanation: 'Каждая группа слева свёрнута внутренней фигурной скобкой в последовательный ряд байтов b₀ⁱ b₁ⁱ b₂ⁱ b₃ⁱ…', whyChanged: 'Все четыре модуля обязаны быть синхронны (одна тактовая частота 155,52 Мбит/с).', activeNodeIds: ['m1', 'm2', 'm3'], activeEdgeIds: ['e1', 'e2', 'e3'], sequenceLabel: 'b₀ⁱ b₁ⁱ b₂ⁱ b₃ⁱ' },
      { id: 's2', title: 'Сборка внешней фигурной скобкой (чередование)', explanation: 'Мультиплексор по очереди берёт порции байтов от 1-го, 2-го, 3-го и 4-го модулей.', whyChanged: 'Длительность цикла остаётся 125 мкс, а скорость увеличивается ровно в N раз.', activeNodeIds: ['interleave'], activeEdgeIds: ['e1', 'e2', 'e3'], sequenceLabel: 'N × 155,52 Мбит/с' },
      { id: 's3', title: 'Выходной поток STM-4', explanation: 'Цветная маркировка показывает, что байты каждого STM-1 легко найти на жёстких позициях общего кадра.', whyChanged: 'Никакой повторной пересборки или стаффинга не требуется.', activeNodeIds: ['out'], activeEdgeIds: ['e4'], sequenceLabel: 'b¹ → b² → b³ → b⁴' },
    ],
    deepGuide: {
      whatIsShown: 'Оригинальная схема побайтового чередования SDH при сборке 4 модулей STM-1 в STM-4 (Рис. 34).',
      whyNeeded: 'Наглядно показывает, почему скорость STM-N равна ровно N × 155,52 Мбит/с без «лишних» добавок стаффинга (в отличие от PDH).',
      componentsSummary: ['4 входных пакета байтов b₀ⁱ…b₃ⁱ.', 'Внутренние фигурные скобки — сериализация строк.', 'Внешняя скобка — побайтовое чередование.', 'Выходной поток STM-4 (622,08 Мбит/с).'],
      howConnected: 'Все 4 горизонтальные линии сходятся к большой фигурной скобке справа.',
      howItWorks: ['1. Каждый STM-1 подаётся синхронно.', '2. Внешний мультиплексор чередует байты с сохранением периода 125 мкс.'],
      whatIfChanged: ['Если входы не синхронны, байты «поплывут» и придётся корректировать указатели AU-4.'],
      detailsToNotice: ['Верхний индекс — номер STM-1, нижний — номер байта внутри него.'],
      keyTakeaways: ['В SDH применяется синхронное побайтовое чередование.', 'Скорость STM-4 = 622,08 Мбит/с = ровно 4 × 155,52 Мбит/с.'],
      examPitch: 'Расшифруйте индексы b₀¹…b₃⁴ и подчеркните, что точное кратное умножение скорости возможно благодаря сетевой синхронизации.',
    },
    quiz: [
      { id: 'q-fig34-1', kind: 'symbol', prompt: 'Чему равна точная скорость потока STM-4 на выходе Рис. 34?', options: ['622,08 Мбит/с (ровно 4 × 155,52)', '640 Мбит/с с учётом стаффинга', '155,52 Мбит/с'], correctIndex: 0, explanation: 'При синхронном побайтовом чередовании скорость масштабируется строго кратно N.', relatedNodeId: 'out' },
    ],
  },

  // =========================================================================
  // Рис. 38 — SMUX в режиме внутреннего коммутатора
  // =========================================================================
  'vis-03-05-adm': {
    id: 'vis-03-05-adm',
    blockId: 'blk-03-05-diag-adm',
    topicId: 'topic-03-sdh',
    subtopicId: 'sub-03-05-tm-adm',
    kind: 'diagram',
    figureLabel: 'Рис. 38',
    title: 'Мультиплексор ввода/вывода SMUX в режиме внутреннего коммутатора',
    shortSummary: 'Характерный треугольный блок SMUX с внутренней матрицей соединений между PDH/SDH трибами слева и агрегатными портами Восток/Запад справа.',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 10,
    bookPage: '72',
    originalImageUrl: '/assets/pdf-diagrams/fig-38.jpg',
    reconstructionId: 'fig-38',
    viewBox: { width: 680, height: 320 },
    legendItems: [
      { symbol: '△ SMUX', label: 'Синхронный мультиплексор ввода/вывода (ADM)', kind: 'box', color: '#2F5D50' },
      { symbol: '○', label: 'Оптические агрегатные порты Восток и Запад', kind: 'dot', color: '#0F766E' },
      { symbol: '═', label: 'Двухволоконный оптический агрегатный канал (приём/передача)', kind: 'line', color: '#1E2421' },
    ],
    hotspots: [
      { nodeId: 'west', number: 1, label: 'Порт Запад', x: 42, y: 58, width: 12, height: 18 },
      { nodeId: 'xc', number: 2, label: 'Внутренняя матрица SMUX', x: 34, y: 12, width: 22, height: 66 },
      { nodeId: 'east', number: 3, label: 'Порт Восток', x: 42, y: 18, width: 12, height: 18 },
      { nodeId: 'trib', number: 4, label: 'PDH и SDH трибы', x: 12, y: 16, width: 24, height: 58 },
    ],
    nodes: [
      makeNode({ id: 'west', number: 1, label: 'Агрегатный порт Запад', symbol: 'West', x: 280, y: 208, width: 24, height: 24, role: 'optical', purpose: 'Подключает узел к западному оптическому направлению кольца/цепи SDH.', principle: 'Состоит из пары волокон (приём и передача).', relatedNodeIds: ['xc', 'east'] }),
      makeNode({ id: 'xc', number: 2, label: 'Матрица кросс-коммутации SMUX', symbol: 'SMUX', x: 222, y: 44, width: 168, height: 218, role: 'decision', purpose: 'Гибко коммутирует любые трибутарные каналы PDH/SDH на Запад, Восток или транзитом мимо станции.', principle: 'Диагональные линии внутри треугольника показывают произвольные перекрёстные соединения.', relatedNodeIds: ['west', 'east', 'trib'] }),
      makeNode({ id: 'east', number: 3, label: 'Агрегатный порт Восток', symbol: 'East', x: 280, y: 76, width: 24, height: 24, role: 'optical', purpose: 'Подключает узел к восточному оптическому направлению магистрали.', principle: 'В случае обрыва на Западе трафик переключается на Восток.', relatedNodeIds: ['xc', 'west'] }),
      makeNode({ id: 'trib', number: 4, label: 'PDH и SDH трибы', symbol: 'Tribs', x: 140, y: 66, width: 82, height: 170, role: 'input', purpose: 'Двунаправленные местные порты ввода и вывода трафика (E1, E3, STM-1).', principle: 'Верхняя группа стрелок — потоки PDH, нижняя — более быстрые трибы SDH.', relatedNodeIds: ['xc'] }),
    ],
    edges: [
      { id: 'o1', from: 'west', to: 'xc', kind: 'optical', label: 'Запад' },
      { id: 'o2', from: 'xc', to: 'east', kind: 'optical', label: 'Восток' },
      { id: 'd1', from: 'xc', to: 'trib', kind: 'data', label: 'drop' },
      { id: 'd2', from: 'trib', to: 'xc', kind: 'data', label: 'add' },
    ],
    steps: [
      { id: 's1', title: 'Два оптических направления: Восток и Запад', explanation: 'К вершинам треугольника SMUX подходят двойные оптические линии — приём и передача на Восток и на Запад.', whyChanged: 'Наличие двух сторон отличает ADM/SMUX от простого терминального мультиплексора TM.', activeNodeIds: ['west', 'east'], activeEdgeIds: ['o1', 'o2'], sequenceLabel: 'Запад ↔ SMUX ↔ Восток' },
      { id: 's2', title: 'Кросс-коммутация внутри треугольника', explanation: 'Внутренние связи соединяют нужный местный трибутарный порт либо с Востоком, либо с Западом, либо напрямую друг с другом.', whyChanged: 'В режиме внутреннего коммутатора SMUX может работать как локальный кросс-коннектор.', activeNodeIds: ['xc'], activeEdgeIds: ['o1', 'o2'], sequenceLabel: 'Матрица соединений' },
      { id: 's3', title: 'Ввод и вывод трибов PDH / SDH', explanation: 'Двунаправленные стрелки слева обеспечивают ввод (add) и вывод (drop) местных каналов без полной разборки магистрального STM-N.', whyChanged: 'Это резко удешевляет промежуточные станции на магистрали.', activeNodeIds: ['trib', 'xc'], activeEdgeIds: ['d1', 'd2'], sequenceLabel: 'add / drop PDH & SDH' },
    ],
    deepGuide: {
      whatIsShown: 'Официальное условное обозначение синхронного мультиплексора ввода/вывода SMUX (ADM) в режиме внутреннего коммутатора (Рис. 38).',
      whyNeeded: 'Демонстрирует, как один узел одновременно обслуживает две стороны оптической магистрали и местные каналы PDH/SDH.',
      componentsSummary: ['Треугольный корпус SMUX с внутренней матрицей.', 'Два круглых агрегатных порта: Восток и Запад.', 'Двунаправленные линии PDH и SDH трибов слева.'],
      howConnected: 'Все внешние линии заводятся на перекрёстную матрицу внутри треугольника.',
      howItWorks: ['1. Транзитные потоки проходят между Востоком и Западом.', '2. Местные потоки вводятся/выводятся слева через порты PDH/SDH.'],
      whatIfChanged: ['Если оставить только одну оптическую сторону, SMUX выродится в терминальный мультиплексор TM.'],
      detailsToNotice: ['Двойная линия справа означает пару волокон — одно на приём, другое на передачу.'],
      keyTakeaways: ['SMUX имеет два агрегатных оптических порта (Восток/Запад).', 'Внутренняя матрица допускает произвольную коммутацию трибов.'],
      examPitch: 'Нарисуйте треугольник SMUX с портами Восток/Запад, двойными оптическими линиями и двумя группами двунаправленных трибов PDH и SDH.',
    },
    quiz: [
      { id: 'q-fig38-1', kind: 'purpose', prompt: 'Чем SMUX (ADM) принципиально отличается от терминального мультиплексора TM?', options: ['Двумя агрегатными оптическими направлениями (Восток и Запад)', 'Отсутствием портов PDH', 'Невозможностью вводить/выводить каналы'], correctIndex: 0, explanation: 'У SMUX есть два оптических порта (East и West), что позволяет включать его в линейную цепь и кольцо.', relatedNodeId: 'xc' },
    ],
  },

  // =========================================================================
  // Рис. 43 — Полупроводниковый лазерный усилитель (ППЛУ / SOA)
  // =========================================================================
  'vis-03-06-soa': {
    id: 'vis-03-06-soa',
    blockId: 'blk-03-06-diag-43',
    topicId: 'topic-03-sdh',
    subtopicId: 'sub-03-06-hub-dxc',
    kind: 'diagram',
    figureLabel: 'Рис. 43',
    title: 'Полупроводниковый лазерный усилитель (ППЛУ / SOA)',
    shortSummary: 'Продольный разрез ввода света из волокна в активный слой чипа ППЛУ и увеличенная вставка торца, объясняющая потери стыковки.',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 14,
    bookPage: '76',
    originalImageUrl: '/assets/pdf-diagrams/fig-43.jpg',
    reconstructionId: 'fig-43',
    viewBox: { width: 660, height: 360 },
    legendItems: [
      { symbol: '▭ (сер.)', label: 'Активный усиливающий слой полупроводника', kind: 'box', color: '#6E7973' },
      { symbol: '○', label: 'Пятно света из сердцевины входного волокна', kind: 'dot', color: '#B45309' },
    ],
    compositeGroups: [
      { id: 'side', shortLabel: 'Продольный разрез', label: 'Входное волокно → ППЛУ → выходное волокно', description: 'Прохождение и усиление светового пучка через тонкий активный слой.', nodeIds: ['in', 'active', 'out'], focusViewBox: { x: 40, y: 12, width: 580, height: 145 }, stepIndex: 0 },
      { id: 'face', shortLabel: 'Увеличенный торец', label: 'Выноска: несоответствие размеров пучка и активного слоя', description: 'Почему в ППЛУ возникают высокие потери при вводе излучения из волокна.', nodeIds: ['active'], focusViewBox: { x: 90, y: 156, width: 490, height: 170 }, stepIndex: 1 },
    ],
    hotspots: [
      { nodeId: 'in', number: 1, label: 'Входное волокно', x: 16, y: 4, width: 24, height: 30 },
      { nodeId: 'active', number: 2, label: 'Активный слой ППЛУ', x: 38, y: 6, width: 26, height: 26 },
      { nodeId: 'out', number: 3, label: 'Выходное волокно', x: 62, y: 2, width: 26, height: 32 },
    ],
    nodes: [
      makeNode({ id: 'in', number: 1, label: 'Входное волокно', symbol: 'Вход', x: 90, y: 54, width: 118, height: 64, role: 'optical', purpose: 'Подводит ослабленный оптический сигнал по сердцевине к заштрихованной зоне стыковки.', principle: 'Круглое пятно излучения из волокна значительно шире тонкой плоской щели активного слоя.', relatedNodeIds: ['active'] }),
      makeNode({ id: 'active', number: 2, label: 'Активный слой ППЛУ', symbol: 'SOA', x: 246, y: 62, width: 186, height: 48, role: 'optical', purpose: 'Тонкая полупроводниковая область с накачкой током, где происходит вынужденное усиление фотонов.', principle: 'Увеличенная нижняя выноска наглядно показывает, что круглое пятно волокна лишь частично попадает в узкую серую полосу.', relatedNodeIds: ['in', 'out'] }),
      makeNode({ id: 'out', number: 3, label: 'Выходное волокно', symbol: 'Выход', x: 474, y: 36, width: 108, height: 100, role: 'output', purpose: 'Собирает усиленный пучок обратно в сердцевину магистрального волокна.', principle: 'Из-за повторного несоответствия геометрии здесь также возникают потери ввода.', relatedNodeIds: ['active'] }),
    ],
    edges: [
      { id: 'o1', from: 'in', to: 'active', kind: 'optical', label: 'ввод' },
      { id: 'o2', from: 'active', to: 'out', kind: 'optical', label: 'вывод' },
    ],
    steps: [
      { id: 's1', title: 'Ввод слабого сигнала из сердцевины волокна', explanation: 'Свет выходит из круглой сердцевины входного волокна и проходит через область оптической стыковки.', whyChanged: 'Поскольку сечения пучка и чипа не совпадают, часть энергии сразу теряется.', activeNodeIds: ['in'], activeEdgeIds: ['o1'], sequenceLabel: 'Сердцевина → стык' },
      { id: 's2', title: 'Усиление в тонком активном слое (см. выноску)', explanation: 'Увеличенная вставка снизу показывает круглую область света поверх тонкой горизонтальной полосы активного слоя.', whyChanged: 'Именно эта геометрическая проблема — один из двух главных недостатков ППЛУ (наряду с поляризационной зависимостью).', activeNodeIds: ['active'], activeEdgeIds: ['o1', 'o2'], sequenceLabel: 'Накачка током → усиление' },
      { id: 's3', title: 'Вывод усиленного сигнала в волокно', explanation: 'Усиленный луч фокусируется обратно в сердцевину выходного оптического волокна.', whyChanged: 'В современных магистралях чаще применяют EDFA, но ППЛУ ценятся за компактность и интеграцию на кристалле.', activeNodeIds: ['out'], activeEdgeIds: ['o2'], sequenceLabel: 'Чип → сердцевина (выход)' },
    ],
    deepGuide: {
      whatIsShown: 'Схематический продольный разрез полупроводникового лазерного усилителя ППЛУ (SOA) и увеличенный торец зоны стыковки (Рис. 43).',
      whyNeeded: 'Визуально объясняет, почему у компактного полупроводникового усилителя возникают значительные потери при вводе/выводе сигнала из круглого волокна.',
      componentsSummary: ['Входное волокно и сердцевина.', 'Заштрихованная зона стыковки.', 'Кристалл ППЛУ с тонким активным слоем.', 'Выноска торца с круглым пятном волокна поверх полосы активного слоя.'],
      howConnected: 'Диагональная выносная линия связывает стык на верхней схеме с увеличенным поперечным разрезом внизу.',
      howItWorks: ['1. Свет из волокна попадает в торец ППЛУ.', '2. Попадающая в серую полосу часть усиливается за счёт электрической накачки.', '3. Выходной луч направляется обратно в волокно.'],
      whatIfChanged: ['Если уменьшить толщину активного слоя ещё сильнее, потери стыковки возрастут.'],
      detailsToNotice: ['Обратите внимание на главный визуальный акцент учебника: круг заметно выше серой полосы!'],
      keyTakeaways: ['ППЛУ компактен и накачивается током.', 'Высокие потери стыковки видны прямо на нижней выноске.'],
      examPitch: 'Нарисуйте обе части Рис. 43 и поясните, что круглое пятно из сердцевины лишь частично перекрывает тонкий плоский активный слой ППЛУ.',
    },
    quiz: [
      { id: 'q-fig43-1', kind: 'graph_change', prompt: 'Что объясняет увеличенная нижняя вставка на Рис. 43?', options: ['Длину волны накачки EDFA', 'Несовпадение круглого пучка волокна и тонкого активного слоя (потери стыковки)', 'Схему защиты 1+1'], correctIndex: 1, explanation: 'На торце видно, что значительная часть круглого пятна выходит за пределы узкой серой полосы активного слоя.', relatedNodeId: 'active' },
    ],
  },

  // =========================================================================
  // Рис. 47–49 — Три топологии сети SDH на одной композиции
  // =========================================================================
  'vis-03-07-ring': {
    id: 'vis-03-07-ring',
    blockId: 'blk-03-07-diag-47-49',
    topicId: 'topic-03-sdh',
    subtopicId: 'sub-03-07-topologies',
    kind: 'diagram',
    figureLabel: 'Рис. 47–49',
    title: 'Топологии сети SDH: цепь, «упрощённое кольцо» 1+1 и «звезда»',
    shortSummary: 'Все три оригинальные схемы с одной страницы PDF: последовательная линейная цепь (Рис. 47), кольцо с защитой 1+1 (Рис. 48) и «звезда» с SMUX (Рис. 49).',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 19,
    bookPage: '81',
    originalImageUrl: '/assets/pdf-diagrams/fig-47-49.jpg',
    reconstructionId: 'fig-47-49',
    viewBox: { width: 700, height: 540 },
    legendItems: [
      { symbol: '△ TM', label: 'Терминальный мультиплексор (крайний узел)', kind: 'box', color: '#1E2421' },
      { symbol: '△ TDM/ADM', label: 'Промежуточный узел ввода/вывода каналов', kind: 'box', color: '#2F5D50' },
      { symbol: '═ (жёлт.)', label: 'Резервная ветвь «упрощённого кольца» 1+1', kind: 'line', color: '#B45309' },
    ],
    compositeGroups: [
      { id: 'f47', shortLabel: 'Рис. 47 (цепь)', label: 'Последовательная линейная цепь (TM — TDM — TM)', description: 'Два терминальных мультиплексора TM и промежуточный TDM без резервного обхода.', nodeIds: ['a', 'b', 'c'], focusViewBox: { x: 0, y: 0, width: 700, height: 170 }, stepIndex: 0 },
      { id: 'f48', shortLabel: 'Рис. 48 (кольцо 1+1)', label: '«Упрощённое кольцо» с защитой 1+1', description: 'Верхняя прямая ветвь образует замкнутое кольцо и защищает нижнюю ветвь с TDM.', nodeIds: ['a', 'c', 'd'], focusViewBox: { x: 0, y: 170, width: 700, height: 198 }, stepIndex: 1 },
      { id: 'f49', shortLabel: 'Рис. 49 (звезда)', label: 'Топология «звезда» с концентратором SMUX', description: 'Три узла MUX собирают локальные потоки на концентратор SMUX и далее в ADM.', nodeIds: ['b', 'c', 'd'], focusViewBox: { x: 0, y: 368, width: 700, height: 172 }, stepIndex: 2 },
    ],
    hotspots: [
      { nodeId: 'a', number: 1, label: 'Узел TM (A)', x: 10, y: 2, width: 20, height: 20 },
      { nodeId: 'b', number: 2, label: 'Узел TDM (B)', x: 38, y: 4, width: 24, height: 20 },
      { nodeId: 'c', number: 3, label: 'Узел TM (C)', x: 68, y: 2, width: 20, height: 20 },
      { nodeId: 'd', number: 4, label: 'Кольцо 1+1 и звезда (Рис. 48–49)', x: 12, y: 34, width: 76, height: 26 },
    ],
    nodes: [
      makeNode({ id: 'a', number: 1, label: 'Узел A (TM)', symbol: 'TM A', x: 104, y: 16, width: 72, height: 78, role: 'input', purpose: 'Терминальный узел слева: в цепи (Рис. 47) имеет один оптический выход, в кольце (Рис. 48) — два (Запад и Восток).', principle: 'Собирает локальные каналы доступа и отправляет их в магистраль.', relatedNodeIds: ['b', 'c', 'd'] }),
      makeNode({ id: 'b', number: 2, label: 'Узел B (TDM)', symbol: 'TDM B', x: 300, y: 46, width: 96, height: 58, role: 'process', purpose: 'Промежуточный мультиплексор ввода/вывода в линейной цепи (Рис. 47).', principle: 'В цепи при обрыве любого пролёта связь с одной из сторон теряется.', relatedNodeIds: ['a', 'c'] }),
      makeNode({ id: 'c', number: 3, label: 'Узел C (TM)', symbol: 'TM C', x: 516, y: 16, width: 72, height: 78, role: 'output', purpose: 'Правый терминальный узел цепи (Рис. 47) и кольца 1+1 (Рис. 48).', principle: 'Принимает потоки с обоих направлений в схеме защиты 1+1.', relatedNodeIds: ['a', 'b', 'd'] }),
      makeNode({ id: 'd', number: 4, label: 'Узел D (защита 1+1 / концентратор)', symbol: '1+1', x: 302, y: 258, width: 92, height: 48, role: 'decision', purpose: 'Защитный обход на Рис. 48 (резервная ветвь 1+1 < 50 мс) и концентратор SMUX на Рис. 49.', principle: 'Замкнутое кольцо обеспечивает выживаемость сети при одиночном обрыве кабеля.', relatedNodeIds: ['a', 'c'] }),
    ],
    edges: [
      { id: 'w1', from: 'a', to: 'b', kind: 'optical', label: 'раб.' },
      { id: 'w2', from: 'b', to: 'c', kind: 'optical', label: 'звезда' },
      { id: 'p1', from: 'a', to: 'd', kind: 'optical', label: '1+1' },
      { id: 'p2', from: 'd', to: 'c', kind: 'optical', label: 'обход' },
    ],
    steps: [
      { id: 's1', title: 'Рис. 47 — Последовательная линейная цепь', explanation: 'Самая простая и дешёвая схема: TM — TDM — TM с двусторонними каналами.', whyChanged: 'Недостаток: одиночный обрыв волокна разрывает цепь на две части.', activeNodeIds: ['a', 'b', 'c'], activeEdgeIds: ['w1'], sequenceLabel: 'TM ↔ TDM ↔ TM' },
      { id: 's2', title: 'Рис. 48 — «Упрощённое кольцо» с защитой 1+1', explanation: 'Добавление прямой верхней ветви между двумя TM замыкает кольцо и даёт резервный путь.', whyChanged: 'Переключение на резерв занимает менее 50 мс — абонент не замечает обрыва.', activeNodeIds: ['a', 'c', 'd'], activeEdgeIds: ['p1', 'p2'], sequenceLabel: 'Обрыв → обход < 50 мс' },
      { id: 's3', title: 'Рис. 49 — Топология «звезда» (концентратор SMUX)', explanation: 'Три удалённых MUX сходятся в центральный SMUX, подключённый к магистральному ADM.', whyChanged: 'Оптимальна для сбора местного трафика пригородных узлов к одной центральной станции.', activeNodeIds: ['b', 'c', 'd'], activeEdgeIds: ['w2'], sequenceLabel: '3×MUX → SMUX → ADM' },
    ],
    deepGuide: {
      whatIsShown: 'Полный комплект трёх оригинальных топологий SDH со страницы PDF (Рис. 47, 48 и 49).',
      whyNeeded: 'Позволяет на одном экране сравнить стоимость, простоту и отказоустойчивость цепи, кольца 1+1 и звезды.',
      componentsSummary: ['Рис. 47: линейная цепь без резервирования.', 'Рис. 48: «упрощённое кольцо» с защитой 1+1.', 'Рис. 49: звезда с концентратором SMUX и выходом в ADM.'],
      howConnected: 'Двойные линии обозначают пары оптических волокон (приём + передача).',
      howItWorks: ['1. Цепь дёшева, но не терпит обрыва.', '2. Кольцо 1+1 резервирует трафик встречным направлением.', '3. Звезда концентрирует лучи в одном узле SMUX.'],
      whatIfChanged: ['В кольце 1+1 при обрыве нижней дуги трафик мгновенно уходит по верхней дуге.'],
      detailsToNotice: ['Подписи Запад/Восток у левого и правого TM на Рис. 48 меняются местами относительно верхней и нижней дуги!'],
      keyTakeaways: ['Защита кольца SDH срабатывает быстрее 50 мс.', 'Звезда экономит волокно на уровне сбора трафика.'],
      examPitch: 'Последовательно сравните Рис. 47 (простая цепь), Рис. 48 (добавление резервной дуги 1+1) и Рис. 49 (концентрация через SMUX в ADM).',
    },
    quiz: [
      { id: 'q-fig47-1', kind: 'purpose', prompt: 'Какое главное преимущество Рис. 48 («упрощённое кольцо») перед Рис. 47 (линейная цепь)?', options: ['Автоматическая защита 1+1 при обрыве волокна (< 50 мс)', 'Не требует кабелей', 'Меньше оптических портов на TM'], correctIndex: 0, explanation: 'Верхняя резервная ветвь позволяет сохранить связь при одиночном обрыве.', relatedNodeId: 'd' },
    ],
  },

  // =========================================================================
  // Рис. 59 — WDM-линия с транспондерами, изоляторами и усилителем УО
  // =========================================================================
  'vis-04-01-wdm': {
    id: 'vis-04-01-wdm',
    blockId: 'blk-04-01-diag-wdm',
    topicId: 'topic-04-wdm-otn',
    subtopicId: 'sub-04-01-wdm',
    kind: 'diagram',
    figureLabel: 'Рис. 59',
    title: 'Схема мультиплексирования WDM с транспондерами',
    shortSummary: 'Оригинальная схема с клиентскими блоками STM-N, вертикальными транспондерами, трапециями OMUX/ODMUX, двумя оптическими изоляторами, витками ОВ и усилителем УО.',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 33,
    bookPage: '95',
    originalImageUrl: '/assets/pdf-diagrams/fig-59.jpg',
    reconstructionId: 'fig-59',
    viewBox: { width: 820, height: 260 },
    legendItems: [
      { symbol: '▭ (верт.)', label: 'Транспондер — «окрашивание» λ → λ₁, λ₂, …, λₙ', kind: 'box', color: '#B45309' },
      { symbol: '⊘', label: 'Оптический изолятор (пропускает свет только вперёд)', kind: 'dot', color: '#1E2421' },
      { symbol: '△ УО', label: 'Линейный оптический усилитель', kind: 'box', color: '#2F5D50' },
    ],
    hotspots: [
      { nodeId: 'tr1', number: 1, label: 'Передающий транспондер', x: 17, y: 14, width: 6, height: 64 },
      { nodeId: 'om', number: 3, label: 'Мультиплексор OMUX', x: 24, y: 12, width: 6, height: 68 },
      { nodeId: 'fiber', number: 4, label: 'Волокно, изоляторы и УО', x: 31, y: 26, width: 34, height: 38 },
      { nodeId: 'od', number: 5, label: 'Демультиплексор ODMUX', x: 66, y: 12, width: 6, height: 68 },
      { nodeId: 'tr2', number: 2, label: 'Принимающий транспондер', x: 73, y: 14, width: 6, height: 64 },
    ],
    nodes: [
      makeNode({ id: 'tr1', number: 1, label: 'Передающий транспондер', symbol: 'Tx T', x: 154, y: 38, width: 30, height: 156, role: 'process', purpose: 'Преобразует стандартные «серые» сигналы STM-N (λ) в точные длины волн λ₁, λ₂, …, λₙ сетки WDM.', principle: 'Выполняет «окрашивание» (wavelength conversion) с термостабилизацией лазера.', relatedNodeIds: ['om', 'tr2'] }),
      makeNode({ id: 'tr2', number: 2, label: 'Принимающий транспондер', symbol: 'Rx T', x: 638, y: 38, width: 30, height: 156, role: 'output', purpose: 'Возвращает разделённые волны λ₁…λₙ в стандартные клиентские порты STM-N.', principle: 'Зеркальная функция по отношению к передающему транспондеру.', relatedNodeIds: ['od', 'tr1'] }),
      makeNode({ id: 'om', number: 3, label: 'Оптический мультиплексор OMUX', symbol: 'OMUX', x: 226, y: 34, width: 34, height: 164, role: 'optical', purpose: 'Объединяет множество «окрашенных» несущих λ₁…λₙ в одно магистральное волокно.', principle: 'Пассивная трапеция на основе спектральных фильтров или решётки AWG.', relatedNodeIds: ['tr1', 'fiber'] }),
      makeNode({ id: 'fiber', number: 4, label: 'Линейный тракт (изоляторы + ОВ + УО)', symbol: 'УО', x: 290, y: 80, width: 245, height: 76, role: 'optical', purpose: 'Одно волокно переносит сразу весь пакет Σλ с защитой от обратных отражений (изоляторы) и усилением (УО).', principle: 'Два кружка с диагональными стрелками — оптические изоляторы; петли — катушки волокна.', relatedNodeIds: ['om', 'od'] }),
      makeNode({ id: 'od', number: 5, label: 'Оптический демультиплексор ODMUX', symbol: 'ODMUX', x: 562, y: 34, width: 34, height: 164, role: 'optical', purpose: 'Разделяет суммарный световой пучок Σλ обратно на отдельные волны λ₁, λ₂, …, λₙ.', principle: 'Направляет каждую несущую строго в свой канал приёмного транспондера.', relatedNodeIds: ['fiber', 'tr2'] }),
    ],
    edges: [
      { id: 'o1', from: 'tr1', to: 'om', kind: 'optical', label: 'λ₁' },
      { id: 'o2', from: 'tr2', to: 'om', kind: 'optical', label: 'λ₂' },
      { id: 'o3', from: 'om', to: 'fiber', kind: 'optical', label: 'Σλ' },
      { id: 'o4', from: 'fiber', to: 'od', kind: 'optical', label: 'λ₁…λₙ' },
    ],
    steps: [
      { id: 's1', title: '«Окрашивание» сигналов STM-N в транспондере', explanation: 'Клиенты STM-N выдают одинаковые «серые» сигналы λ. Транспондер сдвигает каждый на свою уникальную длину волны λ₁, λ₂, …, λₙ.', whyChanged: 'Без разных λ каналы смешаются внутри одного волокна.', activeNodeIds: ['tr1', 'om'], activeEdgeIds: ['o1'], sequenceLabel: 'λ → λ₁, λ₂, λₙ' },
      { id: 's2', title: 'Мультиплексирование в OMUX', explanation: 'Трапеция OMUX пассивно сводит все волны в единый групповой пучок Σλ.', whyChanged: 'Вместо N отдельных кабелей используется одно оптическое волокно.', activeNodeIds: ['om', 'fiber'], activeEdgeIds: ['o3'], sequenceLabel: 'OMUX → Σλ' },
      { id: 's3', title: 'Защита изоляторами и усиление в УО', explanation: 'Два оптических изолятора (кружки со стрелками) гасят обратные отражения, а треугольник УО усиливает сразу все волны.', whyChanged: 'Это исключает паразитную генерацию и позволяет строить длинные линии.', activeNodeIds: ['fiber'], activeEdgeIds: ['o3'], sequenceLabel: 'Изолятор → ОВ → УО' },
      { id: 's4', title: 'Демультиплексирование и возврат к STM-N', explanation: 'ODMUX разделяет волны по портам, а принимающий транспондер восстанавливает стандартные интерфейсы STM-N.', whyChanged: 'Оборудование SDH работает «прозрачно», не подозревая о WDM.', activeNodeIds: ['od', 'tr2'], activeEdgeIds: ['o4'], sequenceLabel: 'ODMUX → T → STM-N' },
    ],
    deepGuide: {
      whatIsShown: 'Классическая структурная схема WDM-линии с транспондерами, изоляторами и усилителем УО (Рис. 59).',
      whyNeeded: 'Точно объясняет роль каждого элемента: зачем нужны транспондеры по краям, трапеции OMUX/ODMUX и круглые изоляторы вокруг УО.',
      componentsSummary: ['Клиентские блоки STM-N.', 'Транспондеры передачи и приёма.', 'OMUX и ODMUX (трапеции).', 'Два оптических изолятора (кружки с двумя стрелками).', 'Катушки волокна (петли) и усилитель УО.'],
      howConnected: 'Симметричная сквозная линия слева направо.',
      howItWorks: ['1. «Серый» сигнал окрашивается в λ₁…λₙ.', '2. OMUX объединяет волны в Σλ.', '3. Изоляторы защищают тракт от отражений, УО усиливает все волны разом.', '4. ODMUX и приёмный транспондер выдают исходные STM-N.'],
      whatIfChanged: ['Если убрать изоляторы, отражённый свет вызовет шумы и неустойчивость лазера и УО.'],
      detailsToNotice: ['Обратите внимание на среднюю линию λ без блока STM-N — она подчёркивает, что в WDM можно подавать и прямые оптические каналы.'],
      keyTakeaways: ['Транспондер переводит «серую» λ в «цветную» λᵢ.', 'Кружки с двумя стрелками — оптические изоляторы.'],
      examPitch: 'Опишите путь сигнала от «серого» STM-N через транспондер («окрашивание»), OMUX, изоляторы и УО к ODMUX и обратно к STM-N.',
    },
    quiz: [
      { id: 'q-fig59-1', kind: 'symbol', prompt: 'Что обозначают кружки с двумя диагональными стрелками слева и справа от УО на Рис. 59?', options: ['Оптические изоляторы (защита от обратных отражений)', 'Электрические предохранители', 'Ответвители OSC'], correctIndex: 0, explanation: 'Оптический изолятор пропускает излучение строго в одном направлении и защищает усилитель и лазеры.', relatedNodeId: 'fiber' },
    ],
  },

  // =========================================================================
  // Рис. 70 — Сверхдальняя двухточечная связь WDM (двухволоконная B-A-A-P)
  // =========================================================================
  'vis-04-03-oadm': {
    id: 'vis-04-03-oadm',
    blockId: 'blk-04-03-diag-70-72',
    topicId: 'topic-04-wdm-otn',
    subtopicId: 'sub-04-03-topologies',
    kind: 'diagram',
    figureLabel: 'Рис. 70',
    title: 'Сверхдальняя двухточечная связь WDM (B — A — A — P)',
    shortSummary: 'Точная двухволоконная симметричная схема с терминалами SDH → T → MUX, каскадами усилителей B→A→A→P в оба направления и пунктирными контурами управления.',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 44,
    bookPage: '106',
    originalImageUrl: '/assets/pdf-diagrams/fig-70.jpg',
    reconstructionId: 'fig-70',
    uncertaintyNote: 'Верхний край скана fig-70.jpg слегка подрезан в исходном PDF; векторная реконструкция симметрично восстанавливает верхнюю ветвь λ₁–λ₃ и трапеции MUX.',
    viewBox: { width: 860, height: 330 },
    legendItems: [
      { symbol: 'T', label: 'Транспондер (отсутствует на прямой волне λ₃₂)', kind: 'box', color: '#B45309' },
      { symbol: 'B / A / P', label: 'Booster (бустер) / Line Amp (линейный) / Preamp (предусилитель)', kind: 'box', color: '#1E2421' },
      { symbol: '---', label: 'Пунктирная рамка: контур телеметрии и управления пунктом', kind: 'dash', color: '#7D8680' },
    ],
    compositeGroups: [
      { id: 'left', shortLabel: 'Левый терминал', label: 'Левый терминал: SDH → T → MUX', description: 'Подача 31 транспондерного канала (λ₁…λ₃₁) и одного прямого (λ₃₂) в трапецию MUX.', nodeIds: ['in', 'drop'], focusViewBox: { x: 0, y: 0, width: 290, height: 300 }, stepIndex: 0 },
      { id: 'line', shortLabel: 'Усилители B–A–A–P', label: 'Двухволоконный тракт: B → A → A → P', description: 'Симметричная передача в прямом (верхняя пара) и обратном (нижняя пара) направлениях.', nodeIds: ['oadm', 'drop'], focusViewBox: { x: 180, y: 0, width: 510, height: 300 }, stepIndex: 1 },
      { id: 'right', shortLabel: 'Правый терминал', label: 'Правый терминал: MUX → T → SDH', description: 'Разделение длин волн λ₁…λ₃₂ и возврат к клиентским портам SDH.', nodeIds: ['out', 'drop'], focusViewBox: { x: 570, y: 0, width: 290, height: 300 }, stepIndex: 2 },
    ],
    hotspots: [
      { nodeId: 'in', number: 1, label: 'Левый терминал SDH / T / MUX', x: 3, y: 2, width: 18, height: 66 },
      { nodeId: 'oadm', number: 2, label: 'Усилители B → A → A → P', x: 22, y: 2, width: 56, height: 52 },
      { nodeId: 'out', number: 3, label: 'Правый терминал MUX / T / SDH', x: 79, y: 2, width: 18, height: 66 },
      { nodeId: 'drop', number: 4, label: 'Пунктирный контур управления', x: 10, y: 50, width: 80, height: 26 },
    ],
    nodes: [
      makeNode({ id: 'in', number: 1, label: 'Левый терминал (SDH + T + MUX)', symbol: 'MUX L', x: 22, y: 42, width: 130, height: 200, role: 'input', purpose: 'Собирает до 32 каналов SDH в одно волокно; каналы λ₁…λ₃₁ проходят через транспондеры T, а λ₃₂ — напрямую.', principle: 'Показывает, что один клиентский порт с нужной волной λ₃₂ может обходиться без транспондера.', relatedNodeIds: ['oadm', 'drop'] }),
      makeNode({ id: 'oadm', number: 2, label: 'Каскад усилителей B → A → A → P', symbol: 'B·A·A·P', x: 252, y: 66, width: 340, height: 150, role: 'optical', purpose: 'Сверхдальний двухволоконный тракт: бустер B (после MUX), два промежуточных A и предусилитель P (перед MUX).', principle: 'Верхняя и нижняя линии работают во встречных направлениях, обеспечивая дуплекс.', relatedNodeIds: ['in', 'out', 'drop'] }),
      makeNode({ id: 'out', number: 3, label: 'Правый терминал (MUX + T + SDH)', symbol: 'MUX R', x: 708, y: 42, width: 130, height: 200, role: 'output', purpose: 'Зеркальный приёмно-передающий терминал, разделяющий волны обратно в потоки SDH.', principle: 'Встречный сигнал отправляется по нижней линии через свой бустер B.', relatedNodeIds: ['oadm', 'drop'] }),
      makeNode({ id: 'drop', number: 4, label: 'Пунктирный контур управления узлами', symbol: 'OSC', x: 82, y: 248, width: 696, height: 34, role: 'clock', purpose: 'Объединяет терминалы и усилительные пункты в единую систему мониторинга и телеметрии.', principle: 'На оригинальном скане нарисован тонкой пунктирной линией под узлами.', relatedNodeIds: ['in', 'oadm', 'out'] }),
    ],
    edges: [
      { id: 'o1', from: 'in', to: 'oadm', kind: 'optical', label: 'B → A' },
      { id: 'o2', from: 'oadm', to: 'out', kind: 'optical', label: 'A → P' },
      { id: 'd1', from: 'out', to: 'oadm', kind: 'optical', label: '← B' },
      { id: 'd2', from: 'oadm', to: 'in', kind: 'optical', label: '← P' },
    ],
    steps: [
      { id: 's1', title: 'Формирование 32-канального пучка на терминале', explanation: '31 порт SDH проходит через транспондеры T (λ₁…λ₃₁), а канал λ₃₂ подаётся в MUX напрямую — его лазер уже соответствует сетке WDM.', whyChanged: 'Прямой стык экономит транспондер, когда оборудование SDH имеет встроенный WDM-лазер.', activeNodeIds: ['in'], activeEdgeIds: ['o1'], sequenceLabel: 'SDH → T → MUX (λ₁…λ₃₂)' },
      { id: 's2', title: 'Двухволоконный каскад B → A → A → P', explanation: 'Сигнал проходит бустер B (подъём на выходе), два линейных усилителя A на трассе и предусилитель P перед приёмником.', whyChanged: 'Разделение ролей B/A/P оптимизирует мощность и отношение сигнал/шум OSNR.', activeNodeIds: ['oadm'], activeEdgeIds: ['o1', 'o2'], sequenceLabel: 'B → A → A → P' },
      { id: 's3', title: 'Встречный дуплекс и приёмный терминал', explanation: 'По нижней паре волокон трафик идёт справа налево по зеркальному каскаду P ← A ← A ← B.', whyChanged: 'Пунктирные рамки связывают оба терминала и оба линейных пункта в систему телеметрии.', activeNodeIds: ['out', 'drop'], activeEdgeIds: ['d1', 'd2'], sequenceLabel: '← P ← A ← A ← B' },
    ],
    deepGuide: {
      whatIsShown: 'Оригинальная схема сверхдальней двухточечной системы WDM (Рис. 70, книга стр. 106) с каскадом усилителей B–A–A–P и двумя направлениями передачи.',
      whyNeeded: 'Иллюстрирует реальное построение магистрального дуплексного пролёта и отличие бустера B, линейного усилителя A и предусилителя P.',
      componentsSummary: ['Левый и правый терминалы: SDH + T + MUX.', 'Два направления по два волокна (прямое и обратное).', 'Три типа усилителей: B (booster), A (line amp), P (preamp).', 'Пунктирный контур управления узлами.'],
      howConnected: 'Симметричная встречная архитектура с 32 каналами λ₁…λ₃₂.',
      howItWorks: ['1. MUX сводит 32 волны.', '2. B усиливает на выходе, A — в пролёте, P — перед демультиплексором.', '3. Обратное направление работает полностью симметрично.'],
      whatIfChanged: ['На коротких линиях усилители A убирают; на сверхдлинных — наращивают их количество.'],
      detailsToNotice: ['На ветви λ₃₂ нет квадратика «T» — это прямой цветной интерфейс SDH без внешнего транспондера!'],
      keyTakeaways: ['B — на выходе передатчика, A — на трассе, P — перед приёмником.', 'Верхний край оригинала в PDF подрезан — реконструкция аккуратно его восстанавливает.'],
      examPitch: 'Объясните назначение усилителей B, A и P в обоих направлениях и отметьте особенность канала λ₃₂ без транспондера.',
    },
    quiz: [
      { id: 'q-fig70-1', kind: 'identify_element', prompt: 'Какую роль выполняет треугольник P перед правым мультиплексором MUX на Рис. 70?', options: ['Предусилитель (Preamplifier), поднимающий слабый сигнал перед разделением', 'Переключатель резерва', 'Фильтр водяного пика'], correctIndex: 0, explanation: 'Бустер B стоит после передающего MUX, A — в линии, а предусилитель P — непосредственно перед приёмным MUX.', relatedNodeId: 'oadm' },
    ],
  },

  // =========================================================================
  // Рис. 79 — Структура контейнера OTN (4 × 4080 байт)
  // =========================================================================
  'vis-04-05-otn': {
    id: 'vis-04-05-otn',
    blockId: 'blk-04-05-diag-otn',
    topicId: 'topic-04-wdm-otn',
    subtopicId: 'sub-04-05-otn',
    kind: 'diagram',
    figureLabel: 'Рис. 79',
    title: 'Структура контейнера OTN (4 строки × 4080 столбцов)',
    shortSummary: 'Точная сетка кадра ITU-T G.709: Framing (1–7), OTU OH (8–14), ODU OH (строки 2–4, ст. 1–14), вертикальный OPU OH (15–16), Payload (17–3824) и OTU FEC (3825–4080).',
    sourceFile: 'Evernote__7_-part-2.pdf',
    pdfPage: 56,
    bookPage: '117–119',
    originalImageUrl: '/assets/pdf-diagrams/fig-79.jpg',
    reconstructionId: 'fig-79',
    viewBox: { width: 760, height: 320 },
    legendItems: [
      { symbol: '1–14', label: 'Заголовки кадра: Framing, OTU OH и ODU OH', kind: 'box', color: '#4338CA' },
      { symbol: '15–16', label: 'OPU OH — заголовок адаптации клиентского трафика', kind: 'box', color: '#0F766E' },
      { symbol: '3825–4080', label: 'OTU FEC — избыточный код коррекции ошибок RS(255,239)', kind: 'box', color: '#B45309' },
    ],
    compositeGroups: [
      { id: 'oh', shortLabel: 'Заголовки (1–16)', label: 'Служебная зона: Framing + OTU OH + ODU OH + OPU OH', description: 'Первые 16 столбцов отвечают за синхронизацию, контроль секции, сквозной путь и адаптацию клиента.', nodeIds: ['och', 'otu', 'odu', 'opu'], focusViewBox: { x: 40, y: 12, width: 320, height: 260 }, stepIndex: 1 },
      { id: 'data', shortLabel: 'Payload и FEC', label: 'Полезная нагрузка (17–3824) и код FEC (3825–4080)', description: '3808 столбцов данных клиента и 256 столбцов коррекции ошибок Рида–Соломона.', nodeIds: ['client', 'otu'], focusViewBox: { x: 290, y: 12, width: 470, height: 260 }, stepIndex: 2 },
    ],
    hotspots: [
      { nodeId: 'och', number: 5, label: 'Framing (ст. 1–7, стр. 1)', x: 14, y: 16, width: 14, height: 22 },
      { nodeId: 'odu', number: 3, label: 'ODU OH (ст. 1–14, стр. 2–4)', x: 14, y: 38, width: 26, height: 42 },
      { nodeId: 'opu', number: 2, label: 'OPU OH (ст. 15–16)', x: 39, y: 16, width: 7, height: 64 },
      { nodeId: 'client', number: 1, label: 'Payload (ст. 17–3824)', x: 46, y: 16, width: 24, height: 64 },
      { nodeId: 'otu', number: 4, label: 'OTU OH + OTU FEC (ст. 3825–4080)', x: 70, y: 16, width: 25, height: 64 },
    ],
    nodes: [
      makeNode({ id: 'client', number: 1, label: 'Payload (ст. 17–3824)', symbol: 'Payload', x: 322, y: 68, width: 214, height: 184, role: 'input', purpose: 'Полезная нагрузка (3808 столбцов × 4 строки = 15 232 байта) для любых клиентских протоколов.', principle: 'Прозрачно переносит SDH/SONET, 10GE, 40GE, Fibre Channel.', relatedNodeIds: ['opu'] }),
      makeNode({ id: 'opu', number: 2, label: 'OPU OH (ст. 15–16)', symbol: 'OPU OH', x: 276, y: 68, width: 46, height: 184, role: 'process', purpose: 'Управляет адаптацией и типом клиентского сигнала (PSI, PT, выравнивание скоростей).', principle: 'Вместе с Payload образует контейнер OPUk (столбцы 15–3824).', relatedNodeIds: ['client', 'odu'] }),
      makeNode({ id: 'odu', number: 3, label: 'ODU OH (ст. 1–14, стр. 2–4)', symbol: 'ODU OH', x: 96, y: 114, width: 180, height: 138, role: 'decision', purpose: 'Сквозной контроль пути (PM), 6 уровней тандемного мониторинга (TCM1–6) и защита APS.', principle: 'Вместе с OPUk образует блок данных ODUk (столбцы 1–3824).', relatedNodeIds: ['opu', 'otu'] }),
      makeNode({ id: 'otu', number: 4, label: 'OTU OH + OTU FEC', symbol: 'FEC', x: 536, y: 68, width: 176, height: 184, role: 'output', purpose: 'OTU OH (строка 1, ст. 8–14) контролирует секцию регенерации, а OTU FEC (ст. 3825–4080) исправляет битовые ошибки.', principle: 'Код Рида–Соломона RS(255,239) даёт энергетический выигрыш ~6 дБ и удлиняет пролёт.', relatedNodeIds: ['odu', 'och'] }),
      makeNode({ id: 'och', number: 5, label: 'Framing (ст. 1–7, стр. 1)', symbol: 'FAS/MFAS', x: 96, y: 68, width: 90, height: 46, role: 'clock', purpose: 'Байты выравнивания кадра (FAS) и мультикадра (MFAS) в начале первой строки.', principle: 'Обеспечивают безошибочную синхронизацию на приёмной стороне OTN.', relatedNodeIds: ['otu'] }),
    ],
    edges: [
      { id: 'e1', from: 'client', to: 'opu', kind: 'data', label: 'клиент' },
      { id: 'e2', from: 'opu', to: 'odu', kind: 'data', label: 'OH' },
      { id: 'e3', from: 'odu', to: 'otu', kind: 'control', label: 'FEC' },
      { id: 'o1', from: 'otu', to: 'och', kind: 'optical', label: 'OTUk' },
    ],
    steps: [
      { id: 's1', title: 'Упаковка клиента в Payload и OPU OH', explanation: 'Клиентский трафик занимает столбцы 17–3824, а слева добавляются 2 столбца заголовка OPU OH (15–16).', whyChanged: 'Образуется универсальный контейнер OPUk, не зависящий от протокола клиента.', activeNodeIds: ['client', 'opu'], activeEdgeIds: ['e1'], sequenceLabel: 'Payload + OPU OH = OPUk' },
      { id: 's2', title: 'Добавление ODU OH (строки 2–4, ст. 1–14)', explanation: 'К OPUk приписывается заголовок мониторинга пути и 6 уровней тандемного контроля TCM.', whyChanged: 'Оператор может следить за качеством участка любого субподрядчика на трассе.', activeNodeIds: ['odu'], activeEdgeIds: ['e2'], sequenceLabel: 'OPUk + ODU OH = ODUk' },
      { id: 's3', title: 'Защита кодом FEC и синхронизация Framing', explanation: 'Добавляются строка 1 (Framing + OTU OH) и 256 столбцов кода Рида–Соломона OTU FEC (3825–4080).', whyChanged: 'Скорость вырастает в 255/238 раза (например, 9,953 → 10,709 Гбит/с для OTU2), но дальность резко увеличивается.', activeNodeIds: ['otu', 'och'], activeEdgeIds: ['e3', 'o1'], sequenceLabel: '→ 4 × 4080 = 16 320 байт' },
    ],
    deepGuide: {
      whatIsShown: 'Каноническая таблица-схема «цифровой обёртки» OTN по стандарту ITU-T G.709 (Рис. 79): матрица 4 × 4080 байт.',
      whyNeeded: 'Чётко разделяет вложенные уровни OPUk → ODUk → OTUk и показывает, почему OTU FEC занимает 256 столбцов в конце кадра.',
      componentsSummary: ['Framing (ст. 1–7, стр. 1).', 'OTU OH (ст. 8–14, стр. 1).', 'ODU OH (ст. 1–14, стр. 2–4).', 'OPU OH (ст. 15–16, стр. 1–4).', 'Payload (ст. 17–3824, стр. 1–4).', 'OTU FEC (ст. 3825–4080, стр. 1–4).'],
      howConnected: 'Нижние скобки показывают вложение: OPUk ⊂ ODUk ⊂ OTUk.',
      howItWorks: ['1. Размер кадра ВСЕГДА 4 × 4080 байт.', '2. Для более высоких скоростей (OTU1→OTU2→OTU3→OTU4) уменьшается длительность кадра, а не его размер!'],
      whatIfChanged: ['Без поля OTU FEC ошибки в длинном волокне нельзя исправить на лету — придётся чаще ставить электрические регенераторы.'],
      detailsToNotice: ['Подпись OPU OH в оригинале повёрнута вертикально; границы столбцов — 1, 15, 17, 3825, 4080.'],
      keyTakeaways: ['Размер кадра OTN фиксирован: 4 × 4080 = 16 320 байт.', 'FEC занимает 256 столбцов (6,27% кадра) и даёт огромный запас по ошибкам.'],
      examPitch: 'Начертите прямоугольник 4 × 4080 с границами 1 / 15 / 17 / 3825 / 4080, подпишите все 6 областей и поясните вложение OPUk → ODUk → OTUk.',
    },
    quiz: [
      { id: 'q-fig79-1', kind: 'purpose', prompt: 'Какие столбцы занимает поле коррекции ошибок OTU FEC на Рис. 79?', options: ['1–14', '15–16', '3825–4080 (256 столбцов)'], correctIndex: 2, explanation: 'Поле OTU FEC расположено в правой части матрицы (столбцы 3825–4080, все 4 строки).', relatedNodeId: 'otu' },
      { id: 'q-fig79-2', kind: 'graph_change', prompt: 'Как меняется размер кадра OTN (в байтах) при переходе от OTU1 (2,67G) к OTU2 (10,7G)?', options: ['Увеличивается в 4 раза', 'Остаётся тем же (4 × 4080 байт), сокращается время передачи', 'Уменьшается вдвое'], correctIndex: 1, explanation: 'В OTN матрица всегда 4 × 4080 байт — с ростом скорости кадры просто передаются чаще.', relatedNodeId: 'client' },
    ],
  },
};
