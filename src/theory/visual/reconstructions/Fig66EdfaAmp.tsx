import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RED,
  SchematicDefs,
  SignalDot,
  TEAL,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 66: EDFA optical amplifier with isolators, WDM couplers, pump laser, and coiled Er-doped fiber */
export function Fig66EdfaAmp({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stIn = nodeVisualState('sig-in', selectedNodeId, currentStep);
  const stPump = nodeVisualState('pump', selectedNodeId, currentStep);
  const stEdf = nodeVisualState('edf', selectedNodeId, currentStep);
  const stOut = nodeVisualState('sig-out', selectedNodeId, currentStep);
  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);
  const p1 = edgeVisualState('p1', currentStep);

  return (
    <svg viewBox="0 0 800 320" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Main horizontal optical fiber path */}
      <line x1="20" y1="142" x2="146" y2="142" stroke={TEAL} strokeWidth="2.4" markerEnd={`url(#rec-arr-t-${spec.id})`} />
      <line x1="210" y1="142" x2="340" y2="142" stroke={RED} strokeWidth="2.2" />
      <line x1="480" y1="142" x2="585" y2="142" stroke={RED} strokeWidth="2.2" />
      <line x1="650" y1="142" x2="778" y2="142" stroke={TEAL} strokeWidth="2.4" markerEnd={`url(#rec-arr-t-${spec.id})`} />

      {/* Input label */}
      <InteractiveNodeGroup nodeId="sig-in" label="Входной оптический сигнал (1550 нм)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stIn.opacity}>
        <text x="82" y="168" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>Входной</text>
        <text x="82" y="185" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>сигнал</text>
        {/* Left optical isolator */}
        <rect x="148" y="131" width="62" height="22" rx="4" fill="#0F766E" fillOpacity="0.88" stroke={INK} strokeWidth="1.2" />
        <line x1="164" y1="142" x2="196" y2="142" stroke="#FFFFFF" strokeWidth="1.8" />
        <polygon points="196,138 203,142 196,146" fill="#FFFFFF" />
        <text x="179" y="102" textAnchor="middle" fontSize="12" fill={INK}>Оптический</text>
        <text x="179" y="118" textAnchor="middle" fontSize="12" fill={INK}>изолятор</text>
        <NumberBadge x={150} y={128} n={1} active={stIn.isActive || stIn.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Left WDM coupler */}
      <rect x="278" y="131" width="62" height="22" rx="4" fill="#0F766E" fillOpacity="0.88" stroke={INK} strokeWidth="1.2" />
      <text x="309" y="176" textAnchor="middle" fontSize="11.5" fill={INK}>Объединитель</text>
      <text x="309" y="191" textAnchor="middle" fontSize="11.5" fill={INK}>накачки и сигнала</text>
      <text x="309" y="206" textAnchor="middle" fontSize="11.5" fontWeight={600} fill={TEAL}>(WDM)</text>

      {/* Pump laser source + curved fiber into WDM coupler */}
      <InteractiveNodeGroup nodeId="pump" label="Лазер накачки (980 или 1480 нм)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPump.opacity}>
        <rect x="108" y="218" width="136" height="58" rx="10" fill={stPump.fill} stroke={AMBER} strokeWidth={stPump.strokeWidth} />
        <text x="176" y="244" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>Источник</text>
        <text x="176" y="262" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>накачки</text>
        <path
          d="M 244 246 C 266 246, 250 156, 278 148"
          fill="none"
          stroke={p1.isActive ? AMBER : INK}
          strokeWidth={p1.isActive ? 2.4 : 1.4}
          markerEnd={`url(#rec-arr-a-${spec.id})`}
        />
        <NumberBadge x={114} y={218} n={2} active={stPump.isActive || stPump.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Coiled red erbium-doped fiber loop (exact centerpiece of Fig. 66!) */}
      <InteractiveNodeGroup nodeId="edf" label="Волокно, легированное эрбием (Er³⁺)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stEdf.opacity}>
        <circle cx="408" cy="102" r="40" fill="none" stroke={RED} strokeWidth="2.4" strokeOpacity="0.88" />
        <circle cx="412" cy="104" r="40" fill="none" stroke={RED} strokeWidth="2.0" strokeOpacity="0.72" />
        <circle cx="416" cy="102" r="40" fill="none" stroke={RED} strokeWidth="1.8" strokeOpacity="0.6" />
        <text x="412" y="34" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>Волокно, легированное</text>
        <text x="412" y="50" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>эрбием</text>
        <NumberBadge x={456} y={68} n={3} active={stEdf.isActive || stEdf.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Right WDM filter + stray pump drain line */}
      <rect x="480" y="131" width="62" height="22" rx="4" fill="#0F766E" fillOpacity="0.88" stroke={INK} strokeWidth="1.2" />
      <text x="511" y="176" textAnchor="middle" fontSize="12" fontWeight={600} fill={TEAL}>WDM</text>
      <path d="M 542 150 C 570 156, 560 198, 594 212" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="596" cy="213" r="2.5" fill={INK} />

      {/* Right optical isolator + Output label */}
      <InteractiveNodeGroup nodeId="sig-out" label="Выходной усиленный сигнал" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOut.opacity}>
        <rect x="588" y="131" width="62" height="22" rx="4" fill="#0F766E" fillOpacity="0.88" stroke={INK} strokeWidth="1.2" />
        <line x1="604" y1="142" x2="636" y2="142" stroke="#FFFFFF" strokeWidth="1.8" />
        <polygon points="636,138 643,142 636,146" fill="#FFFFFF" />
        <text x="619" y="102" textAnchor="middle" fontSize="12" fill={INK}>Оптический</text>
        <text x="619" y="118" textAnchor="middle" fontSize="12" fill={INK}>изолятор</text>
        <text x="720" y="168" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>Выходной</text>
        <text x="720" y="185" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>сигнал</text>
        <NumberBadge x={646} y={128} n={4} active={stOut.isActive || stOut.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {layers.showDirections && (
        <>
          <SignalDot path="M 20 142 L 278 142" active={o1.isActive} staticMode={layers.staticMode} dur={dur} color={TEAL} label="1550" />
          <SignalDot path="M 244 246 C 266 246, 250 156, 278 148" active={p1.isActive} staticMode={layers.staticMode} dur={dur} color={AMBER} label="980" />
          <SignalDot path="M 542 142 L 778 142" active={o2.isActive} staticMode={layers.staticMode} dur={dur} color={RED} label="+G дБ" />
        </>
      )}

      {layers.showLabels && (
        <text x="400" y="302" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 66. Схема эрбиевого волоконного усилителя EDFA (прямое оптическое усиление 1R в C/L-диапазоне)
        </text>
      )}
    </svg>
  );
}
