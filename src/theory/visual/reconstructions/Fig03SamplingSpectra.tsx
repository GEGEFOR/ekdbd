import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  TEAL,
  nodeVisualState,
} from './reconstructionShared';

/** Exact 3-panel reconstruction of PDF Fig. 3 (а: impulses + Tд, б: critical 2fв=fд + ФНЧ, в: real 0,3-3,4 + ЗП + 4,6/8/11,4 kHz) */
export function Fig03SamplingSpectra({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  const stIn = nodeVisualState('lpf-in', selectedNodeId, currentStep);
  const stSamp = nodeVisualState('sampler', selectedNodeId, currentStep);
  const stGuard = nodeVisualState('guard', selectedNodeId, currentStep);
  const stOut = nodeVisualState('lpf-out', selectedNodeId, currentStep);

  return (
    <svg viewBox="0 0 640 500" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Panel а: Дискретизированный сигнал во времени */}
      <InteractiveNodeGroup nodeId="sampler" label="а) Временные отсчёты с периодом Tд" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stSamp.opacity}>
        {/* Horizontal quantization/reference lines */}
        {[28, 48, 68, 88, 108].map((y, i) => (
          <line key={i} x1="150" y1={y} x2="500" y2={y} stroke="#9AA39E" strokeWidth="0.9" />
        ))}
        {/* Axes */}
        <line x1="150" y1="128" x2="150" y2="14" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="150" y1="128" x2="508" y2="128" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />

        {/* Sample bars matching fig-03.jpg */}
        {[
          { x: 182, h: 66 },
          { x: 222, h: 88 },
          { x: 262, h: 96 },
          { x: 302, h: 84 },
          { x: 342, h: 46 },
          { x: 382, h: 32 },
          { x: 422, h: 26 },
        ].map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={128 - b.h}
            width="14"
            height={b.h}
            fill={stSamp.isActive || stSamp.isSelected ? '#DCEBE5' : '#FFFFFF'}
            stroke={stSamp.isActive || stSamp.isSelected ? RYOKU : INK}
            strokeWidth="1.3"
          />
        ))}
        {/* Smooth analog envelope curve */}
        <path
          d="M 150 66 C 185 38, 225 26, 270 30 C 315 34, 326 68, 348 82 C 378 98, 412 102, 468 102"
          fill="none"
          stroke={RYOKU}
          strokeWidth="2"
        />

        {/* Tд bracket */}
        <line x1="182" y1="138" x2="182" y2="156" stroke={INK} strokeWidth="1" />
        <line x1="222" y1="138" x2="222" y2="156" stroke={INK} strokeWidth="1" />
        <line x1="164" y1="148" x2="180" y2="148" stroke={INK} strokeWidth="1.2" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="242" y1="148" x2="224" y2="148" stroke={INK} strokeWidth="1.2" markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="202" y="160" textAnchor="middle" fontSize="12.5" fontStyle="italic" fontWeight={600} fill={INK}>
          T<tspan dy="2.5" fontSize="9.5" fontStyle="normal">д</tspan>
        </text>
        <text x="506" y="143" textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>t</text>
        <text x="320" y="172" textAnchor="middle" fontSize="12.5" fontStyle="italic" fill={INK_MUTED}>а</text>
        <NumberBadge x={125} y={40} n={1} active={stSamp.isActive || stSamp.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Panel б: Критический случай fд = 2fв */}
      <InteractiveNodeGroup nodeId="lpf-in" label="б) Граничный случай Котельникова: fд = 2·fв" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stIn.opacity}>
        <line x1="150" y1="278" x2="150" y2="182" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="150" y1="278" x2="508" y2="278" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="142" y="194" textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>S(f)</text>
        <text x="506" y="294" textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>f</text>

        {/* Base spectrum triangle */}
        <polygon points="180,278 240,224 300,278" fill="#E4EFEA" fillOpacity="0.8" stroke={INK} strokeWidth="1.5" />
        {/* Critical copy touching at 2fв */}
        <polygon points="300,278 360,224 360,278" fill="#FEF3DC" fillOpacity="0.7" stroke={INK} strokeWidth="1.5" />
        {/* Impulse arrow at 2fв = fд */}
        <line x1="300" y1="278" x2="300" y2="206" stroke={INK} strokeWidth="1.7" markerEnd={`url(#rec-arr-${spec.id})`} />
        {/* Ideal hatched ФНЧ wall at fв = fср */}
        <rect x="240" y="206" width="8" height="72" fill={`url(#rec-hatch-${spec.id})`} stroke="none" />
        <line x1="240" y1="206" x2="240" y2="278" stroke={RYOKU} strokeWidth="2.2" />
        <circle cx="240" cy="278" r="3.5" fill={INK} />
        <circle cx="300" cy="278" r="3.5" fill={INK} />
        {!layers.hideTextQuiz && (
          <>
            <text x="240" y="198" textAnchor="middle" fontSize="12" fontWeight={600} fill={RYOKU}>ФНЧ</text>
            <text x="234" y="297" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>
              f<tspan dy="2" fontSize="8.5" fontStyle="normal">в</tspan>
              <tspan dy="-2" fontStyle="normal"> = f</tspan>
              <tspan dy="2" fontSize="8.5" fontStyle="normal">ср</tspan>
            </text>
            <text x="310" y="297" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>
              2f<tspan dy="2" fontSize="8.5" fontStyle="normal">в</tspan>
              <tspan dy="-2" fontStyle="normal"> = f</tspan>
              <tspan dy="2" fontSize="8.5" fontStyle="normal">д</tspan>
            </text>
          </>
        )}
        <text x="320" y="316" textAnchor="middle" fontSize="12.5" fontStyle="italic" fill={INK_MUTED}>б</text>
        <NumberBadge x={125} y={220} n={2} active={stIn.isActive || stIn.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Panel в: Реальный спектр ТЧ 0,3–3,4 кГц и защитная полоса ЗП */}
      <InteractiveNodeGroup nodeId="guard" label="в) Реальный спектр с защитной полосой ЗП (1,2 кГц)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={Math.max(stGuard.opacity, stOut.opacity)}>
        <line x1="150" y1="428" x2="150" y2="330" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="150" y1="428" x2="508" y2="428" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="142" y="342" textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>S(f)</text>
        <text x="506" y="446" textAnchor="end" fontSize="12" fontStyle="italic" fill={INK}>f, кГц</text>

        {/* Base speech band 0,3 .. 3,4 kHz */}
        <polygon points="175,428 228,376 228,428" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.6" />
        {/* Guard band ЗП highlight */}
        <rect x="228" y="410" width="54" height="18" fill={AMBER} fillOpacity="0.18" />
        {/* Curved hatched real ФНЧ roll-off */}
        <path d="M 228 428 Q 246 376, 290 364" fill="none" stroke={INK} strokeWidth="1.6" />
        <path d="M 232 428 Q 250 381, 290 370" fill="none" stroke={`url(#rec-hatch-${spec.id})`} strokeWidth="7" />

        {/* Mirrored lower sideband 4,6..8 kHz */}
        <polygon points="282,428 282,376 335,428" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.6" />
        {/* Upper sideband 8..11,4 kHz */}
        <polygon points="335,428 388,376 388,428" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.6" />
        {/* Carrier impulse fд = 8 kHz */}
        <line x1="335" y1="428" x2="335" y2="352" stroke={INK} strokeWidth="1.7" markerEnd={`url(#rec-arr-${spec.id})`} />

        {!layers.hideTextQuiz && (
          <>
            <text x="335" y="346" textAnchor="middle" fontSize="12" fontStyle="italic" fontWeight={600} fill={INK}>
              f<tspan dy="2" fontSize="8.5" fontStyle="normal">д</tspan>
            </text>
            <text x="296" y="382" fontSize="11.5" fontStyle="italic" fill={INK}>
              f<tspan dy="2" fontSize="8.5" fontStyle="normal">н</tspan>
            </text>
            <text x="388" y="370" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>
              f<tspan dy="2" fontSize="8.5" fontStyle="normal">в</tspan>
            </text>
            <text x="256" y="423" textAnchor="middle" fontSize="11.5" fontWeight={700} fill={AMBER}>ЗП</text>
            <text x="175" y="446" textAnchor="middle" fontSize="11" fontFamily="monospace" fill={INK}>0,3</text>
            <text x="228" y="446" textAnchor="middle" fontSize="11" fontFamily="monospace" fill={INK}>3,4</text>
            <text x="335" y="446" textAnchor="middle" fontSize="11" fontFamily="monospace" fill={INK}>8</text>
            <text x="282" y="476" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={TEAL} transform="rotate(-90 282 476)">
              4,6 = 8−3,4
            </text>
            <text x="388" y="476" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={TEAL} transform="rotate(-90 388 476)">
              11,4 = 8+3,4
            </text>
          </>
        )}
        <text x="320" y="492" textAnchor="middle" fontSize="12.5" fontStyle="italic" fill={INK_MUTED}>в</text>
        <NumberBadge x={125} y={376} n={3} active={stGuard.isActive || stGuard.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>
    </svg>
  );
}
