import {
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  SignalDot,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 1: «Связи между сетями» (4 access hexagons, 4 UD circles, central transport cloud) */
export function Fig01NetworkLinks({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stTrans = nodeVisualState('trans', selectedNodeId, currentStep);
  const stUd = nodeVisualState('acc-a', selectedNodeId, currentStep);
  const stAccA = nodeVisualState('ab-a', selectedNodeId, currentStep);
  const stAccB = nodeVisualState('ab-b', selectedNodeId, currentStep);
  const stUdB = nodeVisualState('acc-b', selectedNodeId, currentStep);
  const stMgmt = nodeVisualState('mgmt', selectedNodeId, currentStep);

  const hex = (cx: number, cy: number, hw = 78, hh = 30) =>
    `${cx - hw + 18},${cy - hh} ${cx + hw - 18},${cy - hh} ${cx + hw},${cy} ${cx + hw - 18},${cy + hh} ${cx - hw + 18},${cy + hh} ${cx - hw},${cy}`;

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const e4 = edgeVisualState('e4', currentStep);

  return (
    <svg viewBox="0 0 640 420" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Central transport network cloud (exact oval shape from PDF Fig. 1) */}
      <InteractiveNodeGroup nodeId="trans" label="Транспортная сеть" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTrans.opacity}>
        <rect
          x="160"
          y="138"
          width="320"
          height="144"
          rx="72"
          fill={stTrans.isSelected || stTrans.isActive ? '#EDF6F2' : '#FFFFFF'}
          stroke={stTrans.stroke}
          strokeWidth={stTrans.strokeWidth}
        />
        {!layers.hideTextQuiz && (
          <>
            <text x="320" y="206" textAnchor="middle" fontSize="18" fontWeight={600} fill={INK} fontFamily="var(--font-sans, Manrope, sans-serif)">
              Транспортная сеть
            </text>
            {layers.showLabels && (
              <text x="320" y="226" textAnchor="middle" fontSize="11" fill={INK_MUTED} fontFamily="var(--font-mono, monospace)">
                PDH · SDH · WDM · OTN
              </text>
            )}
          </>
        )}
        <NumberBadge x={320} y={138} n={3} active={stTrans.isActive || stTrans.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Top vertical links */}
      <line x1="196" y1="88" x2="196" y2="112" stroke={e1.isActive ? RYOKU : INK} strokeWidth={e1.strokeWidth} opacity={e1.opacity} />
      <line x1="444" y1="88" x2="444" y2="112" stroke={e3.isActive ? RYOKU : INK} strokeWidth={e3.strokeWidth} opacity={e3.opacity} />
      {/* Bottom vertical links */}
      <line x1="196" y1="308" x2="196" y2="332" stroke={e2.isActive ? RYOKU : INK} strokeWidth={e2.strokeWidth} opacity={e2.opacity} />
      <line x1="444" y1="308" x2="444" y2="332" stroke={e4.isActive ? RYOKU : INK} strokeWidth={e4.strokeWidth} opacity={e4.opacity} />

      {/* Subtle animated signal flow between access nodes through transport cloud */}
      {layers.showDirections && (
        <>
          <SignalDot path="M 196 88 L 196 150 L 320 210 L 444 270 L 444 332" active={e3.isActive || e2.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="Поток" />
          <SignalDot path="M 196 58 L 196 150" active={e1.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} />
          <SignalDot path="M 444 270 L 444 362" active={e4.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} />
        </>
      )}

      {/* 4 Access Node circles («УД») seated on the transport network edge, just like Fig. 1 */}
      {[
        { id: 'acc-a', cx: 196, cy: 146, st: stUd, n: 2 },
        { id: 'mgmt', cx: 444, cy: 146, st: stMgmt, n: 4 },
        { id: 'acc-a', cx: 196, cy: 274, st: stUd, n: 2 },
        { id: 'acc-b', cx: 444, cy: 274, st: stUdB, n: 5 },
      ].map((c, idx) => (
        <InteractiveNodeGroup
          key={`ud-${idx}`}
          nodeId={c.id}
          label="Узел доступа (УД)"
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          opacity={c.st.opacity}
        >
          <circle cx={c.cx} cy={c.cy} r={34} fill={c.st.fill} stroke={c.st.stroke} strokeWidth={c.st.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x={c.cx} y={c.cy + 6} textAnchor="middle" fontSize="16" fontWeight={600} fill={INK}>
              УД
            </text>
          )}
          <NumberBadge x={c.cx + 26} y={c.cy - 22} n={c.n} active={c.st.isActive || c.st.isSelected} show={layers.showNumbers && idx < 3} />
        </InteractiveNodeGroup>
      ))}

      {/* 4 Hexagon «Сеть доступа» blocks */}
      {[
        { id: 'ab-a', cx: 196, cy: 58, st: stAccA, n: 1 },
        { id: 'ab-b', cx: 444, cy: 58, st: stAccB, n: 6 },
        { id: 'ab-a', cx: 196, cy: 362, st: stAccA, n: 1 },
        { id: 'ab-b', cx: 444, cy: 362, st: stAccB, n: 6 },
      ].map((h, idx) => (
        <InteractiveNodeGroup
          key={`acc-${idx}`}
          nodeId={h.id}
          label="Сеть доступа"
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          opacity={h.st.opacity}
        >
          <polygon points={hex(h.cx, h.cy)} fill={h.st.fill} stroke={h.st.stroke} strokeWidth={h.st.strokeWidth} strokeLinejoin="round" />
          {!layers.hideTextQuiz && (
            <>
              <text x={h.cx} y={h.cy - 3} textAnchor="middle" fontSize="14.5" fontWeight={600} fill={INK}>
                Сеть
              </text>
              <text x={h.cx} y={h.cy + 14} textAnchor="middle" fontSize="14.5" fontWeight={600} fill={INK}>
                доступа
              </text>
            </>
          )}
          <NumberBadge x={h.cx - 62} y={h.cy - 24} n={h.n} active={h.st.isActive || h.st.isSelected} show={layers.showNumbers && idx < 2} />
        </InteractiveNodeGroup>
      ))}

      {/* Bottom textbook caption */}
      {layers.showLabels && (
        <text x="320" y="408" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 1. Связи между сетями (УД — узел доступа на границе транспортной сети)
        </text>
      )}
    </svg>
  );
}
