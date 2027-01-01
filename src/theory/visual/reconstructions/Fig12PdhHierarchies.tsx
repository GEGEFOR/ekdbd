import React from 'react';
import {
  AMBER,
  INDIGO,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  PAPER,
  RYOKU,
  SchematicDefs,
  SignalDot,
  TEAL,
  ReconstructionProps,
  edgeVisualState,
  nodeVisualState,
  viewBoxString,
} from './reconstructionShared';

interface PdhBox {
  id: string;
  nodeId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  topLabel: string;
  rate: string;
  dashed?: boolean;
  badge?: number;
}

const BOXES: PdhBox[] = [
  // Common root
  { id: 'ds0', nodeId: 'ds0', x: 18, y: 128, w: 72, h: 52, topLabel: 'DS0', rate: '64', badge: 1 },
  // Japanese row (top)
  { id: 'jp1', nodeId: 'jp-hier', x: 146, y: 40, w: 80, h: 50, topLabel: 'DS1', rate: '1544' },
  { id: 'jp2', nodeId: 'jp-hier', x: 282, y: 40, w: 80, h: 50, topLabel: 'DS2', rate: '6312' },
  { id: 'jp3', nodeId: 'jp-hier', x: 418, y: 40, w: 84, h: 50, topLabel: 'DSj3', rate: '32064' },
  { id: 'jp4', nodeId: 'jp-hier', x: 556, y: 40, w: 84, h: 50, topLabel: 'DSj4', rate: '97728' },
  { id: 'jp5', nodeId: 'jp-hier', x: 690, y: 40, w: 92, h: 50, topLabel: 'DSj5', rate: '397200', dashed: true, badge: 6 },
  // European row (middle)
  { id: 'e1', nodeId: 'e1', x: 146, y: 129, w: 80, h: 50, topLabel: 'E1', rate: '2048', badge: 2 },
  { id: 'e2', nodeId: 'e2', x: 282, y: 129, w: 80, h: 50, topLabel: 'E2', rate: '8448', badge: 3 },
  { id: 'e3', nodeId: 'e3', x: 418, y: 129, w: 84, h: 50, topLabel: 'E3', rate: '34368', badge: 4 },
  { id: 'e4', nodeId: 'e4', x: 556, y: 129, w: 84, h: 50, topLabel: 'E4', rate: '139264', badge: 5 },
  { id: 'e5', nodeId: 'e4', x: 690, y: 129, w: 92, h: 50, topLabel: 'E5', rate: '564992', dashed: true },
  // American row (bottom)
  { id: 'us1', nodeId: 'us-hier', x: 146, y: 220, w: 80, h: 50, topLabel: 'DS1', rate: '1544' },
  { id: 'us2', nodeId: 'us-hier', x: 282, y: 220, w: 80, h: 50, topLabel: 'DS2', rate: '6312' },
  { id: 'us3', nodeId: 'us-hier', x: 418, y: 220, w: 84, h: 50, topLabel: 'DS3', rate: '44736' },
  { id: 'us4', nodeId: 'us-hier', x: 556, y: 220, w: 84, h: 50, topLabel: 'DS4', rate: '274176', badge: 7 },
];

function MultLabel({ x, y, text, color = INK_MUTED }: { x: number; y: number; text: string; color?: string }) {
  const w = Math.max(24, text.length * 6.8 + 8);
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2} y={y - 8} width={w} height={15} rx={3} fill="#FFFFFF" fillOpacity={0.94} />
      <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight={700} fill={color} fontFamily="var(--font-mono, monospace)">
        {text}
      </text>
    </g>
  );
}

/**
 * Faithful reconstruction of Fig. 12 — All three world PDH hierarchies (Japanese, European, American)
 * branching from DS0 (64 kbit/s), including dashed cross-hierarchy interworking links.
 */
export function Fig12PdhHierarchies({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 806 320');
  const dur = `${(2.0 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig12)' : undefined;
  const arrG = layers.showDirections ? 'url(#rec-arr-g-fig12)' : undefined;
  const arrA = layers.showDirections ? 'url(#rec-arr-a-fig12)' : undefined;

  const sL1 = edgeVisualState('l1', currentStep);
  const sL2 = edgeVisualState('l2', currentStep);
  const sL3 = edgeVisualState('l3', currentStep);
  const sRoot = edgeVisualState('l0', currentStep);
  const sJp = edgeVisualState('l-jp', currentStep);
  const sUs = edgeVisualState('l-us', currentStep);
  const sCross = edgeVisualState('l-cross', currentStep);

  const labelFor = (nodeId: string) => {
    switch (nodeId) {
      case 'ds0': return 'DS0 (64 кбит/с) — базовый канал ОЦК';
      case 'e1': return 'E1 (2048 кбит/с, 30 ОЦК) — европейская иерархия';
      case 'e2': return 'E2 (8448 кбит/с, 120 ОЦК)';
      case 'e3': return 'E3 (34368 кбит/с, 480 ОЦК)';
      case 'e4': return 'E4/E5 (139264 / 564992 кбит/с)';
      case 'jp-hier': return 'Японская иерархия PDH (DS1 → DSj5)';
      case 'us-hier': return 'Американская иерархия PDH (DS1 → DS4)';
      default: return nodeId;
    }
  };

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 12. Схемы PDH">
      <SchematicDefs id="fig12" />
      <rect x={0} y={0} width={806} height={320} fill={PAPER} />

      {/* Horizontal row spines */}
      {/* DS0 -> JP */}
      <g opacity={sJp.opacity}>
        <path d="M54,128 L54,65 L146,65" fill="none" stroke={sJp.isActive ? INDIGO : INK} strokeWidth={sJp.strokeWidth} markerEnd={arr} />
        <line x1={226} y1={65} x2={282} y2={65} stroke={sJp.isActive ? INDIGO : INK} strokeWidth={sJp.strokeWidth} markerEnd={arr} />
        <line x1={362} y1={65} x2={418} y2={65} stroke={sJp.isActive ? INDIGO : INK} strokeWidth={sJp.strokeWidth} markerEnd={arr} />
        <line x1={502} y1={65} x2={556} y2={65} stroke={sJp.isActive ? INDIGO : INK} strokeWidth={sJp.strokeWidth} markerEnd={arr} />
        <line x1={640} y1={65} x2={690} y2={65} stroke={sJp.isActive ? INDIGO : INK} strokeWidth={sJp.strokeWidth} markerEnd={arr} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={82} y={84} fontSize="11" fontWeight={700} fill={INK_MUTED}>Яп.</text>
            <MultLabel x={115} y={55} text="×24" color={INDIGO} />
            <MultLabel x={254} y={55} text="×4" color={INDIGO} />
            <MultLabel x={390} y={55} text="×5" color={INDIGO} />
            <MultLabel x={529} y={55} text="×3" color={INDIGO} />
          </>
        )}
      </g>

      {/* DS0 -> E1 -> E2 -> E3 -> E4 -> E5 */}
      <g>
        <line x1={90} y1={154} x2={146} y2={154} stroke={sRoot.isActive ? RYOKU : INK} strokeWidth={sRoot.strokeWidth} opacity={sRoot.opacity} markerEnd={sRoot.isActive ? arrG : arr} />
        <line x1={226} y1={154} x2={282} y2={154} stroke={sL1.isActive ? RYOKU : INK} strokeWidth={sL1.strokeWidth} opacity={sL1.opacity} markerEnd={sL1.isActive ? arrG : arr} />
        <line x1={362} y1={154} x2={418} y2={154} stroke={sL2.isActive ? RYOKU : INK} strokeWidth={sL2.strokeWidth} opacity={sL2.opacity} markerEnd={sL2.isActive ? arrG : arr} />
        <line x1={502} y1={154} x2={556} y2={154} stroke={sL3.isActive ? RYOKU : INK} strokeWidth={sL3.strokeWidth} opacity={sL3.opacity} markerEnd={sL3.isActive ? arrG : arr} />
        <line x1={640} y1={154} x2={690} y2={154} stroke={sL3.isActive ? RYOKU : INK} strokeWidth={sL3.strokeWidth} opacity={sL3.opacity} markerEnd={sL3.isActive ? arrG : arr} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <MultLabel x={118} y={143} text="×30" color={RYOKU} />
            <MultLabel x={254} y={143} text="×4" color={RYOKU} />
            <MultLabel x={390} y={143} text="×4" color={RYOKU} />
            <MultLabel x={529} y={143} text="×4" color={RYOKU} />
            <MultLabel x={665} y={143} text="×4" color={RYOKU} />
            <text x={186} y={197} textAnchor="middle" fontSize="9.5" fill={RYOKU} fontWeight={600}>Европейская (ЕС)</text>
          </>
        )}
      </g>

      {/* DS0 -> US */}
      <g opacity={sUs.opacity}>
        <path d="M54,180 L54,245 L146,245" fill="none" stroke={sUs.isActive ? TEAL : INK} strokeWidth={sUs.strokeWidth} markerEnd={arr} />
        <line x1={226} y1={245} x2={282} y2={245} stroke={sUs.isActive ? TEAL : INK} strokeWidth={sUs.strokeWidth} markerEnd={arr} />
        <line x1={362} y1={245} x2={418} y2={245} stroke={sUs.isActive ? TEAL : INK} strokeWidth={sUs.strokeWidth} markerEnd={arr} />
        <line x1={502} y1={245} x2={556} y2={245} stroke={sUs.isActive ? TEAL : INK} strokeWidth={sUs.strokeWidth} markerEnd={arr} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={82} y={232} fontSize="11" fontWeight={700} fill={INK_MUTED}>Ам.</text>
            <MultLabel x={115} y={235} text="×24" color={TEAL} />
            <MultLabel x={254} y={235} text="×4" color={TEAL} />
            <MultLabel x={390} y={235} text="×7" color={TEAL} />
            <MultLabel x={529} y={235} text="×6" color={TEAL} />
          </>
        )}
      </g>

      {/* 4 Dashed cross-hierarchy interworking links (exact match to original fig-12.jpg) */}
      <g opacity={sCross.isActive ? 1 : 0.72}>
        {/* E1 -> JP DS2 (x3) */}
        <line x1={208} y1={129} x2={292} y2={90} stroke={AMBER} strokeWidth={sCross.isActive ? 2.2 : 1.35} strokeDasharray="4 3" markerEnd={arrA} />
        {/* E1 -> US DS2 (x3) */}
        <line x1={208} y1={179} x2={292} y2={220} stroke={AMBER} strokeWidth={sCross.isActive ? 2.2 : 1.35} strokeDasharray="4 3" markerEnd={arrA} />
        {/* JP DSj3 -> E4 (x4) */}
        <line x1={488} y1={90} x2={566} y2={129} stroke={AMBER} strokeWidth={sCross.isActive ? 2.2 : 1.35} strokeDasharray="4 3" markerEnd={arrA} />
        {/* US DS3 -> E4 (x3) */}
        <line x1={488} y1={220} x2={566} y2={179} stroke={AMBER} strokeWidth={sCross.isActive ? 2.2 : 1.35} strokeDasharray="4 3" markerEnd={arrA} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <MultLabel x={244} y={108} text="×3" color={AMBER} />
            <MultLabel x={246} y={204} text="×3" color={AMBER} />
            <MultLabel x={532} y={108} text="×4" color={AMBER} />
            <MultLabel x={532} y={202} text="×3" color={AMBER} />
          </>
        )}
      </g>

      {/* Boxes */}
      {BOXES.map((b) => {
        const st = nodeVisualState(b.nodeId, selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
        const accent = b.nodeId === 'jp-hier' ? INDIGO : b.nodeId === 'us-hier' ? TEAL : RYOKU;
        return (
          <InteractiveNodeGroup
            key={b.id}
            nodeId={b.nodeId}
            label={labelFor(b.nodeId)}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            opacity={st.opacity}
          >
            {layers.showLabels && !layers.hideTextQuiz && (
              <text
                x={b.x + b.w / 2}
                y={b.y - 7}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={700}
                fill={st.isSelected || st.isActive ? accent : INK}
                fontFamily="var(--font-mono, monospace)"
              >
                {b.topLabel}
              </text>
            )}
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={4}
              fill={st.fill}
              stroke={st.isSelected || st.isActive ? accent : st.stroke}
              strokeWidth={st.strokeWidth}
              strokeDasharray={b.dashed ? '5 3' : undefined}
            />
            {!layers.hideTextQuiz && (
              <>
                <text x={b.x + b.w / 2} y={b.y + 23} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INK} fontFamily="var(--font-mono, monospace)">
                  {b.rate}
                </text>
                <text x={b.x + b.w / 2} y={b.y + 39} textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>
                  кбит/с
                </text>
              </>
            )}
            {b.badge && <NumberBadge x={b.x + b.w - 4} y={b.y + 4} n={b.badge} active={st.isSelected || st.isActive} show={layers.showNumbers} />}
          </InteractiveNodeGroup>
        );
      })}

      {/* Signal motion dots */}
      <SignalDot path="M90,154 L146,154" color={RYOKU} dur={dur} active={sRoot.isActive} staticMode={layers.staticMode} label="×30" />
      <SignalDot path="M226,154 L282,154" color={RYOKU} dur={dur} active={sL1.isActive} staticMode={layers.staticMode} label="×4" />
      <SignalDot path="M362,154 L418,154" color={RYOKU} dur={dur} active={sL2.isActive} staticMode={layers.staticMode} label="×4" />
      <SignalDot path="M502,154 L556,154" color={RYOKU} dur={dur} active={sL3.isActive} staticMode={layers.staticMode} label="×4" />
      <SignalDot path="M226,65 L556,65" color={INDIGO} dur={dur} active={sJp.isActive} staticMode={layers.staticMode} />
      <SignalDot path="M226,245 L556,245" color={TEAL} dur={dur} active={sUs.isActive} staticMode={layers.staticMode} />

      <text x={403} y={302} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 12. Схемы PDH: японская (Яп.), европейская (E1–E5) и американская (Ам.) иерархии от DS0
      </text>
    </svg>
  );
}
