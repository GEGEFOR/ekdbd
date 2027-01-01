import {
  AMBER,
  INDIGO,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  SchematicDefs,
  SignalDot,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 52: diamond NE(C) synchronization star */
export function Fig52SyncStar({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stPrc = nodeVisualState('prc', selectedNodeId, currentStep);
  const stSsu = nodeVisualState('ssu', selectedNodeId, currentStep);
  const stAdm1 = nodeVisualState('adm1', selectedNodeId, currentStep);
  const stAdm2 = nodeVisualState('adm2', selectedNodeId, currentStep);
  const c1 = edgeVisualState('c1', currentStep);
  const c2 = edgeVisualState('c2', currentStep);
  const c3 = edgeVisualState('c3', currentStep);
  const fb = edgeVisualState('fb', currentStep);

  const diamond = (cx: number, cy: number, r = 42) =>
    `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;

  return (
    <svg viewBox="0 0 680 370" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* External sync input arrow matching Fig. 52 */}
      <InteractiveNodeGroup nodeId="prc" label="Внешний источник синхронизации (ПЭГ G.811)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPrc.opacity}>
        <line x1="64" y1="184" x2="292" y2="184" stroke={c1.isActive ? INDIGO : INK} strokeWidth={c1.strokeWidth} markerEnd={`url(#rec-arr-i-${spec.id})`} />
        <text x="172" y="160" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>Внешний источник</text>
        <text x="172" y="177" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>синхронизации</text>
        <NumberBadge x={68} y={184} n={1} active={stPrc.isActive || stPrc.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Diagonal arrows from central NE to 4 outer NE diamonds */}
      <line x1="308" y1="152" x2="248" y2="96" stroke={c2.isActive ? INDIGO : INK} strokeWidth={c2.strokeWidth} markerEnd={`url(#rec-arr-i-${spec.id})`} />
      <line x1="372" y1="152" x2="432" y2="96" stroke={c3.isActive ? INDIGO : INK} strokeWidth={c3.strokeWidth} markerEnd={`url(#rec-arr-i-${spec.id})`} />
      <line x1="308" y1="216" x2="248" y2="272" stroke={fb.isActive ? AMBER : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <line x1="372" y1="216" x2="432" y2="272" stroke={c3.isActive ? INDIGO : INK} strokeWidth={c3.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />

      {/* Outer continuation arrows «К другим NE» */}
      <line x1="190" y1="36" x2="152" y2="2" stroke={INK} strokeWidth="1.2" />
      <line x1="490" y1="36" x2="528" y2="2" stroke={INK} strokeWidth="1.2" />
      <line x1="190" y1="322" x2="146" y2="352" stroke={INK} strokeWidth="1.2" markerEnd={`url(#rec-arr-${spec.id})`} />
      <line x1="490" y1="322" x2="534" y2="352" stroke={INK} strokeWidth="1.2" markerEnd={`url(#rec-arr-${spec.id})`} />

      {/* Central NE(C) */}
      <InteractiveNodeGroup nodeId="ssu" label="Центральный узел NE с генератором С (ВЗГ/G.812)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stSsu.opacity}>
        <polygon points={diamond(340, 184, 46)} fill={stSsu.fill} stroke={stSsu.stroke} strokeWidth={stSsu.strokeWidth} />
        <text x="340" y="189" textAnchor="middle" fontSize="16" fontWeight={700} fill={INK}>NE</text>
        <text x="340" y="250" textAnchor="middle" fontSize="14" fontWeight={700} fill={INDIGO}>C</text>
        <NumberBadge x={340} y={138} n={2} active={stSsu.isActive || stSsu.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* 4 Outer NE(C) diamonds */}
      {[
        { cx: 218, cy: 66, id: 'adm1', st: stAdm1, label: 'К другим NE', lx: 112, ly: 70, n: 3 },
        { cx: 462, cy: 66, id: 'adm1', st: stAdm1, label: 'К другим NE', lx: 568, ly: 70, n: 3 },
        { cx: 218, cy: 294, id: 'adm2', st: stAdm2, label: 'К другим NE', lx: 112, ly: 298, n: 4 },
        { cx: 462, cy: 294, id: 'adm2', st: stAdm2, label: 'К другим NE', lx: 568, ly: 298, n: 4 },
      ].map((d, i) => (
        <InteractiveNodeGroup key={`ne-${i}`} nodeId={d.id} label={`Сетевой элемент NE (С) — ${d.label}`} selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={d.st.opacity}>
          <polygon points={diamond(d.cx, d.cy, 40)} fill={d.st.fill} stroke={d.st.stroke} strokeWidth={d.st.strokeWidth} />
          <text x={d.cx} y={d.cy + 5} textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>NE</text>
          <text x={d.cx + (i % 2 === 0 ? 32 : -32)} y={d.cy + 42} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INDIGO}>C</text>
          {layers.showLabels && (
            <text x={d.lx} y={d.ly} textAnchor="middle" fontSize="12.5" fill={INK_MUTED}>{d.label}</text>
          )}
          <NumberBadge x={d.cx + 32} y={d.cy - 28} n={d.n} active={d.st.isActive || d.st.isSelected} show={layers.showNumbers && i % 2 === 0} />
        </InteractiveNodeGroup>
      ))}

      {layers.showDirections && (
        <>
          <SignalDot path="M 64 184 L 292 184" active={c1.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} label="PRC" />
          <SignalDot path="M 308 152 L 248 96" active={c2.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} />
          <SignalDot path="M 248 272 L 308 216" active={fb.isActive} staticMode={layers.staticMode} dur={dur} color={AMBER} label="DNU" />
        </>
      )}

      {layers.showLabels && (
        <text x="340" y="360" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 52. Система синхронизации (C — внутренний тактовый генератор сетевого элемента NE)
        </text>
      )}
    </svg>
  );
}
