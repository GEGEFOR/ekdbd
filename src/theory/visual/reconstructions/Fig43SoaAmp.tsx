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
 * Faithful two-part reconstruction of Fig. 43 — Semiconductor Optical Amplifier (ППЛУ / SOA)
 * Top: longitudinal coupling cross-section (input fiber core -> coupling gap -> active layer -> output fiber core)
 * Bottom: enlarged end-face inset showing active layer band and circular fiber beam overlap spot.
 */
export function Fig43SoaAmp({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 660 360');
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig43)' : undefined;

  const stIn = nodeVisualState('in', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stAct = nodeVisualState('active', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOut = nodeVisualState('out', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 43. Полупроводниковый лазерный усилитель (ППЛУ)">
      <SchematicDefs id="fig43" />
      <rect x={0} y={0} width={660} height={360} fill={PAPER} />

      {/* ================================================================ */}
      {/* TOP: Longitudinal cross-section                                   */}
      {/* ================================================================ */}
      {/* Input fiber (left) */}
      <InteractiveNodeGroup
        nodeId="in"
        label="Входное оптическое волокно и сердцевина"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stIn.opacity}
      >
        <path d="M90,54 L208,54 L208,118 L90,118" fill="#F5F4EF" stroke={stIn.stroke} strokeWidth={stIn.strokeWidth} />
        <line x1={90} y1={86} x2={208} y2={86} stroke={AMBER} strokeWidth={4} opacity={0.4} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={144} y={90} textAnchor="end" fontSize="12" fontWeight={600} fill={INK}>Сердцевина</text>
            <line x1={150} y1={86} x2={202} y2={86} stroke={INK} strokeWidth={1.3} markerEnd={arr} />
            <text x={149} y={44} textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>Входное волокно</text>
          </>
        )}
        <NumberBadge x={96} y={58} n={1} active={stIn.isSelected || stIn.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Hatched input coupling zone */}
      <rect x={208} y={62} width={38} height={48} fill="url(#rec-hatch-fig43)" stroke={INK} strokeWidth={1.3} />

      {/* SOA chip body + horizontal active layer */}
      <InteractiveNodeGroup
        nodeId="active"
        label="Активный слой полупроводникового усилителя"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stAct.opacity}
      >
        <rect x={246} y={62} width={186} height={48} fill={stAct.fill} stroke={stAct.stroke} strokeWidth={stAct.strokeWidth} />
        <rect x={246} y={80} width={186} height={11} fill="#6E7973" stroke={INK} strokeWidth={1.1} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={339} y={32} textAnchor="middle" fontSize="12" fontWeight={700} fill={RYOKU}>
              ППЛУ (активная область)
            </text>
            <line x1={314} y1={39} x2={288} y2={80} stroke={INK} strokeWidth={1.1} />
            <text x={339} y={132} textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>
              Накачка током (p-n переход)
            </text>
          </>
        )}
        <NumberBadge x={339} y={62} n={2} active={stAct.isSelected || stAct.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Coupling lens / tapered beam to output fiber */}
      <polygon points="432,80 474,73 474,99 432,91" fill={RYOKU} fillOpacity={0.18} stroke={INK} strokeWidth={1} />
      <circle cx={468} cy={76} r={3} fill={INK} />
      <circle cx={468} cy={96} r={3} fill={INK} />

      {/* Output fiber (right) */}
      <InteractiveNodeGroup
        nodeId="out"
        label="Выходное оптическое волокно (усиленный сигнал)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOut.opacity}
      >
        <path d="M582,36 L474,36 L474,136 L582,136" fill="#F5F4EF" stroke={stOut.stroke} strokeWidth={stOut.strokeWidth} />
        <line x1={474} y1={86} x2={582} y2={86} stroke={RYOKU} strokeWidth={5.5} opacity={0.45} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <line x1={478} y1={86} x2={514} y2={86} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
            <text x={520} y={90} fontSize="12" fontWeight={600} fill={INK}>Сердцевина</text>
            <text x={528} y={28} textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>Выходное волокно</text>
          </>
        )}
        <NumberBadge x={578} y={40} n={3} active={stOut.isSelected || stOut.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Callout line from coupling zone to zoomed end-face inset */}
      <line x1={227} y1={110} x2={192} y2={166} stroke={INK} strokeWidth={1.25} strokeDasharray="4 3" />

      {/* ================================================================ */}
      {/* BOTTOM: Zoomed end-face cross-section inset                       */}
      {/* ================================================================ */}
      <g opacity={stAct.opacity}>
        <rect x={144} y={168} width={176} height={96} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
        {/* Active layer horizontal band */}
        <rect x={144} y={196} width={176} height={18} fill="#7B8680" stroke={INK} strokeWidth={1.2} />
        {/* Input fiber circular spot overlapping active layer */}
        <circle cx={232} cy={205} r={24} fill={AMBER} fillOpacity={0.18} stroke={INK} strokeWidth={1.35} />
        {/* Label arrows matching original fig-43.jpg */}
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <line x1={356} y1={205} x2={322} y2={205} stroke={INK} strokeWidth={1.3} markerEnd={arr} />
            <text x={364} y={201} fontSize="12" fontWeight={600} fill={INK}>Активный слой</text>
            <text x={364} y={217} fontSize="12" fontWeight={600} fill={INK}>полупроводникового</text>
            <text x={364} y={233} fontSize="12" fontWeight={600} fill={INK}>усилителя</text>

            <line x1={184} y1={280} x2={220} y2={226} stroke={INK} strokeWidth={1.25} />
            <text x={208} y={294} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>
              Область, в которую попадает
            </text>
            <text x={208} y={310} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>
              сигнал из входного волокна
            </text>
            <text x={450} y={266} textAnchor="middle" fontSize="10" fill={AMBER} fontWeight={600}>
              (большая часть света теряется
            </text>
            <text x={450} y={280} textAnchor="middle" fontSize="10" fill={AMBER} fontWeight={600}>
              вне тонкого активного слоя!)
            </text>
          </>
        )}
      </g>

      {/* Signal motion dots */}
      <SignalDot path="M110,86 L246,86" color={AMBER} dur={dur} active={o1.isActive} staticMode={layers.staticMode} label="слабый" />
      <SignalDot path="M246,86 L560,86" color={RYOKU} dur={dur} active={o2.isActive} staticMode={layers.staticMode} label="усил." />

      <text x={330} y={342} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 43. Полупроводниковый лазерный усилитель (ППЛУ / SOA) и увеличенный торец активного слоя
      </text>
    </svg>
  );
}
