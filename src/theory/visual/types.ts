export type VisualEdgeKind = 'data' | 'control' | 'clock' | 'feedback' | 'optical';

export type FormulaLabId =
  | 'kotelnikov'
  | 'quantization'
  | 'coder8bit'
  | 'stuffing_ami'
  | 'stm_matrix'
  | 'optical_wdm_otn';

export type VisualNodeShape =
  | 'rect'
  | 'hex'
  | 'circle'
  | 'diamond'
  | 'cloud'
  | 'cylinder'
  | 'amp'
  | 'divider'
  | 'filter'
  | 'mux'
  | 'switch'
  | 'storage';

export interface VisualRegionBox {
  /** Left offset in percentage (0–100) relative to the original scan image */
  x: number;
  /** Top offset in percentage (0–100) relative to the original scan image */
  y: number;
  /** Width in percentage (0–100) */
  width: number;
  /** Height in percentage (0–100) */
  height: number;
  label?: string;
}

export interface VisualHotspot extends VisualRegionBox {
  nodeId: string;
  number: number;
  label: string;
}

/** Sub-diagram or instrument panel inside a complex composite PDF illustration (Level 2 → Level 3 → Level 4) */
export interface VisualCompositeGroup {
  id: string;
  label: string;
  shortLabel?: string;
  description: string;
  /** Primary nodes belonging to this sub-diagram/panel */
  nodeIds: string[];
  /** Related nodes in other parts of the overall composition (Level 4 links) */
  linkedNodeIds?: string[];
  /** Optional SVG zoom viewBox to focus straight onto this part while keeping the whole scheme intact */
  focusViewBox?: { x: number; y: number; width: number; height: number };
  /** Optional animation step index demonstrating this part */
  stepIndex?: number;
}

export interface VisualLegendItem {
  symbol: string;
  label: string;
  description?: string;
  color?: string;
  kind?: 'line' | 'dash' | 'dot' | 'box' | 'arrow' | 'hatched';
}

export interface VisualNode {
  id: string;
  label: string;
  sublabel?: string;
  /** Original textbook designation/index (e.g. "ПК", "ГЭТ", "ФД", "Опер", "A1/A2") */
  symbol?: string;
  /** Optional callout number shared between original PDF hotspot and reconstruction */
  number?: number;
  /** SVG coordinates inside viewBox (default 0 0 900 380) */
  x: number;
  y: number;
  width: number;
  height: number;
  role: 'input' | 'process' | 'decision' | 'storage' | 'output' | 'optical' | 'clock';
  /** Optional geometric shape closely mirroring original PDF symbol */
  shape?: VisualNodeShape;
  /** Detailed educational breakdown when selected */
  purpose: string;
  principle: string;
  inputs: string;
  outputs: string;
  connections: string;
  systemRole: string;
  /** Extended nuances from the deep learning specification */
  whereLocated?: string;
  whatHappensOnFailure?: string;
  /** Related node IDs highlighted across sub-panels when this node is selected (Level 4) */
  relatedNodeIds?: string[];
  /** Optional region highlight on the original PDF scan */
  scanRegion?: VisualRegionBox;
}

export interface VisualEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  kind: VisualEdgeKind;
  routing?: 'curve' | 'ortho-hv' | 'ortho-vh' | 'straight';
  bidirectional?: boolean;
  dotStart?: boolean;
  dotEnd?: boolean;
  /** Optional explicit SVG path override (e.g., for curved feedback loops) */
  pathOverride?: string;
  /** Optional label coordinate override */
  labelPos?: { x: number; y: number };
}

export interface SignalToken {
  edgeId: string;
  text: string;
  tone?: 'data' | 'control' | 'clock' | 'optical' | 'alert';
}

export interface AnimationStep {
  id: string;
  title: string;
  explanation: string;
  /** Explicit statement of what changed in the system and why */
  whyChanged: string;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  /** Current bit stream, byte values, wavelength, or state summary */
  sequenceLabel?: string;
  /** Key-value state table displayed under the canvas */
  stateEntries?: Array<{ label: string; value: string }>;
  /** Moving token badges shown along active edges */
  signalTokens?: SignalToken[];
  /** Optional 7-part deep step fields */
  activeElement?: string;
  trigger?: string;
  target?: string;
  result?: string;
  nextStepHint?: string;
  /** Fine details & nuances to notice at this step */
  nuances?: string[];
}

export interface DeepExplanationGuide {
  /** 1. Что изображено — общее назначение */
  whatIsShown: string;
  /** 2. Зачем это нужно — практическая роль */
  whyNeeded: string;
  /** 3. Из чего состоит — подробный разбор элементов */
  componentsSummary: string[];
  /** 4. Как всё связано — взаимосвязи и направления */
  howConnected: string;
  /** 5. Как это работает — пошаговое объяснение */
  howItWorks: string[];
  /** 6. Что происходит при изменении условий — причинно-следственные связи */
  whatIfChanged: string[];
  /** 7. На что обратить внимание — важные мелочи */
  detailsToNotice: string[];
  /** 8. Что необходимо запомнить — ключевые выводы */
  keyTakeaways: string[];
  /** 9. Как объяснить это на экзамене — готовая логика устного ответа */
  examPitch: string;
}

export type VisualQuizKind =
  | 'identify_element'
  | 'purpose'
  | 'direction'
  | 'next_step'
  | 'error'
  | 'graph_change'
  | 'symbol'
  | 'parameter';

export interface VisualComprehensionQuestion {
  id: string;
  kind: VisualQuizKind;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedNodeId?: string;
}

export interface VisualExplanationSpec {
  id: string;
  blockId: string;
  topicId: string;
  subtopicId: string;
  kind: 'diagram' | 'formula' | 'process' | 'table';
  figureLabel: string;
  title: string;
  shortSummary: string;
  /** Source traceability matching the textbook */
  sourceFile: string;
  pdfPage: number;
  bookPage: string;
  originalImageUrl: string;
  /** Optional explicit note about pedagogical simplification */
  simplificationNote?: string;
  /** Optional note if any part of the original scan is hard to read or cropped */
  uncertaintyNote?: string;
  /** Optional ID referencing a bespoke high-fidelity PDF SVG reconstruction module */
  reconstructionId?: string;
  /** Optional synced clickable hotspot regions right on top of the original PDF image */
  hotspots?: VisualHotspot[];
  /** Optional explicit visual symbol legend for schematics & graphs */
  legendItems?: VisualLegendItem[];
  /** Optional multi-level sub-diagram / instrument groups for complex composite illustrations */
  compositeGroups?: VisualCompositeGroup[];
  /** Default viewBox for the interactive SVG canvas */
  viewBox?: { width: number; height: number };
  nodes: VisualNode[];
  edges: VisualEdge[];
  steps: AnimationStep[];
  /** Optional linked interactive formula & graph lab */
  formulaLabId?: FormulaLabId;
  formulaLabTitle?: string;
  /** Optional 9-section deep structured explanation */
  deepGuide?: DeepExplanationGuide;
  /** Optional comprehension micro-quiz tied to study progress */
  quiz?: VisualComprehensionQuestion[];
}

export const EDGE_KIND_META: Record<
  VisualEdgeKind,
  { label: string; stroke: string; dash?: string; width: number; description: string }
> = {
  data: {
    label: 'Поток данных / сигнала',
    stroke: '#2F5D50',
    width: 2.2,
    description: 'Основной путь полезного информационного сигнала или битового потока.',
  },
  optical: {
    label: 'Оптический канал / спектр',
    stroke: '#0F766E',
    width: 2.6,
    description: 'Распространение световых несущих λ по оптическому волокну.',
  },
  control: {
    label: 'Управляющий сигнал',
    stroke: '#B45309',
    dash: '6 4',
    width: 2,
    description: 'Команды переключения, адресация, КСС, SSM/DNU или служебные заголовки.',
  },
  feedback: {
    label: 'Обратная связь',
    stroke: '#7C2D12',
    dash: '4 3',
    width: 2,
    description: 'Петля сравнения или компенсации (например, в ФАПЧ или декодере ОС).',
  },
  clock: {
    label: 'Такт / синхронизация',
    stroke: '#4338CA',
    dash: '2 4',
    width: 1.9,
    description: 'Распределение тактовой частоты и сигналов цикловой синхронизации.',
  },
};

export const VISUAL_QUIZ_KIND_LABELS: Record<VisualQuizKind, string> = {
  identify_element: 'Назови элемент',
  purpose: 'Назначение узла',
  direction: 'Направление процесса',
  next_step: 'Следующий этап',
  error: 'Найди ошибку',
  graph_change: 'Изменение графика',
  symbol: 'Расшифруй обозначение',
  parameter: 'Прогноз по параметру',
};
