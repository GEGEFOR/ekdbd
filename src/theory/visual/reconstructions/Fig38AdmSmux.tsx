import React from 'react';
import {
  AMBER,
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

/**
 * Faithful reconstruction of Fig. 38 — ADM / SMUX in internal cross-connect switch mode
 * Exact triangular SMUX silhouette with internal matrix lines, West/East optical rings, and PDH/SDH tributaries.
 */
export function Fig38AdmSmux({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 680 320');
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig38)' : undefined;
  const arrG = layers.showDirections ? 'url(#rec-arr-g-fig38)' : undefined;
  const arrT = layers.showDirections ? 'url(#rec-arr-t-fig38)' : undefined;

  const stWest = nodeVisualState('west', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stEast = nodeVisualState('east', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stXc = nodeVisualState('xc', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stTrib = nodeVisualState('trib', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);
  const d1 = edgeVisualState('d1', currentStep);
  const d2 = edgeVisualState('d2', currentStep);

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 38. Мультиплексор ввода/вывода SMUX">
      <SchematicDefs id="fig38" />
      <rect x={0} y={0} width={680} height={320} fill={PAPER} />

      {/* Optical aggregate double fibers: Восток (top) & Запад (bottom) */}
      <g>
        {/* East (top) double line */}
        <line x1={300} y1={85} x2={610} y2={85} stroke={o2.isActive ? TEAL : INK} strokeWidth={1.6} opacity={o2.opacity} />
        <line x1={300} y1={91} x2={610} y2={91} stroke={o2.isActive ? TEAL : INK} strokeWidth={1.6} opacity={o2.opacity} />
        {/* West (bottom) double line */}
        <line x1={300} y1={217} x2={610} y2={217} stroke={o1.isActive ? RYOKU : INK} strokeWidth={1.6} opacity={o1.opacity} />
        <line x1={300} y1={223} x2={610} y2={223} stroke={o1.isActive ? RYOKU : INK} strokeWidth={1.6} opacity={o1.opacity} />

        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={324} y={70} fontSize="13" fontWeight={700} fill={INK}>Восток</text>
            <text x={324} y={248} fontSize="13" fontWeight={700} fill={INK}>Запад</text>
            <text x={456} y={148} textAnchor="middle" fontSize="12" fontWeight={600} fill={INK}>Оптический агрегатный</text>
            <text x={456} y={166} textAnchor="middle" fontSize="12" fontWeight={600} fill={INK}>канал приема/передачи</text>
          </>
        )}
      </g>

      {/* Main triangular SMUX shell with internal cross-connect matrix */}
      <InteractiveNodeGroup
        nodeId="xc"
        label="SMUX — внутренняя матрица кросс-коммутации"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stXc.opacity}
      >
        <polygon points="222,44 222,262 390,153" fill={stXc.fill} stroke={stXc.stroke} strokeWidth={stXc.strokeWidth} strokeLinejoin="round" />
        {/* Internal cross-connect diagonal lines matching original fig-38.jpg */}
        <g stroke={stXc.isSelected || stXc.isActive ? RYOKU : '#6E7973'} strokeWidth={1.25} opacity={0.9}>
          <line x1={222} y1={76} x2={292} y2={88} />
          <line x1={222} y1={96} x2={292} y2={88} />
          <line x1={222} y1={116} x2={292} y2={220} />
          <line x1={222} y1={188} x2={292} y2={88} />
          <line x1={222} y1={208} x2={292} y2={220} />
          <line x1={222} y1={228} x2={292} y2={220} />
          <line x1={222} y1={96} x2={292} y2={220} strokeDasharray="3 2" />
          <line x1={222} y1={208} x2={292} y2={88} strokeDasharray="3 2" />
        </g>
        {!layers.hideTextQuiz && (
          <text x={324} y={160} textAnchor="middle" fontSize="16" fontWeight={700} fill={stXc.isSelected || stXc.isActive ? RYOKU : INK}>
            SMUX
          </text>
        )}
        <NumberBadge x={256} y={153} n={2} active={stXc.isSelected || stXc.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* East port circle (Восток) */}
      <InteractiveNodeGroup
        nodeId="east"
        label="Агрегатный оптический порт Восток (East)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stEast.opacity}
      >
        <circle cx={292} cy={88} r={12} fill={stEast.fill} stroke={stEast.isSelected || stEast.isActive ? TEAL : INK} strokeWidth={stEast.strokeWidth} />
        <NumberBadge x={292} y={88} n={3} active={stEast.isSelected || stEast.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* West port circle (Запад) */}
      <InteractiveNodeGroup
        nodeId="west"
        label="Агрегатный оптический порт Запад (West)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stWest.opacity}
      >
        <circle cx={292} cy={220} r={12} fill={stWest.fill} stroke={stWest.isSelected || stWest.isActive ? RYOKU : INK} strokeWidth={stWest.strokeWidth} />
        <NumberBadge x={292} y={220} n={1} active={stWest.isSelected || stWest.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Left tributary arrows: PDH & SDH */}
      <InteractiveNodeGroup
        nodeId="trib"
        label="Трибутарные порты (PDH и SDH трибы)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stTrib.opacity}
      >
        {/* PDH tributaries (top 3 bidirectional arrows) */}
        {[76, 96, 116].map((ty) => (
          <g key={`pdh-${ty}`}>
            <line x1={152} y1={ty} x2={220} y2={ty} stroke={d1.isActive || d2.isActive ? AMBER : INK} strokeWidth={1.6} markerEnd={arr} />
            {layers.showDirections && (
              <polygon points={`146,${ty} 154,${ty - 3.5} 154,${ty + 3.5}`} fill={d1.isActive || d2.isActive ? AMBER : INK} />
            )}
          </g>
        ))}
        {/* SDH tributaries (bottom 3 bidirectional arrows) */}
        {[188, 208, 228].map((ty) => (
          <g key={`sdh-${ty}`}>
            <line x1={152} y1={ty} x2={220} y2={ty} stroke={d1.isActive || d2.isActive ? RYOKU : INK} strokeWidth={1.6} markerEnd={arr} />
            {layers.showDirections && (
              <polygon points={`146,${ty} 154,${ty - 3.5} 154,${ty + 3.5}`} fill={d1.isActive || d2.isActive ? RYOKU : INK} />
            )}
          </g>
        ))}
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={128} y={92} textAnchor="end" fontSize="13" fontWeight={700} fill={INK}>PDH</text>
            <text x={128} y={109} textAnchor="end" fontSize="12.5" fill={INK_MUTED}>трибы</text>
            <text x={128} y={204} textAnchor="end" fontSize="13" fontWeight={700} fill={INK}>SDH</text>
            <text x={128} y={221} textAnchor="end" fontSize="12.5" fill={INK_MUTED}>трибы</text>
          </>
        )}
        <NumberBadge x={144} y={152} n={4} active={stTrib.isSelected || stTrib.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Signal motion dots */}
      <SignalDot path="M600,220 L292,220 L222,208 L152,208" color={RYOKU} dur={dur} active={o1.isActive || d1.isActive} staticMode={layers.staticMode} label="drop" />
      <SignalDot path="M152,96 L222,96 L292,88 L600,88" color={TEAL} dur={dur} active={o2.isActive || d2.isActive} staticMode={layers.staticMode} label="add" />

      {/* Subtle directional arrows when idle? No, keep clean; arrows show via markers */}
      <line x1={380} y1={85} x2={420} y2={85} stroke="none" markerEnd={arrT} />
      <line x1={420} y1={217} x2={380} y2={217} stroke="none" markerEnd={arrG} />

      <text x={340} y={300} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 38. Мультиплексор ввода/вывода в режиме внутреннего коммутатора (SMUX)
      </text>
    </svg>
  );
}
