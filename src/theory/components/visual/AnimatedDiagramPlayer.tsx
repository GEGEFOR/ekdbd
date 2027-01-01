import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  EyeOff,
  Hash,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getReconstructionComponent } from '../../visual/reconstructions';
import { ReconstructionLayers } from '../../visual/reconstructions/reconstructionShared';
import {
  EDGE_KIND_META,
  VisualEdge,
  VisualEdgeKind,
  VisualExplanationSpec,
  VisualNode,
} from '../../visual/types';

interface AnimatedDiagramPlayerProps {
  spec: VisualExplanationSpec;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  compact?: boolean;
}

const ROLE_STYLES: Record<
  VisualNode['role'],
  { fill: string; stroke: string; labelColor: string }
> = {
  input: { fill: '#FFFFFF', stroke: '#2F5D50', labelColor: '#1E2421' },
  process: { fill: '#FFFFFF', stroke: '#6E7973', labelColor: '#1E2421' },
  decision: { fill: '#FEF9EE', stroke: '#B45309', labelColor: '#78350F' },
  storage: { fill: '#F5F3FF', stroke: '#5B21B6', labelColor: '#3B0764' },
  output: { fill: '#EDF4F1', stroke: '#2F5D50', labelColor: '#1E2421' },
  optical: { fill: '#F0FDFA', stroke: '#0F766E', labelColor: '#115E59' },
  clock: { fill: '#EEF2FF', stroke: '#4338CA', labelColor: '#312E81' },
};

function buildEdgePath(
  edge: VisualEdge,
  nodesById: Map<string, VisualNode>
): { d: string; lx: number; ly: number } {
  if (edge.pathOverride) {
    return {
      d: edge.pathOverride,
      lx: edge.labelPos?.x ?? 450,
      ly: edge.labelPos?.y ?? 20,
    };
  }
  const from = nodesById.get(edge.from);
  const to = nodesById.get(edge.to);
  if (!from || !to) return { d: '', lx: 0, ly: 0 };

  const fc = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const tc = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
  const dx = tc.x - fc.x;
  const dy = tc.y - fc.y;

  let sx = fc.x;
  let sy = fc.y;
  let ex = tc.x;
  let ey = tc.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) {
      sx = from.x + from.width;
      ex = to.x;
    } else {
      sx = from.x;
      ex = to.x + to.width;
    }
    const midX = (sx + ex) / 2;
    const d = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ey}, ${ex} ${ey}`;
    return {
      d,
      lx: edge.labelPos?.x ?? midX,
      ly: edge.labelPos?.y ?? (sy + ey) / 2 - 9,
    };
  }

  if (dy >= 0) {
    sy = from.y + from.height;
    ey = to.y;
  } else {
    sy = from.y;
    ey = to.y + to.height;
  }
  const midY = (sy + ey) / 2;
  const d = `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
  return {
    d,
    lx: edge.labelPos?.x ?? (sx + ex) / 2 + 8,
    ly: edge.labelPos?.y ?? midY,
  };
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AnimatedDiagramPlayer({
  spec,
  selectedNodeId,
  onSelectNode,
  compact = false,
}: AnimatedDiagramPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [stepMode, setStepMode] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [svgZoom, setSvgZoom] = useState(1);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [staticMode, setStaticMode] = useState(getPrefersReducedMotion);
  const [layers, setLayers] = useState<ReconstructionLayers>({
    showLabels: true,
    showDirections: true,
    showNumbers: true,
    hideTextQuiz: false,
    staticMode: getPrefersReducedMotion(),
  });

  const BespokeReconstruction = getReconstructionComponent(spec.reconstructionId);

  const viewW = spec.viewBox?.width ?? 900;
  const viewH = spec.viewBox?.height ?? 340;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
    setHasStarted(false);
    setShowAllSteps(false);
    setSvgZoom(1);
    setActiveGroupId(null);
  }, [spec.id]);

  useEffect(() => {
    if (!isPlaying || stepMode || staticMode || spec.steps.length <= 1) return;
    const intervalMs = Math.round(2800 / speed);
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= spec.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, stepMode, staticMode, speed, spec.steps.length]);

  const nodesById = useMemo(
    () => new Map(spec.nodes.map((n) => [n.id, n])),
    [spec.nodes]
  );

  const usedEdgeKinds = useMemo(() => {
    const set = new Set<VisualEdgeKind>();
    for (const e of spec.edges) set.add(e.kind);
    return Array.from(set);
  }, [spec.edges]);

  const currentStep = spec.steps[stepIndex];
  const activeNodes = useMemo(
    () => new Set(currentStep?.activeNodeIds ?? []),
    [currentStep]
  );
  const activeEdges = useMemo(
    () => new Set(currentStep?.activeEdgeIds ?? []),
    [currentStep]
  );

  const selectedNode = selectedNodeId ? nodesById.get(selectedNodeId) ?? null : null;

  const activeGroup = useMemo(
    () =>
      activeGroupId && spec.compositeGroups
        ? spec.compositeGroups.find((g) => g.id === activeGroupId) ?? null
        : null,
    [activeGroupId, spec.compositeGroups]
  );

  const effectiveLinkedNodeIds = useMemo(() => {
    const ids = new Set<string>();
    if (selectedNode?.relatedNodeIds) {
      for (const id of selectedNode.relatedNodeIds) ids.add(id);
    }
    if (activeGroup?.linkedNodeIds) {
      for (const id of activeGroup.linkedNodeIds) ids.add(id);
    }
    return ids.size > 0 ? Array.from(ids) : null;
  }, [selectedNode, activeGroup]);

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setStaticMode(false);
    setStepMode(false);
    setHasStarted(true);
    if (stepIndex >= spec.steps.length - 1) setStepIndex(0);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setHasStarted(false);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setHasStarted(true);
    setStepIndex((prev) => Math.min(spec.steps.length - 1, prev + 1));
  };

  const toggleLayer = (key: keyof ReconstructionLayers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tokenDuration = `${(1.8 / speed).toFixed(2)}s`;
  const effectiveStatic = staticMode;

  return (
    <div className="flex flex-col gap-3">
      {/* Multi-level composite navigation (Level 1 overall composition ↔ Level 2 sub-diagrams) */}
      {spec.compositeGroups && spec.compositeGroups.length > 0 && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Части комплексной схемы">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
              Уровень:
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveGroupId(null);
                setSvgZoom(1);
              }}
              aria-pressed={!activeGroup}
              className={`inline-flex h-7 items-center rounded-md border px-2.5 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
                !activeGroup
                  ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)]'
              }`}
            >
              Вся композиция
            </button>
            {spec.compositeGroups.map((group) => {
              const isSelected = activeGroupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    const next = isSelected ? null : group.id;
                    setActiveGroupId(next);
                    if (next) {
                      setIsPlaying(false);
                      setSvgZoom(1);
                      if (typeof group.stepIndex === 'number' && group.stepIndex < spec.steps.length) {
                        setStepIndex(group.stepIndex);
                      }
                      if (group.nodeIds.length === 1) {
                        onSelectNode(group.nodeIds[0]);
                      }
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`inline-flex h-7 items-center rounded-md border px-2.5 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                      : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)]'
                  }`}
                >
                  {group.shortLabel ?? group.label}
                </button>
              );
            })}
          </div>
          {activeGroup && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2 text-xs">
              <p className="text-[var(--color-ink-secondary)]">
                <strong className="font-semibold text-[var(--color-ink)]">{activeGroup.label}:</strong>{' '}
                {activeGroup.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveGroupId(null);
                  setSvgZoom(1);
                }}
                className="text-[11.5px] font-medium text-[var(--color-ryoku)] hover:underline whitespace-nowrap cursor-pointer"
              >
                ← К общей схеме
              </button>
            </div>
          )}
        </div>
      )}

      {/* Layer toggles & SVG zoom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleLayer('showLabels')}
            aria-pressed={layers.showLabels}
            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
              layers.showLabels
                ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>Обозначения</span>
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('showDirections')}
            aria-pressed={layers.showDirections}
            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
              layers.showDirections
                ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Направления</span>
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('showNumbers')}
            aria-pressed={layers.showNumbers}
            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
              layers.showNumbers
                ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
            }`}
          >
            <Hash className="h-3.5 w-3.5" />
            <span>Номера</span>
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('hideTextQuiz')}
            aria-pressed={layers.hideTextQuiz}
            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer ${
              layers.hideTextQuiz
                ? 'border-[var(--color-review)] bg-[var(--color-review-soft)] text-[var(--color-review)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span>Скрыть подписи</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setStaticMode((v) => {
                const next = !v;
                setLayers((prev) => ({ ...prev, staticMode: next }));
                return next;
              });
            }}
            aria-pressed={staticMode}
            className={`inline-flex h-8 items-center rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer mr-1 ${
              staticMode
                ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
            }`}
          >
            Статично
          </button>
          <button
            type="button"
            onClick={() => setSvgZoom((z) => Math.max(0.75, +(z - 0.2).toFixed(2)))}
            aria-label="Уменьшить схему"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[42px] text-center font-mono text-[11px] tabular-nums text-[var(--color-ink)]">
            {Math.round(svgZoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setSvgZoom((z) => Math.min(2, +(z + 0.2).toFixed(2)))}
            aria-label="Увеличить схему"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Reconstruction Canvas */}
      <div
        className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)]/75 p-2 sm:p-3 overflow-auto ${
          compact ? 'max-h-[58vh]' : ''
        }`}
      >
        <div
          className="mx-auto"
          style={{
            width: `${svgZoom * 100}%`,
            maxWidth: svgZoom === 1 ? '100%' : undefined,
            transition: 'width 150ms ease',
          }}
        >
          {BespokeReconstruction ? (
            <BespokeReconstruction
              spec={spec}
              stepIndex={stepIndex}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              currentStep={hasStarted || selectedNodeId || activeGroup ? currentStep : undefined}
              layers={{ ...layers, staticMode: effectiveStatic || !isPlaying }}
              speed={speed}
              focusViewBox={activeGroup?.focusViewBox ?? null}
              activeGroupNodeIds={activeGroup?.nodeIds ?? null}
              linkedNodeIds={effectiveLinkedNodeIds}
            />
          ) : (
            <svg
              viewBox={`0 0 ${viewW} ${viewH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label={spec.title}
            >
              <defs>
                {(Object.keys(EDGE_KIND_META) as VisualEdgeKind[]).map((kind) => (
                  <marker
                    key={kind}
                    id={`arrow-${spec.id}-${kind}`}
                    markerWidth="8"
                    markerHeight="6"
                    refX="7"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3, 0 6" fill={EDGE_KIND_META[kind].stroke} />
                  </marker>
                ))}
              </defs>

              {/* Edges */}
              {spec.edges.map((edge) => {
                const meta = EDGE_KIND_META[edge.kind];
                const { d, lx, ly } = buildEdgePath(edge, nodesById);
                if (!d) return null;
                const isActive = activeEdges.has(edge.id);
                const opacity = currentStep && activeEdges.size > 0 ? (isActive ? 1 : 0.28) : 0.85;
                const tokens =
                  !effectiveStatic && isActive
                    ? currentStep?.signalTokens?.filter((t) => t.edgeId === edge.id) ?? []
                    : [];

                return (
                  <g key={edge.id} style={{ opacity, transition: 'opacity 250ms ease' }}>
                    <path
                      d={d}
                      fill="none"
                      stroke={meta.stroke}
                      strokeWidth={isActive ? meta.width + 1 : meta.width}
                      strokeDasharray={meta.dash}
                      markerEnd={
                        layers.showDirections ? `url(#arrow-${spec.id}-${edge.kind})` : undefined
                      }
                    />
                    {layers.showLabels && !layers.hideTextQuiz && edge.label && (
                      <g>
                        <rect
                          x={lx - Math.max(24, edge.label.length * 3.4)}
                          y={ly - 9}
                          width={Math.max(48, edge.label.length * 6.8)}
                          height={15}
                          rx={3}
                          fill="#F7F6F2"
                          fillOpacity={0.92}
                        />
                        <text
                          x={lx}
                          y={ly + 2}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight={isActive ? 600 : 500}
                          fill={meta.stroke}
                          fontFamily="var(--font-sans, Manrope, sans-serif)"
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}

                    {tokens.map((tok, tIdx) => {
                      const pillColor =
                        tok.tone === 'alert'
                          ? '#B91C1C'
                          : tok.tone === 'control'
                          ? '#B45309'
                          : tok.tone === 'clock'
                          ? '#4338CA'
                          : tok.tone === 'optical'
                          ? '#0F766E'
                          : '#2F5D50';
                      const tw = Math.max(32, tok.text.length * 6.8 + 10);
                      return (
                        <g key={`${stepIndex}-${edge.id}-${tIdx}`}>
                          <rect
                            x={-tw / 2}
                            y={-10}
                            width={tw}
                            height={20}
                            rx={10}
                            fill={pillColor}
                          />
                          <text
                            x={0}
                            y={3.5}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight={600}
                            fill="#FFFFFF"
                            fontFamily="var(--font-mono, IBM Plex Mono, monospace)"
                          >
                            {tok.text}
                          </text>
                          <animateMotion dur={tokenDuration} repeatCount="indefinite" path={d} />
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Nodes */}
              {spec.nodes.map((node, idx) => {
                const rs = ROLE_STYLES[node.role];
                const isSelected = selectedNodeId === node.id;
                const isActive = activeNodes.has(node.id);
                const dimmed = currentStep && activeNodes.size > 0 && !isActive && !isSelected;
                const displayNumber = node.number ?? idx + 1;

                return (
                  <g
                    key={node.id}
                    onClick={() => onSelectNode(isSelected ? null : node.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Элемент схемы: ${node.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectNode(isSelected ? null : node.id);
                      }
                    }}
                    style={{ opacity: dimmed ? 0.52 : 1, transition: 'opacity 250ms ease' }}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.width}
                      height={node.height}
                      rx={8}
                      fill={rs.fill}
                      stroke={isSelected ? '#1E2421' : isActive ? '#2F5D50' : rs.stroke}
                      strokeWidth={isSelected ? 2.6 : isActive ? 2.4 : 1.4}
                    />
                    {isActive && (
                      <rect
                        x={node.x - 3}
                        y={node.y - 3}
                        width={node.width + 6}
                        height={node.height + 6}
                        rx={10}
                        fill="none"
                        stroke="#2F5D50"
                        strokeOpacity={0.35}
                        strokeWidth={2}
                      />
                    )}
                    {!layers.hideTextQuiz ? (
                      <>
                        <text
                          x={node.x + node.width / 2}
                          y={node.y + (node.sublabel ? node.height / 2 - 4 : node.height / 2 + 4)}
                          textAnchor="middle"
                          fontSize="12.5"
                          fontWeight={600}
                          fill={rs.labelColor}
                          fontFamily="var(--font-sans, Manrope, sans-serif)"
                        >
                          {node.label}
                        </text>
                        {layers.showLabels && node.sublabel && (
                          <text
                            x={node.x + node.width / 2}
                            y={node.y + node.height / 2 + 14}
                            textAnchor="middle"
                            fontSize="10.2"
                            fill="#5B635E"
                            fontFamily="var(--font-mono, IBM Plex Mono, monospace)"
                          >
                            {node.sublabel}
                          </text>
                        )}
                      </>
                    ) : (
                      <text
                        x={node.x + node.width / 2}
                        y={node.y + node.height / 2 + 5}
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight={700}
                        fill="#78350F"
                      >
                        ?
                      </text>
                    )}

                    {layers.showNumbers && (
                      <g>
                        <circle
                          cx={node.x + 12}
                          cy={node.y - 2}
                          r={9.5}
                          fill={isSelected || isActive ? '#2F5D50' : '#FFFFFF'}
                          stroke="#2F5D50"
                          strokeWidth={1.3}
                        />
                        <text
                          x={node.x + 12}
                          y={node.y + 1.5}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight={700}
                          fill={isSelected || isActive ? '#FFFFFF' : '#2F5D50'}
                          fontFamily="var(--font-mono, IBM Plex Mono, monospace)"
                        >
                          {displayNumber}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Explicit symbol & line legend */}
      {(spec.legendItems?.length || usedEdgeKinds.length > 0) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-ink-secondary)]">
          <span className="font-semibold text-[var(--color-ink)]">Условные обозначения:</span>
          {spec.legendItems?.map((item) => (
            <span key={item.symbol + item.label} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm border"
                style={{
                  borderColor: item.color ?? '#2F5D50',
                  backgroundColor: item.kind === 'dash' ? 'transparent' : `${item.color ?? '#2F5D50'}28`,
                  borderStyle: item.kind === 'dash' ? 'dashed' : 'solid',
                }}
              />
              <span className="font-mono text-[11px] font-semibold text-[var(--color-ink)]">
                {item.symbol}
              </span>
              <span>— {item.label}</span>
            </span>
          ))}
          {!spec.legendItems?.length &&
            usedEdgeKinds.map((kind) => {
              const meta = EDGE_KIND_META[kind];
              return (
                <span key={kind} className="inline-flex items-center gap-1.5">
                  <svg width="24" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="24"
                      y2="4"
                      stroke={meta.stroke}
                      strokeWidth={meta.width}
                      strokeDasharray={meta.dash}
                    />
                  </svg>
                  <span>{meta.label}</span>
                </span>
              );
            })}
        </div>
      )}

      {/* Playback controls bar */}
      {spec.steps.length > 0 && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handlePlayToggle}
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] whitespace-nowrap cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Пауза</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {hasStarted && stepIndex < spec.steps.length - 1 ? 'Продолжить' : 'Запуск'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrev}
                disabled={stepIndex === 0}
                aria-label="Предыдущий шаг"
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink)] disabled:opacity-40 hover:border-[var(--color-ryoku)] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Назад</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={stepIndex >= spec.steps.length - 1}
                aria-label="Следующий шаг"
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink)] disabled:opacity-40 hover:border-[var(--color-ryoku)] cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="hidden sm:inline">Далее</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Перезапустить"
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Перезапуск</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-md border border-[var(--color-border)] p-0.5">
                {([0.5, 1, 2] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpeed(sp)}
                    aria-pressed={speed === sp}
                    className={`min-h-[30px] sm:min-h-[26px] rounded px-2 font-mono text-[11px] font-medium cursor-pointer ${
                      speed === sp
                        ? 'bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepMode((m) => !m);
                }}
                aria-pressed={stepMode}
                className={`inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  stepMode
                    ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                    : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>Пошаговый</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAllSteps((v) => !v)}
                aria-pressed={showAllSteps}
                className={`inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  showAllSteps
                    ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                    : 'border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>Все шаги</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {spec.steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHasStarted(true);
                  setStepIndex(idx);
                }}
                className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
                  idx === stepIndex
                    ? 'bg-[var(--color-ryoku)]'
                    : idx < stepIndex
                    ? 'bg-[var(--color-ryoku)]/40'
                    : 'bg-[var(--color-border)]'
                }`}
                aria-label={`Шаг ${idx + 1}: ${s.title}`}
              />
            ))}
            <span className="ml-1 font-mono text-xs tabular-nums text-[var(--color-ink-muted)] whitespace-nowrap">
              Шаг {stepIndex + 1} / {spec.steps.length}
            </span>
          </div>

          {currentStep && (
            <div className="mt-3.5 space-y-2.5 border-t border-[var(--color-border)] pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--color-ink)]">
                  {stepIndex + 1}. {currentStep.title}
                </h4>
                {currentStep.sequenceLabel && (
                  <code className="rounded bg-[var(--color-surface-muted)] px-2 py-0.5 font-mono text-[11.5px] text-[var(--color-ryoku)]">
                    {currentStep.sequenceLabel}
                  </code>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[var(--color-ink)]">
                {currentStep.explanation}
              </p>
              <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                <strong className="font-semibold text-[var(--color-ink)]">
                  Что изменилось и почему:
                </strong>{' '}
                {currentStep.whyChanged}
              </p>

              {(currentStep.activeElement ||
                currentStep.trigger ||
                currentStep.target ||
                currentStep.result ||
                currentStep.nextStepHint) && (
                <dl className="grid gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-2.5 text-xs sm:grid-cols-2">
                  {currentStep.activeElement && (
                    <div>
                      <dt className="font-semibold text-[var(--color-ink-secondary)]">Активный узел</dt>
                      <dd className="text-[var(--color-ink)]">{currentStep.activeElement}</dd>
                    </div>
                  )}
                  {currentStep.trigger && (
                    <div>
                      <dt className="font-semibold text-[var(--color-ink-secondary)]">Что запускает шаг</dt>
                      <dd className="text-[var(--color-ink)]">{currentStep.trigger}</dd>
                    </div>
                  )}
                  {currentStep.target && (
                    <div>
                      <dt className="font-semibold text-[var(--color-ink-secondary)]">Куда идёт сигнал</dt>
                      <dd className="text-[var(--color-ink)]">{currentStep.target}</dd>
                    </div>
                  )}
                  {currentStep.result && (
                    <div>
                      <dt className="font-semibold text-[var(--color-ink-secondary)]">Результат шага</dt>
                      <dd className="text-[var(--color-ink)]">{currentStep.result}</dd>
                    </div>
                  )}
                  {currentStep.nextStepHint && (
                    <div className="sm:col-span-2">
                      <dt className="font-semibold text-[var(--color-ink-secondary)]">Дальше</dt>
                      <dd className="text-[var(--color-ink)]">{currentStep.nextStepHint}</dd>
                    </div>
                  )}
                </dl>
              )}

              {currentStep.nuances && currentStep.nuances.length > 0 && (
                <ul className="list-disc pl-5 text-xs leading-relaxed text-[var(--color-ink-secondary)] space-y-0.5">
                  {currentStep.nuances.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              )}

              {currentStep.stateEntries && currentStep.stateEntries.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {currentStep.stateEntries.map((entry) => (
                    <div
                      key={entry.label}
                      className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs"
                    >
                      <span className="text-[var(--color-ink-muted)]">{entry.label}: </span>
                      <span className="font-mono font-semibold text-[var(--color-ink)]">
                        {entry.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {showAllSteps && (
            <ol className="mt-3.5 space-y-2 border-t border-[var(--color-border)] pt-3.5">
              {spec.steps.map((s, idx) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex(idx);
                    }}
                    className={`w-full rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      idx === stepIndex
                        ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)]/60 text-[var(--color-ink)]'
                        : 'border-[var(--color-border)] bg-[var(--color-canvas)]/50 text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)]/60'
                    }`}
                  >
                    <span className="font-semibold text-[var(--color-ink)]">
                      {idx + 1}. {s.title}
                    </span>
                    <span className="block mt-0.5 leading-relaxed">{s.explanation}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {/* Selected component inspector */}
      {selectedNode ? (
        <section
          aria-label={`Описание элемента ${selectedNode.label}`}
          className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/45 p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-ink)]">
                {selectedNode.number ? `${selectedNode.number}. ` : ''}
                {selectedNode.label}
                {selectedNode.symbol && (
                  <span className="ml-2 font-mono text-xs font-semibold text-[var(--color-ryoku)]">
                    [{selectedNode.symbol}]
                  </span>
                )}
                {selectedNode.sublabel && (
                  <span className="ml-2 font-mono text-xs font-normal text-[var(--color-ink-secondary)]">
                    {selectedNode.sublabel}
                  </span>
                )}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink)]">
                {selectedNode.purpose}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectNode(null)}
              className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
            >
              Скрыть
            </button>
          </div>

          <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[var(--color-ink-secondary)]">Принцип работы</dt>
              <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.principle}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-ink-secondary)]">Роль в системе</dt>
              <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.systemRole}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-ink-secondary)]">Входы</dt>
              <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.inputs}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-ink-secondary)]">Выходы</dt>
              <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.outputs}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold text-[var(--color-ink-secondary)]">Связь с остальными элементами</dt>
              <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.connections}</dd>
            </div>
            {selectedNode.whereLocated && (
              <div>
                <dt className="font-semibold text-[var(--color-ink-secondary)]">Где находится на схеме</dt>
                <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.whereLocated}</dd>
              </div>
            )}
            {selectedNode.whatHappensOnFailure && (
              <div>
                <dt className="font-semibold text-[var(--color-review)]">Что будет при отказе</dt>
                <dd className="mt-0.5 text-[var(--color-ink)]">{selectedNode.whatHappensOnFailure}</dd>
              </div>
            )}
          </dl>

          {selectedNode.relatedNodeIds && selectedNode.relatedNodeIds.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--color-ryoku-line)] pt-2.5 text-xs">
              <span className="font-semibold text-[var(--color-ink-secondary)]">Связанные узлы и приборы:</span>
              {selectedNode.relatedNodeIds.map((rid) => {
                const target = nodesById.get(rid);
                if (!target) return null;
                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => onSelectNode(rid)}
                    className="inline-flex items-center rounded border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)] cursor-pointer"
                  >
                    {target.number ? `${target.number}. ` : ''}
                    {target.label}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <p className="text-xs text-[var(--color-ink-muted)]">
          Нажмите на любой узел схемы{spec.hotspots?.length ? ' или номер на оригинале PDF' : ''}, чтобы открыть подробный разбор.
        </p>
      )}
    </div>
  );
}
