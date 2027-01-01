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

/**
 * Faithful reconstruction of Fig. 70 — Ultra-long-haul bidirectional point-to-point WDM link
 * with SDH clients, T transponders (λ₁…λ₃₁ + direct λ₃₂), terminal MUX trapezoids,
 * symmetric B → A → A → P (eastbound) and P ← A ← A ← B (westbound) optical amplifiers,
 * and dashed supervisory/site enclosure contours.
 */
export function Fig70UltraLongWdm({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 860 330');
  const dur = `${(2.0 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig70)' : undefined;

  const stIn = nodeVisualState('in', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOadm = nodeVisualState('oadm', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOut = nodeVisualState('out', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stDrop = nodeVisualState('drop', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);
  const d1 = edgeVisualState('d1', currentStep);
  const d2 = edgeVisualState('d2', currentStep);

  const AmpRight = ({ x, y, lbl }: { x: number; y: number; lbl: string }) => (
    <g>
      <polygon points={`${x},${y - 24} ${x},${y + 24} ${x + 36},${y}`} fill={PAPER} stroke={INK} strokeWidth={1.5} />
      <text x={x + 13} y={y + 4} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>{lbl}</text>
    </g>
  );

  const AmpLeft = ({ x, y, lbl }: { x: number; y: number; lbl: string }) => (
    <g>
      <polygon points={`${x},${y - 24} ${x},${y + 24} ${x - 36},${y}`} fill={PAPER} stroke={INK} strokeWidth={1.5} />
      <text x={x - 13} y={y + 4} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>{lbl}</text>
    </g>
  );

  const channels = [
    { y: 58, lbl: 'λ₁', hasT: true },
    { y: 98, lbl: 'λ₂', hasT: true },
    { y: 138, lbl: 'λ₃', hasT: true },
    { y: 178, lbl: 'λ₃₁', hasT: true },
    { y: 214, lbl: 'λ₃₂', hasT: false },
  ];

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 70. Сверхдальняя двухточечная связь на основе терминальных мультиплексоров WDM">
      <SchematicDefs id="fig70" />
      <rect x={0} y={0} width={860} height={330} fill={PAPER} />

      {/* Dashed supervisory enclosure boxes matching original fig-70.jpg */}
      <g stroke="#7D8680" strokeWidth={1.15} strokeDasharray="5 3" fill="none">
        <polyline points="82,250 82,282 288,282 288,220" />
        <polyline points="326,118 326,258 386,258 386,216" />
        <polyline points="424,118 424,258 484,258 484,216" />
        <polyline points="528,220 528,282 778,282 778,250" />
      </g>

      {/* Left SDH tributaries + T transponders */}
      <InteractiveNodeGroup nodeId="in" label="Входной спектр SDH и транспондеры T (λ₁…λ₃₂)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stIn.opacity}>
        {channels.map((c) => (
          <g key={`lc-${c.lbl}`}>
            <polygon points={`22,${c.y - 14} 22,${c.y + 14} 50,${c.y}`} fill={stIn.fill} stroke={stIn.stroke} strokeWidth={1.3} />
            <text x={31} y={c.y + 3} textAnchor="middle" fontSize="6.8" fontWeight={700} fill={INK}>SDH</text>
            <line x1={50} y1={c.y} x2={c.hasT ? 66 : 114} y2={c.y} stroke={INK} strokeWidth={1.2} />
            {c.hasT && (
              <>
                <rect x={66} y={c.y - 9} width={18} height={18} rx={2} fill={AMBER} fillOpacity={0.18} stroke={AMBER} strokeWidth={1.2} />
                <text x={75} y={c.y + 4} textAnchor="middle" fontSize="10" fontWeight={700} fill={AMBER}>T</text>
                <line x1={84} y1={c.y} x2={114} y2={c.y} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
              </>
            )}
            <text x={99} y={c.y - 5} textAnchor="middle" fontSize="10" fontWeight={700} fill={c.hasT ? RYOKU : INDIGO}>{c.lbl}</text>
          </g>
        ))}
        {/* Left MUX trapezoid */}
        <polygon points="116,42 152,58 152,226 116,242" fill={stIn.fill} stroke={stIn.stroke} strokeWidth={stIn.strokeWidth} />
        <text x={134} y={142} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK} transform="rotate(-90 134 142)">MUX</text>
        <NumberBadge x={134} y={42} n={1} active={stIn.isSelected || stIn.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Center Bidirectional Dual-Fiber Optical Line with B, A, A, P */}
      <InteractiveNodeGroup nodeId="oadm" label="Двухволоконный тракт усиления (B → A → A → P)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOadm.opacity}>
        {/* Upper fiber pair (Eastbound →) */}
        <line x1={152} y1={86} x2={708} y2={86} stroke={o1.isActive || o2.isActive ? RYOKU : INK} strokeWidth={1.5} />
        <line x1={152} y1={94} x2={708} y2={94} stroke={o1.isActive || o2.isActive ? RYOKU : INK} strokeWidth={1.5} />
        {/* Lower fiber pair (Westbound ←) */}
        <line x1={152} y1={188} x2={708} y2={188} stroke={d1.isActive || d2.isActive ? TEAL : INK} strokeWidth={1.5} />
        <line x1={152} y1={196} x2={708} y2={196} stroke={d1.isActive || d2.isActive ? TEAL : INK} strokeWidth={1.5} />

        {/* Eastbound amps: B -> A -> A -> P */}
        <AmpRight x={252} y={90} lbl="B" />
        <AmpRight x={340} y={90} lbl="A" />
        <AmpRight x={438} y={90} lbl="A" />
        <AmpRight x={556} y={90} lbl="P" />

        {/* Westbound amps: P <- A <- A <- B */}
        <AmpLeft x={288} y={192} lbl="P" />
        <AmpLeft x={376} y={192} lbl="A" />
        <AmpLeft x={474} y={192} lbl="A" />
        <AmpLeft x={592} y={192} lbl="B" />

        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={430} y={48} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={RYOKU}>Прямое направление (B → A → A → P) →</text>
            <text x={430} y={232} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={TEAL}>← Обратное направление (P ← A ← A ← B)</text>
          </>
        )}
        <NumberBadge x={430} y={141} n={2} active={stOadm.isSelected || stOadm.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Supervisory dashed drop label node */}
      <InteractiveNodeGroup nodeId="drop" label="Пунктирная цепь контроля и управления узлами (OSC)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stDrop.opacity}>
        <text x={430} y={272} textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>
          Контур управления и телеметрии усилительных пунктов
        </text>
        <NumberBadge x={200} y={282} n={4} active={stDrop.isSelected || stDrop.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Right MUX trapezoid + T transponders + SDH outputs */}
      <InteractiveNodeGroup nodeId="out" label="Приёмный терминал MUX, транспондеры T и SDH" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOut.opacity}>
        <polygon points="708,58 744,42 744,242 708,226" fill={stOut.fill} stroke={stOut.stroke} strokeWidth={stOut.strokeWidth} />
        <text x={726} y={142} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK} transform="rotate(-90 726 142)">MUX</text>
        {channels.map((c) => (
          <g key={`rc-${c.lbl}`}>
            <line x1={744} y1={c.y} x2={c.hasT ? 776 : 810} y2={c.y} stroke={INK} strokeWidth={1.2} />
            {c.hasT && (
              <>
                <rect x={776} y={c.y - 9} width={18} height={18} rx={2} fill={AMBER} fillOpacity={0.18} stroke={AMBER} strokeWidth={1.2} />
                <text x={785} y={c.y + 4} textAnchor="middle" fontSize="10" fontWeight={700} fill={AMBER}>T</text>
                <line x1={794} y1={c.y} x2={810} y2={c.y} stroke={INK} strokeWidth={1.2} />
              </>
            )}
            <text x={760} y={c.y - 5} textAnchor="middle" fontSize="10" fontWeight={700} fill={c.hasT ? RYOKU : INDIGO}>{c.lbl}</text>
            <polygon points={`838,${c.y - 14} 838,${c.y + 14} 810,${c.y}`} fill={stOut.fill} stroke={stOut.stroke} strokeWidth={1.3} />
            <text x={829} y={c.y + 3} textAnchor="middle" fontSize="6.8" fontWeight={700} fill={INK}>SDH</text>
          </g>
        ))}
        <NumberBadge x={726} y={42} n={3} active={stOut.isSelected || stOut.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Motion dots */}
      <SignalDot path="M152,90 L708,90" color={RYOKU} dur={dur} active={o1.isActive || o2.isActive} staticMode={layers.staticMode} label="λ₁…λ₃₂ →" />
      <SignalDot path="M708,192 L152,192" color={TEAL} dur={dur} active={d1.isActive || d2.isActive} staticMode={layers.staticMode} label="← λ₁…λ₃₂" />

      <text x={430} y={312} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 70. Сверхдальняя двухточечная связь на основе терминальных мультиплексоров WDM
      </text>
    </svg>
  );
}
