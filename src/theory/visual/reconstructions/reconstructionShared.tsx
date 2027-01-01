import React from 'react';
import { AnimationStep, VisualExplanationSpec } from '../types';

export interface ReconstructionLayers {
  showLabels: boolean;
  showDirections: boolean;
  showNumbers: boolean;
  /** Hide component text labels for active recall self-testing */
  hideTextQuiz: boolean;
  /** Static alternative honoring prefers-reduced-motion or user toggle */
  staticMode: boolean;
}

export interface ReconstructionProps {
  spec: VisualExplanationSpec;
  stepIndex: number;
  currentStep?: AnimationStep;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  layers: ReconstructionLayers;
  speed: 0.5 | 1 | 2;
  /** Optional Level-2 zoom box focusing on a specific sub-diagram inside the unified SVG */
  focusViewBox?: { x: number; y: number; width: number; height: number } | null;
  /** Optional Level-2 active sub-diagram node IDs */
  activeGroupNodeIds?: string[] | null;
  /** Optional Level-4 linked node IDs highlighted alongside selectedNodeId or active group */
  linkedNodeIds?: string[] | null;
}

export const INK = '#1E2421';
export const INK_MUTED = '#5B635E';
export const RYOKU = '#2F5D50';
export const RYOKU_SOFT = '#E4EFEA';
export const AMBER = '#B45309';
export const AMBER_SOFT = '#FEF3DC';
export const INDIGO = '#4338CA';
export const INDIGO_SOFT = '#E0E7FF';
export const TEAL = '#0F766E';
export const TEAL_SOFT = '#CCFBF1';
export const RED = '#B91C1C';
export const PAPER = '#FFFFFF';
export const GRID_LINE = '#E4E2DA';

export function viewBoxString(
  focus: { x: number; y: number; width: number; height: number } | null | undefined,
  fallback: string
): string {
  if (!focus) return fallback;
  return `${focus.x} ${focus.y} ${focus.width} ${focus.height}`;
}

export function nodeVisualState(
  nodeId: string,
  selectedNodeId: string | null,
  currentStep?: AnimationStep,
  activeGroupNodeIds?: string[] | null,
  linkedNodeIds?: string[] | null
) {
  const isSelected = selectedNodeId === nodeId;
  const isLinked = Boolean(linkedNodeIds && linkedNodeIds.includes(nodeId));
  const inGroup = !activeGroupNodeIds || activeGroupNodeIds.length === 0 || activeGroupNodeIds.includes(nodeId);
  const activeList = currentStep?.activeNodeIds ?? [];
  const isActive = activeList.includes(nodeId);
  const hasGroupFocus = Boolean(activeGroupNodeIds && activeGroupNodeIds.length > 0);
  const dimmedByStep = activeList.length > 0 && !isActive && !isSelected && !isLinked;
  const dimmedByGroup = hasGroupFocus && !inGroup && !isSelected && !isLinked;
  const dimmed = hasGroupFocus ? dimmedByGroup : dimmedByStep;
  return {
    isSelected,
    isLinked,
    isActive,
    dimmed,
    opacity: dimmed ? 0.42 : 1,
    stroke: isSelected ? '#1E2421' : isLinked ? AMBER : isActive ? RYOKU : INK,
    strokeWidth: isSelected ? 2.8 : isLinked ? 2.3 : isActive ? 2.3 : 1.45,
    fill: isSelected ? RYOKU_SOFT : isLinked ? AMBER_SOFT : isActive ? '#F0F7F4' : PAPER,
  };
}

export function edgeVisualState(edgeId: string, currentStep?: AnimationStep) {
  const activeList = currentStep?.activeEdgeIds ?? [];
  const isActive = activeList.includes(edgeId);
  const dimmed = activeList.length > 0 && !isActive;
  return {
    isActive,
    dimmed,
    opacity: dimmed ? 0.28 : 1,
    strokeWidth: isActive ? 2.6 : 1.4,
  };
}

interface InteractiveGroupProps {
  nodeId: string;
  label: string;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  opacity?: number;
  children: React.ReactNode;
}

export function InteractiveNodeGroup({
  nodeId,
  label,
  selectedNodeId,
  onSelectNode,
  opacity = 1,
  children,
}: InteractiveGroupProps) {
  const isSelected = selectedNodeId === nodeId;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Элемент схемы: ${label}`}
      aria-pressed={isSelected}
      className="cursor-pointer focus:outline-none"
      style={{ opacity, transition: 'opacity 220ms ease' }}
      onClick={() => onSelectNode(isSelected ? null : nodeId)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectNode(isSelected ? null : nodeId);
        }
      }}
    >
      {children}
    </g>
  );
}

export function NumberBadge({
  x,
  y,
  n,
  active,
  show,
}: {
  x: number;
  y: number;
  n: number;
  active?: boolean;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <g pointerEvents="none">
      <circle
        cx={x}
        cy={y}
        r={9}
        fill={active ? RYOKU : '#FFFFFF'}
        stroke={active ? RYOKU : INK}
        strokeWidth={1.3}
      />
      <text
        x={x}
        y={y + 3.5}
        textAnchor="middle"
        fontSize="10"
        fontWeight={700}
        fontFamily="var(--font-mono, IBM Plex Mono, monospace)"
        fill={active ? '#FFFFFF' : INK}
      >
        {n}
      </text>
    </g>
  );
}

export function SignalDot({
  path,
  color = RYOKU,
  dur = '1.8s',
  active,
  staticMode,
  label,
}: {
  path: string;
  color?: string;
  dur?: string;
  active: boolean;
  staticMode: boolean;
  label?: string;
}) {
  if (!active || staticMode) return null;
  return (
    <g pointerEvents="none">
      {label ? (
        <>
          <rect
            x={-Math.max(16, label.length * 3.6 + 6)}
            y={-9}
            width={Math.max(32, label.length * 7.2 + 12)}
            height={18}
            rx={9}
            fill={color}
          />
          <text
            x={0}
            y={3.5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight={600}
            fontFamily="var(--font-mono, IBM Plex Mono, monospace)"
            fill="#FFFFFF"
          >
            {label}
          </text>
        </>
      ) : (
        <circle r={4.5} fill={color} stroke="#FFFFFF" strokeWidth={1.4} />
      )}
      <animateMotion dur={dur} repeatCount="indefinite" path={path} />
    </g>
  );
}

export function SchematicDefs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`rec-arr-${id}`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={INK} />
      </marker>
      <marker id={`rec-arr-g-${id}`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={RYOKU} />
      </marker>
      <marker id={`rec-arr-t-${id}`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={TEAL} />
      </marker>
      <marker id={`rec-arr-a-${id}`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={AMBER} />
      </marker>
      <marker id={`rec-arr-i-${id}`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={INDIGO} />
      </marker>
      <pattern id={`rec-hatch-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#6E7973" strokeWidth="1.2" />
      </pattern>
    </defs>
  );
}
