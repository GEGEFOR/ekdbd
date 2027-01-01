import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RED,
  RYOKU,
  SchematicDefs,
  SignalDot,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact combined reconstruction of PDF Fig. 24 (ЦЛТ with ①②③④⑤) and Fig. 25 (4 aligned AMI waveforms 1–4) */
export function Fig24And25Clt({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(2.0 / speed).toFixed(2)}s`;
  const stTx = nodeVisualState('tx', selectedNodeId, currentStep);
  const stLine = nodeVisualState('line', selectedNodeId, currentStep);
  const stRegen = nodeVisualState('regen', selectedNodeId, currentStep);
  const stRx = nodeVisualState('rx', selectedNodeId, currentStep);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);

  return (
    <svg viewBox="0 0 820 410" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* ===== Top: Рис. 24 — Цифровой линейный тракт с контрольными точками ①..⑤ ===== */}
      {/* Dashed station frames: ОЛТ, РП, РП, ОЛТ */}
      <g opacity={stTx.opacity}>
        <rect x="46" y="34" width="96" height="80" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="94" y="28" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>ОЛТ</text>
      </g>
      <g opacity={stRegen.opacity}>
        <rect x="278" y="34" width="96" height="80" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="326" y="28" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>РП</text>
        <rect x="410" y="34" width="96" height="80" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="458" y="28" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>РП</text>
      </g>
      <g opacity={stRx.opacity}>
        <rect x="610" y="34" width="176" height="80" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="698" y="28" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>ОЛТ</text>
      </g>

      {/* Main signal line */}
      <line x1="18" y1="80" x2="800" y2="80" stroke={INK} strokeWidth="1.4" markerEnd={`url(#rec-arr-${spec.id})`} />
      <circle cx="18" cy="80" r="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
      <circle cx="802" cy="80" r="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />

      {/* Functional blocks matching PDF Fig. 24 */}
      <InteractiveNodeGroup nodeId="tx" label="Преобразователь кода передачи (ОЛТ)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTx.opacity}>
        <rect x="56" y="54" width="76" height="52" fill={stTx.fill} stroke={stTx.stroke} strokeWidth={stTx.strokeWidth} />
        <text x="94" y="75" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Преобр.</text>
        <text x="94" y="88" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>кода</text>
        <text x="94" y="100" textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>передачи</text>
        <NumberBadge x={56} y={54} n={1} active={stTx.isActive || stTx.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup nodeId="line" label="Направляющая среда (кабель/волокно)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLine.opacity}>
        <rect x="172" y="58" width="76" height="44" fill={stLine.fill} stroke={stLine.stroke} strokeWidth={stLine.strokeWidth} />
        <text x="210" y="77" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Направ.</text>
        <text x="210" y="91" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>среда</text>

        <rect x="518" y="58" width="70" height="44" fill={stLine.fill} stroke={stLine.stroke} strokeWidth={stLine.strokeWidth} />
        <text x="553" y="77" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Направ.</text>
        <text x="553" y="91" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>среда</text>
        <NumberBadge x={210} y={56} n={2} active={stLine.isActive || stLine.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup nodeId="regen" label="Регенератор в пункте РП (3R)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stRegen.opacity}>
        <rect x="288" y="58" width="76" height="44" fill={stRegen.fill} stroke={stRegen.stroke} strokeWidth={stRegen.strokeWidth} />
        <text x="326" y="84" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Регенератор</text>
        <line x1="364" y1="80" x2="420" y2="80" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="420" y="58" width="76" height="44" fill={stRegen.fill} stroke={stRegen.stroke} strokeWidth={stRegen.strokeWidth} />
        <text x="458" y="84" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Регенератор</text>
        <NumberBadge x={326} y={56} n={3} active={stRegen.isActive || stRegen.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup nodeId="rx" label="Регенератор и преобразователь кода приёма (ОЛТ)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stRx.opacity}>
        <rect x="618" y="58" width="72" height="44" fill={stRx.fill} stroke={stRx.stroke} strokeWidth={stRx.strokeWidth} />
        <text x="654" y="84" textAnchor="middle" fontSize="10" fontWeight={600} fill={INK}>Регенератор</text>
        <rect x="706" y="54" width="72" height="52" fill={stRx.fill} stroke={stRx.stroke} strokeWidth={stRx.strokeWidth} />
        <text x="742" y="75" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>Преобр.</text>
        <text x="742" y="88" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={INK}>кода</text>
        <text x="742" y="100" textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>приёма</text>
        <NumberBadge x={742} y={54} n={4} active={stRx.isActive || stRx.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Circled test-point markers ① ② ③ ② ③ ④ ⑤ exactly matching PDF Fig. 24 */}
      {[
        { x: 28, n: 1 },
        { x: 156, n: 2 },
        { x: 263, n: 3 },
        { x: 392, n: 2 },
        { x: 506, n: 2 },
        { x: 599, n: 3 },
        { x: 698, n: 4 },
        { x: 794, n: 5 },
      ].map((tp, i) => (
        <g key={`tp-${i}`}>
          <circle cx={tp.x} cy="50" r="9.5" fill="#FFFFFF" stroke={AMBER} strokeWidth="1.3" />
          <text x={tp.x} y="53.5" textAnchor="middle" fontSize="10.5" fontWeight={700} fill={AMBER}>{tp.n}</text>
        </g>
      ))}

      {/* Moving tokens */}
      {layers.showDirections && (
        <>
          <SignalDot path="M 132 80 L 172 80" active={e1.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="ЧПИ" />
          <SignalDot path="M 248 80 L 288 80" active={e2.isActive} staticMode={layers.staticMode} dur={dur} color={RED} label="Шум" />
          <SignalDot path="M 364 80 L 420 80" active={e3.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="3R" />
        </>
      )}

      {/* ===== Bottom: Рис. 25 — 4 временные диаграммы в точках 1, 2, 3, 4 ===== */}
      <g transform="translate(80, 148)">
        <text x="330" y="0" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 25. Временные диаграммы сигнала с ЧПИ (AMI) в контрольных точках ①–④ (T — тактовый период, τ — длительность импульса)
        </text>

        {/* Trace 1: Unipolar input 1 1 0 0 1 1 0 1 */}
        <g transform="translate(0, 26)">
          <text x="-18" y="18" textAnchor="end" fontSize="12.5" fontStyle="italic" fontWeight={700} fill={INK}>1</text>
          <line x1="0" y1="30" x2="640" y2="30" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <line x1="0" y1="30" x2="0" y2="-4" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <text x="-6" y="-4" textAnchor="end" fontSize="10.5" fontStyle="italic" fill={INK}>U(t)</text>
          {[0, 56, 224, 280, 392].map((bx, i) => (
            <rect key={i} x={bx} y="6" width="28" height="24" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.5" />
          ))}
          {[112, 168, 336].map((bx, i) => (
            <line key={i} x1={bx} y1="29" x2={bx + 28} y2="29" stroke={INK} strokeWidth="3" />
          ))}
          {/* τ and T brackets */}
          <line x1="224" y1="0" x2="252" y2="0" stroke={AMBER} strokeWidth="1.2" />
          <text x="238" y="-4" textAnchor="middle" fontSize="10.5" fontStyle="italic" fill={AMBER}>τ</text>
          <line x1="224" y1="42" x2="280" y2="42" stroke={INK} strokeWidth="1.1" markerStart={`url(#rec-arr-${spec.id})`} markerEnd={`url(#rec-arr-${spec.id})`} />
          <text x="252" y="54" textAnchor="middle" fontSize="10.5" fontStyle="italic" fill={INK}>T</text>
        </g>

        {/* Trace 2: Bipolar AMI (ЧПИ) */}
        <g transform="translate(0, 96)">
          <text x="-18" y="12" textAnchor="end" fontSize="12.5" fontStyle="italic" fontWeight={700} fill={INK}>2</text>
          <line x1="0" y1="12" x2="640" y2="12" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <line x1="0" y1="36" x2="0" y2="-18" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <rect x="0" y="-12" width="28" height="24" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.5" />
          <rect x="56" y="12" width="28" height="24" fill="#FEF3DC" stroke={AMBER} strokeWidth="1.5" />
          <rect x="224" y="-12" width="28" height="24" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.5" />
          <rect x="280" y="12" width="28" height="24" fill="#FEF3DC" stroke={AMBER} strokeWidth="1.5" />
          <rect x="392" y="-12" width="28" height="24" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.5" />
        </g>

        {/* Trace 3: Distorted + noisy signal after line */}
        <g transform="translate(0, 158)">
          <text x="-18" y="16" textAnchor="end" fontSize="12.5" fontStyle="italic" fontWeight={700} fill={RED}>3</text>
          <line x1="0" y1="16" x2="640" y2="16" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <line x1="0" y1="38" x2="0" y2="-16" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <path
            d="M 0 16 C 12 -14, 28 -16, 44 10 C 56 36, 76 40, 96 18 C 120 0, 146 6, 174 16 C 202 26, 214 2, 232 -12 C 252 -20, 266 20, 288 34 C 312 40, 332 14, 358 18 C 378 20, 392 -6, 408 -10 C 424 -12, 442 18, 466 16"
            fill="none"
            stroke={RED}
            strokeWidth="1.9"
          />
          <line x1="0" y1="0" x2="470" y2="0" stroke={INK_MUTED} strokeWidth="0.9" strokeDasharray="3 3" />
          <text x="480" y="3" fontSize="9.5" fill={INK_MUTED}>порог +Uп</text>
        </g>

        {/* Trace 4: Clean regenerated signal */}
        <g transform="translate(0, 216)">
          <text x="-18" y="18" textAnchor="end" fontSize="12.5" fontStyle="italic" fontWeight={700} fill={RYOKU}>4</text>
          <line x1="0" y1="28" x2="640" y2="28" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          <line x1="0" y1="28" x2="0" y2="-2" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
          {[0, 56, 224, 280, 392].map((bx, i) => (
            <rect key={i} x={bx} y="4" width="28" height="24" fill="#E4EFEA" stroke={RYOKU} strokeWidth="1.6" />
          ))}
          <text x="466" y="19" fontSize="10.5" fontWeight={600} fill={RYOKU}>форма и тайминг восстановлены (3R)</text>
        </g>
      </g>
    </svg>
  );
}
