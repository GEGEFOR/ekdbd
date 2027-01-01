import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { DiagramBlock, DiagramEdge, DiagramNode, DiagramVersion } from '../types';
import { SOURCE_LABEL_META } from '../relations';

interface DiagramCanvasProps {
  version: DiagramVersion;
  selectedNodeId: string | null;
  onSelectNode: (id: string | null) => void;
  zoom?: number;
}

function getNodeColors(role: DiagramNode['role'], isSelected: boolean): { fill: string; stroke: string } {
  if (isSelected) {
    return { fill: '#E3EFE9', stroke: '#2F5D50' };
  }
  switch (role) {
    case 'input':
      return { fill: '#F4F7F5', stroke: '#8AA79B' };
    case 'output':
      return { fill: '#EDF3F0', stroke: '#2F5D50' };
    case 'decision':
      return { fill: '#FBF4E6', stroke: '#C19A53' };
    case 'storage':
      return { fill: '#EFF4F8', stroke: '#6E8CA8' };
    case 'process':
    default:
      return { fill: '#FFFFFF', stroke: '#B9B5A8' };
  }
}

function buildEdgePath(from: DiagramNode, to: DiagramNode, edge: DiagramEdge): { d: string; lx: number; ly: number } {
  if (edge.direction === 'feedback') {
    const startX = from.x + from.width / 2;
    const startY = from.y + from.height;
    const endX = to.x + to.width / 2;
    const endY = to.y + to.height;
    const bottomY = Math.max(startY, endY) + 46;
    return {
      d: `M ${startX} ${startY} L ${startX} ${bottomY} L ${endX} ${bottomY} L ${endX} ${endY + 2}`,
      lx: (startX + endX) / 2,
      ly: bottomY - 7,
    };
  }

  const startX = from.x + from.width;
  const startY = from.y + from.height / 2;
  const endX = to.x;
  const endY = to.y + to.height / 2;
  const midX = (startX + endX) / 2;

  if (Math.abs(startY - endY) < 4) {
    return {
      d: `M ${startX} ${startY} L ${endX - 2} ${endY}`,
      lx: midX,
      ly: startY - 9,
    };
  }

  return {
    d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX - 2} ${endY}`,
    lx: midX,
    ly: (startY + endY) / 2 - 8,
  };
}

export function DiagramSvgCanvas({ version, selectedNodeId, onSelectNode, zoom = 1 }: DiagramCanvasProps) {
  const maxX = Math.max(...version.nodes.map((n) => n.x + n.width), 720) + 28;
  const hasFeedback = version.edges.some((e) => e.direction === 'feedback');
  const maxY = Math.max(...version.nodes.map((n) => n.y + n.height), 200) + (hasFeedback ? 72 : 34);

  const markerId = `ryoku-arrow-${version.id}`;

  return (
    <div className="w-full overflow-x-auto">
      <div
        className="mx-auto transition-transform duration-200"
        style={{
          width: zoom === 1 ? '100%' : `${Math.round(maxX * zoom)}px`,
          minWidth: '620px',
        }}
      >
        <svg
          viewBox={`0 0 ${maxX} ${maxY}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={version.caption}
        >
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#5D6761" />
            </marker>
          </defs>

          {version.edges.map((edge) => {
            const from = version.nodes.find((n) => n.id === edge.from);
            const to = version.nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const { d } = buildEdgePath(from, to, edge);
            return (
              <path
                key={edge.id}
                d={d}
                fill="none"
                stroke={edge.dashed ? '#8B5716' : '#5D6761'}
                strokeWidth={1.5}
                strokeDasharray={edge.dashed ? '5 4' : undefined}
                markerEnd={`url(#${markerId})`}
              />
            );
          })}

          {version.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const colors = getNodeColors(node.role, isSelected);
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${node.label}${node.sublabel ? `, ${node.sublabel}` : ''}`}
                onClick={() => onSelectNode(isSelected ? null : node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(isSelected ? null : node.id);
                  }
                }}
              >
                <rect
                  width={node.width}
                  height={node.height}
                  rx={8}
                  fill={colors.fill}
                  stroke={colors.stroke}
                  strokeWidth={isSelected ? 2 : 1.25}
                />
                <text
                  x={node.width / 2}
                  y={node.sublabel ? node.height / 2 - 5 : node.height / 2 + 4}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="600"
                  fill="#1F2421"
                  fontFamily="Manrope, sans-serif"
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    x={node.width / 2}
                    y={node.height / 2 + 13}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="#5B635E"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* Render edge labels on top layer so text never clips behind node rectangles */}
          {version.edges.map((edge) => {
            if (!edge.label) return null;
            const from = version.nodes.find((n) => n.id === edge.from);
            const to = version.nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const { lx, ly } = buildEdgePath(from, to, edge);
            const boxWidth = Math.max(46, edge.label.length * 6.5 + 10);
            return (
              <g key={`lbl-${edge.id}`} className="pointer-events-none">
                <rect
                  x={lx - boxWidth / 2}
                  y={ly - 10}
                  width={boxWidth}
                  height={16}
                  rx={4}
                  fill="#F7F6F2"
                  fillOpacity="0.96"
                />
                <text
                  x={lx}
                  y={ly + 1.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="500"
                  fill={edge.dashed ? '#8B5716' : '#4A524D'}
                  fontFamily="Manrope, sans-serif"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface DiagramCardProps {
  block: DiagramBlock;
  onChangeVersion: (versionId: string) => void;
  onOpenLightbox: (version: DiagramVersion) => void;
  onInspectSource: () => void;
}

export function DiagramCard({
  block,
  onChangeVersion,
  onOpenLightbox,
  onInspectSource,
}: DiagramCardProps) {
  const activeVersion =
    block.versions.find((v) => v.id === block.activeVersionId) ?? block.versions[0];
  const resolvedOriginalUrl = activeVersion.originalImageUrl ?? block.trace.originalImageUrl;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const hasVector = activeVersion.nodes.length > 0;
  const [viewMode, setViewMode] = useState<'vector' | 'original'>(
    resolvedOriginalUrl ? 'original' : 'vector'
  );
  const effectiveViewMode = !hasVector && resolvedOriginalUrl ? 'original' : viewMode;

  const selectedNode = activeVersion?.nodes.find((n) => n.id === selectedNodeId) ?? null;
  const sourceMeta = SOURCE_LABEL_META[activeVersion.sourceLabel];

  return (
    <figure className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-base font-semibold text-[var(--color-ink)]">
            {block.figureNumber}. {block.title}
          </h4>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-ink-muted)]">
            <span className={sourceMeta.toneClass}>{sourceMeta.text}</span>
            <span aria-hidden="true">·</span>
            <span>{block.trace.fileName}</span>
            {block.trace.bookPageNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">книга стр. {block.trace.bookPageNumber}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onOpenLightbox(
                resolvedOriginalUrl
                  ? { ...activeVersion, originalImageUrl: resolvedOriginalUrl }
                  : activeVersion
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Увеличить</span>
          </button>
          <button
            type="button"
            onClick={onInspectSource}
            className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Источник
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {block.versions.length > 1 && (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1" role="tablist" aria-label="Версия схемы">
            {block.versions.map((ver) => {
              const isActive = ver.id === activeVersion.id;
              return (
                <button
                  key={ver.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onChangeVersion(ver.id);
                    setSelectedNodeId(null);
                    if (ver.nodes.length === 0 && (ver.originalImageUrl ?? block.trace.originalImageUrl)) {
                      setViewMode('original');
                    }
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {ver.label}
                </button>
              );
            })}
          </div>
        )}

        {hasVector && (
          <div className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1" role="tablist" aria-label="Режим отображения схемы">
            <button
              type="button"
              role="tab"
              aria-selected={effectiveViewMode === 'original'}
              onClick={() => setViewMode('original')}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                effectiveViewMode === 'original'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Скан из PDF
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveViewMode === 'vector'}
              onClick={() => setViewMode('vector')}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                effectiveViewMode === 'vector'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              Интерактивная схема
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 sm:p-4">
        {effectiveViewMode === 'vector' && hasVector ? (
          <DiagramSvgCanvas
            version={activeVersion}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
        ) : resolvedOriginalUrl ? (
          <button
            type="button"
            onClick={() =>
              onOpenLightbox({ ...activeVersion, originalImageUrl: resolvedOriginalUrl })
            }
            className="mx-auto block w-fit max-w-full cursor-zoom-in overflow-hidden rounded border border-[var(--color-border)] bg-white p-1 shadow-xs transition-shadow hover:shadow-md"
            title="Нажмите, чтобы увеличить схему"
          >
            <img
              src={resolvedOriginalUrl}
              alt={`${block.figureNumber}. ${block.title} — скан из PDF`}
              loading="lazy"
              className="mx-auto block h-auto max-h-[460px] w-auto max-w-full object-contain"
            />
          </button>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[var(--color-border-strong)] px-6 py-10 text-center">
            <p className="text-sm font-medium text-[var(--color-ink)]">Исходное изображение страницы</p>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {activeVersion.originalUnavailableNote ??
                'Если схема слишком сложная для точного переноса в вектор, здесь сохраняется её оригинальный скриншот из PDF.'}
            </p>
          </div>
        )}
      </div>

      {selectedNode && viewMode === 'vector' && (
        <div className="mt-3 rounded-md bg-[var(--color-ryoku-soft)] px-4 py-3 text-sm">
          <div className="font-semibold text-[var(--color-ryoku)]">
            {selectedNode.label}
            {selectedNode.sublabel ? ` — ${selectedNode.sublabel}` : ''}
          </div>
          {selectedNode.detail && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {selectedNode.detail}
            </p>
          )}
        </div>
      )}

      <figcaption className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
        {activeVersion.caption}
      </figcaption>

      {activeVersion.legend && activeVersion.legend.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-muted)]">
          {activeVersion.legend.map((item, idx) => (
            <li key={idx}>• {item}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}
