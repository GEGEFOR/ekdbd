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

/** Exact reconstruction of PDF Fig. 2: 4-track synchronized PCM timing diagram (Аналог, АИМ, Групповой квант, ИКМ) */
export function Fig02PcmTiming({
  spec,
  stepIndex,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const stSrc = nodeVisualState('src', selectedNodeId, currentStep);
  const stDisc = nodeVisualState('disc', selectedNodeId, currentStep);
  const stQuant = nodeVisualState('quant', selectedNodeId, currentStep);
  const stCoder = nodeVisualState('coder', selectedNodeId, currentStep);

  // Axis vertical positions matching fig-02.jpg
  const yAnalog = 72;
  const yAim = 148;
  const yGrp = 228;
  const yPcm = 312;

  const animDur = `${(4.0 / speed).toFixed(2)}s`;

  // Quantization level horizontal lines
  const qLevelsPos = [0, 12, 24, 36, 48];
  const qLevelsNeg = [12, 24];

  return (
    <svg viewBox="0 0 760 375" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Dashed vertical alignment lines (Tд and КИ markers) */}
      <line x1="176" y1="36" x2="176" y2="338" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="252" y1="205" x2="252" y2="338" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="330" y1="205" x2="330" y2="322" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="406" y1="205" x2="406" y2="322" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="490" y1="88" x2="490" y2="322" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="566" y1="275" x2="566" y2="322" stroke={INK_MUTED} strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Track 1: Аналог */}
      <InteractiveNodeGroup nodeId="src" label="Аналоговый сигнал" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stSrc.opacity}>
        <line x1="138" y1={yAnalog} x2="725" y2={yAnalog} stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="146" y1={yAnalog + 24} x2="146" y2="18" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <circle cx="146" cy={yAnalog} r="3.5" fill={INK} />
        <path
          d="M 146 56 C 215 24, 290 22, 345 48 C 390 66, 425 58, 460 72 C 505 94, 575 100, 690 74"
          fill="none"
          stroke={stSrc.isActive || stSrc.isSelected ? RYOKU : INK}
          strokeWidth={stSrc.isActive || stSrc.isSelected ? 2.6 : 1.9}
        />
        {!layers.hideTextQuiz && (
          <text x="128" y="48" textAnchor="end" fontSize="14" fontWeight={600} fill={INK}>Аналог</text>
        )}
        <text x="724" y={yAnalog - 8} textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>t</text>
        <NumberBadge x={36} y={44} n={1} active={stSrc.isActive || stSrc.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Tд bracket between first and second sample */}
      <g opacity={stDisc.opacity}>
        <line x1="178" y1="88" x2="488" y2="88" stroke={stDisc.isActive ? RYOKU : INK} strokeWidth="1.5" markerStart={`url(#rec-arr-${spec.id})`} markerEnd={`url(#rec-arr-${spec.id})`} />
        <rect x="315" y="76" width="36" height="19" fill="#FFFFFF" />
        <text x="333" y="89" textAnchor="middle" fontSize="14" fontStyle="italic" fontWeight={600} fill={stDisc.isActive ? RYOKU : INK}>
          T<tspan dy="3" fontSize="10" fontStyle="normal">д</tspan>
        </text>
      </g>

      {/* Track 2: АИМ + Уровни квантования */}
      <InteractiveNodeGroup nodeId="disc" label="АИМ и уровни квантования" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stDisc.opacity}>
        {qLevelsPos.map((dy, i) => (
          <line key={`qp-${i}`} x1="146" y1={yAim - dy} x2="560" y2={yAim - dy} stroke={i === 0 ? INK : '#6E7973'} strokeWidth={i === 0 ? 1.5 : 0.9} />
        ))}
        {qLevelsNeg.map((dy, i) => (
          <line key={`qn-${i}`} x1="146" y1={yAim + dy} x2="560" y2={yAim + dy} stroke="#6E7973" strokeWidth="0.9" />
        ))}
        <line x1="138" y1={yAim} x2="725" y2={yAim} stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="146" y1={yAim + 30} x2="146" y2="96" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <circle cx="146" cy={yAim} r="3.5" fill={INK} />

        {/* Sample pulses (exact blue rectangles matching fig-02.jpg) */}
        <rect x="176" y={yAim - 48} width="16" height="48" fill={TEAL} fillOpacity="0.65" stroke={INK} strokeWidth="1.3" />
        <rect x="490" y={yAim} width="16" height="12" fill={TEAL} fillOpacity="0.65" stroke={INK} strokeWidth="1.3" />

        {!layers.hideTextQuiz && (
          <>
            <text x="128" y={yAim - 16} textAnchor="end" fontSize="14" fontWeight={600} fill={INK}>АИМ</text>
            <text x="572" y={yAim - 24} fontSize="12.5" fill={INK}>Уровни</text>
            <text x="572" y={yAim - 8} fontSize="12.5" fill={INK}>квантования</text>
          </>
        )}
        <text x="724" y={yAim - 8} textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>t</text>
        <NumberBadge x={36} y={yAim - 20} n={2} active={stDisc.isActive || stDisc.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Track 3: Групповой квант (channels 4, 3, -2, -1) */}
      <InteractiveNodeGroup nodeId="quant" label="Групповой квантованный сигнал" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stQuant.opacity}>
        <line x1="138" y1={yGrp} x2="725" y2={yGrp} stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="146" y1={yGrp + 34} x2="146" y2="178" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <circle cx="146" cy={yGrp} r="3.5" fill={INK} />

        {/* +4, +3, -2, -1 exact colored bars from Fig. 2 */}
        <rect x="176" y={yGrp - 44} width="16" height="44" fill={TEAL} fillOpacity="0.68" stroke={INK} strokeWidth="1.3" />
        <text x="167" y={yGrp - 34} textAnchor="end" fontSize="13" fontWeight={600} fill={INK}>4</text>

        <rect x="252" y={yGrp - 32} width="14" height="32" fill="#EAB308" fillOpacity="0.78" stroke={INK} strokeWidth="1.3" />
        <text x="244" y={yGrp - 24} textAnchor="end" fontSize="13" fontWeight={600} fill={INK}>3</text>

        <rect x="330" y={yGrp} width="14" height="22" fill="#BFDBFE" stroke={INK} strokeWidth="1.3" />
        <text x="322" y={yGrp + 29} textAnchor="end" fontSize="12.5" fontWeight={600} fill={INK}>−2</text>

        <rect x="490" y={yGrp} width="14" height="12" fill={TEAL} fillOpacity="0.65" stroke={INK} strokeWidth="1.3" />
        <text x="486" y={yGrp + 26} textAnchor="end" fontSize="12.5" fontWeight={600} fill={INK}>−1</text>

        {!layers.hideTextQuiz && (
          <>
            <text x="128" y={yGrp - 22} textAnchor="end" fontSize="13.5" fontWeight={600} fill={INK}>Групповой</text>
            <text x="128" y={yGrp - 6} textAnchor="end" fontSize="13.5" fontWeight={600} fill={INK}>квант</text>
          </>
        )}
        <text x="724" y={yGrp - 8} textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>t</text>
        <NumberBadge x={36} y={yGrp - 16} n={3} active={stQuant.isActive || stQuant.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Track 4: ИКМ (binary pulse sequence & КИ slot bracket) */}
      <InteractiveNodeGroup nodeId="coder" label="Двоичный ИКМ-сигнал" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stCoder.opacity}>
        <line x1="138" y1={yPcm} x2="725" y2={yPcm} stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1="146" y1={yPcm + 22} x2="146" y2="262" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <circle cx="146" cy={yPcm} r="3.5" fill={INK} />

        {/* Binary pulse bars grouped by КИ */}
        {[
          176, 192, // 1 1 0 0 ...
          252, 286, 304, // channel 2 pulses
          330, 368, // channel 3 pulses
          490, 548, // next Tд sample
        ].map((px, i) => (
          <rect key={`bit1-${i}`} x={px} y={yPcm - 32} width="5" height="32" fill={stCoder.isActive ? RYOKU : INK} />
        ))}
        {/* Zero-bit ticks */}
        {[208, 224, 238, 268, 344, 356, 384, 504, 518, 532].map((px, i) => (
          <rect key={`bit0-${i}`} x={px} y={yPcm - 4} width="9" height="4" fill={AMBER} opacity="0.65" />
        ))}

        {/* КИ slot bracket */}
        <line x1="178" y1="334" x2="250" y2="334" stroke={INK} strokeWidth="1.4" markerStart={`url(#rec-arr-${spec.id})`} markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="214" y="352" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>КИ</text>

        {!layers.hideTextQuiz && (
          <text x="128" y={yPcm - 10} textAnchor="end" fontSize="14" fontWeight={600} fill={INK}>ИКМ</text>
        )}
        <text x="724" y={yPcm - 8} textAnchor="end" fontSize="13" fontStyle="italic" fill={INK}>t</text>
        <NumberBadge x={36} y={yPcm - 12} n={4} active={stCoder.isActive || stCoder.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Moving time cursor when animating */}
      {!layers.staticMode && currentStep && (
        <line
          x1="176"
          y1="26"
          x2="176"
          y2="322"
          stroke={RYOKU}
          strokeWidth="2"
          strokeOpacity="0.65"
        >
          <animate
            attributeName="x1"
            values={stepIndex === 0 ? '176;330;176' : stepIndex === 1 ? '176;490' : stepIndex === 2 ? '176;252;330;490' : '176;252;330;406;490;566'}
            dur={animDur}
            repeatCount="indefinite"
          />
          <animate
            attributeName="x2"
            values={stepIndex === 0 ? '176;330;176' : stepIndex === 1 ? '176;490' : stepIndex === 2 ? '176;252;330;490' : '176;252;330;406;490;566'}
            dur={animDur}
            repeatCount="indefinite"
          />
        </line>
      )}

      {layers.showLabels && (
        <text x="415" y="366" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 2. Принцип формирования сигнала ИКМ: АИМ — амплитудно-импульсная модуляция; КИ — канальный интервал
        </text>
      )}
    </svg>
  );
}
