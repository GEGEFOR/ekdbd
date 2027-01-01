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
 * Faithful reconstruction of Fig. 59 — WDM multiplexing scheme with transponders,
 * OMUX/ODMUX trapezoids, circular optical isolators, fiber coils, and optical amplifier (УО).
 */
export function Fig59WdmTransponders({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 820 260');
  const dur = `${(1.9 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig59)' : undefined;

  const stTr1 = nodeVisualState('tr1', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stTr2 = nodeVisualState('tr2', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOm = nodeVisualState('om', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stFib = nodeVisualState('fiber', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOd = nodeVisualState('od', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);
  const o3 = edgeVisualState('o3', currentStep);
  const o4 = edgeVisualState('o4', currentStep);

  const Isolator = ({ cx, cy }: { cx: number; cy: number }) => (
    <g>
      <circle cx={cx} cy={cy} r={20} fill="#FFFFFF" stroke={INK} strokeWidth={1.4} />
      <line x1={cx - 10} y1={cy + 8} x2={cx + 2} y2={cy - 8} stroke={INK} strokeWidth={1.25} markerEnd={arr} />
      <line x1={cx - 1} y1={cy + 9} x2={cx + 11} y2={cy - 7} stroke={INK} strokeWidth={1.25} markerEnd={arr} />
    </g>
  );

  const FiberCoil = ({ cx, cy }: { cx: number; cy: number }) => (
    <ellipse cx={cx} cy={cy - 6} rx={11} ry={6.5} fill="none" stroke={RYOKU} strokeWidth={1.5} />
  );

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 59. Схема мультиплексирования с использованием транспондеров">
      <SchematicDefs id="fig59" />
      <rect x={0} y={0} width={820} height={260} fill={PAPER} />

      {/* Left STM-N clients */}
      <g>
        <line x1={22} y1={68} x2={52} y2={68} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <rect x={54} y={48} width={66} height={40} rx={2} fill={PAPER} stroke={INK} strokeWidth={1.4} />
        <text x={87} y={73} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK}>STM-N</text>
        <line x1={120} y1={68} x2={152} y2={68} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={136} y={60} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>

        {/* Middle λ client */}
        <line x1={114} y1={116} x2={152} y2={116} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={132} y={108} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>

        <line x1={22} y1={164} x2={52} y2={164} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <rect x={54} y={144} width={66} height={40} rx={2} fill={PAPER} stroke={INK} strokeWidth={1.4} />
        <text x={87} y={169} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK}>STM-N</text>
        <line x1={120} y1={164} x2={152} y2={164} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={136} y={156} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>
      </g>

      {/* Left Transponder vertical bar */}
      <InteractiveNodeGroup nodeId="tr1" label="Передающий транспондер (окрашивание λ → λ₁…λₙ)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTr1.opacity}>
        <rect x={154} y={38} width={30} height={156} rx={2} fill={stTr1.fill} stroke={stTr1.stroke} strokeWidth={stTr1.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={169} y={116} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK} transform="rotate(-90 169 116)">
            Транспондер
          </text>
        )}
        <NumberBadge x={169} y={34} n={1} active={stTr1.isSelected || stTr1.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Colored wavelengths into OMUX */}
      {[
        { y: 68, lbl: 'λ₁', c: AMBER },
        { y: 116, lbl: 'λ₂', c: INDIGO },
        { y: 164, lbl: 'λₙ', c: TEAL },
      ].map((w) => (
        <g key={`l-${w.lbl}`}>
          <line x1={184} y1={w.y} x2={224} y2={w.y} stroke={o1.isActive || o2.isActive ? w.c : INK} strokeWidth={1.6} markerEnd={arr} />
          <text x={204} y={w.y - 7} textAnchor="middle" fontSize="11" fontWeight={700} fill={w.c}>{w.lbl}</text>
        </g>
      ))}

      {/* OMUX trapezoid */}
      <InteractiveNodeGroup nodeId="om" label="Оптический мультиплексор OMUX" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOm.opacity}>
        <polygon points="226,34 260,50 260,182 226,198" fill={stOm.fill} stroke={stOm.stroke} strokeWidth={stOm.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={243} y={116} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK} transform="rotate(-90 243 116)">
            OMUX
          </text>
        )}
        <NumberBadge x={243} y={34} n={3} active={stOm.isSelected || stOm.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Single optical fiber span with isolators, coils, and optical amplifier УО */}
      <InteractiveNodeGroup nodeId="fiber" label="Оптическое волокно, изоляторы и усилитель УО" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stFib.opacity}>
        <line x1={260} y1={116} x2={560} y2={116} stroke={o3.isActive ? RYOKU : INK} strokeWidth={o3.isActive ? 2.5 : 1.7} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <text x={274} y={106} fontSize="11" fontWeight={700} fill={RYOKU}>Σλ</text>
        )}
        <Isolator cx={312} cy={116} />
        <FiberCoil cx={354} cy={116} />
        {/* Optical amplifier УО triangle */}
        <polygon points="392,86 392,146 440,116" fill={stFib.fill} stroke={stFib.isSelected || stFib.isActive ? RYOKU : INK} strokeWidth={1.7} />
        {!layers.hideTextQuiz && (
          <text x={409} y={120} textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>УО</text>
        )}
        <Isolator cx={476} cy={116} />
        <FiberCoil cx={518} cy={116} />
        <NumberBadge x={410} y={82} n={4} active={stFib.isSelected || stFib.isActive} show={layers.showNumbers} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <text x={410} y={162} textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>изолятор · ОВ · усилитель · изолятор</text>
        )}
      </InteractiveNodeGroup>

      {/* ODMUX trapezoid */}
      <InteractiveNodeGroup nodeId="od" label="Оптический демультиплексор ODMUX" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOd.opacity}>
        <polygon points="562,50 596,34 596,198 562,182" fill={stOd.fill} stroke={stOd.stroke} strokeWidth={stOd.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={579} y={116} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK} transform="rotate(-90 579 116)">
            ODMUX
          </text>
        )}
        <NumberBadge x={579} y={34} n={5} active={stOd.isSelected || stOd.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Colored wavelengths out of ODMUX */}
      {[
        { y: 68, lbl: 'λ₁', c: AMBER },
        { y: 116, lbl: 'λ₂', c: INDIGO },
        { y: 164, lbl: 'λₙ', c: TEAL },
      ].map((w) => (
        <g key={`r-${w.lbl}`}>
          <line x1={596} y1={w.y} x2={636} y2={w.y} stroke={o4.isActive ? w.c : INK} strokeWidth={1.6} markerEnd={arr} />
          <text x={616} y={w.y - 7} textAnchor="middle" fontSize="11" fontWeight={700} fill={w.c}>{w.lbl}</text>
        </g>
      ))}

      {/* Right Transponder vertical bar */}
      <InteractiveNodeGroup nodeId="tr2" label="Принимающий транспондер (λ₁…λₙ → стандартная λ)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTr2.opacity}>
        <rect x={638} y={38} width={30} height={156} rx={2} fill={stTr2.fill} stroke={stTr2.stroke} strokeWidth={stTr2.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={653} y={116} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK} transform="rotate(-90 653 116)">
            Транспондер
          </text>
        )}
        <NumberBadge x={653} y={34} n={2} active={stTr2.isSelected || stTr2.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Right STM-N clients */}
      <g>
        <line x1={668} y1={68} x2={698} y2={68} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={683} y={60} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>
        <rect x={700} y={48} width={66} height={40} rx={2} fill={PAPER} stroke={INK} strokeWidth={1.4} />
        <text x={733} y={73} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK}>STM-N</text>
        <line x1={766} y1={68} x2={796} y2={68} stroke={INK} strokeWidth={1.4} markerEnd={arr} />

        <line x1={668} y1={116} x2={708} y2={116} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={688} y={108} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>

        <line x1={668} y1={164} x2={698} y2={164} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
        <text x={683} y={156} textAnchor="middle" fontSize="11" fill={INK_MUTED}>λ</text>
        <rect x={700} y={144} width={66} height={40} rx={2} fill={PAPER} stroke={INK} strokeWidth={1.4} />
        <text x={733} y={169} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={INK}>STM-N</text>
        <line x1={766} y1={164} x2={796} y2={164} stroke={INK} strokeWidth={1.4} markerEnd={arr} />
      </g>

      {/* Motion dots */}
      <SignalDot path="M184,68 L226,68" color={AMBER} dur={dur} active={o1.isActive} staticMode={layers.staticMode} label="λ₁" />
      <SignalDot path="M184,116 L226,116" color={INDIGO} dur={dur} active={o2.isActive} staticMode={layers.staticMode} label="λ₂" />
      <SignalDot path="M260,116 L562,116" color={RYOKU} dur={dur} active={o3.isActive} staticMode={layers.staticMode} label="Σλ" />
      <SignalDot path="M596,116 L638,116" color={TEAL} dur={dur} active={o4.isActive} staticMode={layers.staticMode} label="λ" />

      <text x={410} y={238} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 59. Схема волнового мультиплексирования WDM с использованием транспондеров
      </text>
    </svg>
  );
}
