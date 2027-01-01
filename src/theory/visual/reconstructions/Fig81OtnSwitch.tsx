import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  SignalDot,
  TEAL,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 81: Terminal OTN switch with client & transport interfaces */
export function Fig81OtnSwitch({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stClient = nodeVisualState('client', selectedNodeId, currentStep);
  const stSw = nodeVisualState('sw', selectedNodeId, currentStep);
  const stLine = nodeVisualState('line', selectedNodeId, currentStep);
  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);

  return (
    <svg viewBox="0 0 820 310" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      <text x="195" y="28" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>Клиентские</text>
      <text x="195" y="45" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>интерфейсы</text>
      <text x="412" y="28" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>Терминальный</text>
      <text x="412" y="45" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>OTN-коммутатор</text>
      <text x="635" y="28" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>Транспортные</text>
      <text x="635" y="45" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>интерфейсы</text>

      {/* Left Client interface boxes */}
      <InteractiveNodeGroup nodeId="client" label="Клиентские интерфейсы (GE, 10GE, 40GE → ODU)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stClient.opacity}>
        {[
          { y: 74, inLbl: '10×GE', line1: '10 ODU-0', line2: 'в ODU-2', outLbl: 'ODU-2' },
          { y: 138, inLbl: '10×10GE', line1: '10 ODU-2', line2: 'в ODU-4', outLbl: 'ODU-4' },
          { y: 202, inLbl: '2×40GE', line1: '10 ODU-3*', line2: 'в ODU-4', outLbl: 'ODU-4' },
        ].map((row, idx) => (
          <g key={row.inLbl}>
            <text x="98" y={row.y + 24} textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight={600} fill={INK}>{row.inLbl}</text>
            <line x1="106" y1={row.y + 14} x2="128" y2={row.y + 14} stroke={INK} strokeWidth="1.2" />
            <line x1="106" y1={row.y + 20} x2="128" y2={row.y + 20} stroke={INK} strokeWidth="1.2" />
            <line x1="106" y1={row.y + 26} x2="128" y2={row.y + 26} stroke={INK} strokeWidth="1.2" />
            <rect x="130" y={row.y} width="128" height="42" rx="8" fill={idx === 2 ? '#FEF3DC' : '#BFDBFE'} fillOpacity="0.82" stroke={idx === 2 ? AMBER : '#0284C7'} strokeWidth="1.4" />
            <text x="194" y={row.y + 18} textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>{row.line1}</text>
            <text x="194" y={row.y + 34} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>{row.line2}</text>
            <line x1="258" y1={row.y + 21} x2="328" y2={row.y + 21} stroke={e1.isActive ? RYOKU : INK} strokeWidth={e1.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
            <text x="293" y={row.y + 14} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight={600} fill={INK}>{row.outLbl}</text>
          </g>
        ))}
        <NumberBadge x={136} y={74} n={1} active={stClient.isActive || stClient.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Center Terminal OTN Switch chassis */}
      <InteractiveNodeGroup nodeId="sw" label="Матрица коммутации терминального OTN-коммутатора" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stSw.opacity}>
        <rect x="330" y="64" width="166" height="196" rx="4" fill={stSw.fill} stroke={stSw.stroke} strokeWidth={stSw.strokeWidth} />
        {/* Chassis card slots mimicking original PDF Fig. 81 */}
        <rect x="342" y="76" width="18" height="172" fill="#0F766E" fillOpacity="0.65" stroke={INK} strokeWidth="1" />
        {[82, 102, 122, 142, 162, 182, 202, 222].map((sy, i) => (
          <rect key={i} x="366" y={sy} width="118" height="14" rx="2" fill={stSw.isActive ? '#DCEBE5' : '#F2F0EA'} stroke={INK_MUTED} strokeWidth="0.9" />
        ))}
        <NumberBadge x={412} y={64} n={2} active={stSw.isActive || stSw.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Right Transport interfaces */}
      <InteractiveNodeGroup nodeId="line" label="Транспортные интерфейсы (ODU-4, 2×ODU-4, 10×ODU-2)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLine.opacity}>
        {[
          { y: 74, inLbl: 'ODU-4', outLbl: '100 Гбит/с' },
          { y: 138, inLbl: '2×ODU-4', outLbl: '200 Гбит/с' },
          { y: 202, inLbl: '10×ODU-2', outLbl: '10×10 Гбит/с' },
        ].map((row) => (
          <g key={row.outLbl}>
            <line x1="496" y1={row.y + 21} x2="574" y2={row.y + 21} stroke={e2.isActive ? TEAL : INK} strokeWidth={e2.strokeWidth} markerEnd={`url(#rec-arr-t-${spec.id})`} />
            <text x="536" y={row.y + 14} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight={600} fill={INK}>{row.inLbl}</text>
            <rect x="576" y={row.y} width="112" height="42" rx="8" fill="#BFDBFE" fillOpacity="0.82" stroke="#0284C7" strokeWidth="1.4" />
            <line x1="688" y1={row.y + 21} x2="714" y2={row.y + 21} stroke={INK} strokeWidth="1.4" />
            <text x="720" y={row.y + 25} fontSize="12" fontFamily="monospace" fontWeight={700} fill={INK}>{row.outLbl}</text>
          </g>
        ))}
        <NumberBadge x={688} y={74} n={3} active={stLine.isActive || stLine.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {layers.showDirections && (
        <>
          <SignalDot path="M 258 95 L 328 95" active={e1.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="ODU" />
          <SignalDot path="M 496 159 L 574 159" active={e2.isActive} staticMode={layers.staticMode} dur={dur} color={TEAL} label="200G" />
        </>
      )}

      {layers.showLabels && (
        <>
          <text x="410" y="280" textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
            Рис. 81. Функциональная схема терминального OTN-коммутатора
          </text>
          <text x="410" y="297" textAnchor="middle" fontSize="10" fill={AMBER}>
            * В оригинале PDF напечатано «10 ODU-3 в ODU-4» (для 2×40GE по ITU-T G.709 фактически используется 2×ODU-3 → ODU-4).
          </text>
        </>
      )}
    </svg>
  );
}
