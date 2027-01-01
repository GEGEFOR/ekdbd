import {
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

/** Exact reconstruction of PDF Fig. 26: «Обобщённая структурная схема ВОСП» */
export function Fig26FotsSchematic({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stElTx = nodeVisualState('el-tx', selectedNodeId, currentStep);
  const stLaser = nodeVisualState('laser', selectedNodeId, currentStep);
  const stFiber = nodeVisualState('fiber', selectedNodeId, currentStep);
  const stRx = nodeVisualState('rx', selectedNodeId, currentStep);
  const e1 = edgeVisualState('e1', currentStep);
  const o1 = edgeVisualState('o1', currentStep);
  const o2 = edgeVisualState('o2', currentStep);

  return (
    <svg viewBox="0 0 820 265" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Station labels A and Б */}
      <text x="155" y="42" textAnchor="middle" fontSize="14" fontWeight={700} fill={INK}>А</text>
      <text x="680" y="42" textAnchor="middle" fontSize="14" fontWeight={700} fill={INK}>Б</text>

      {/* Dashed intermediate station boundary lines matching Fig. 26 */}
      <line x1="296" y1="88" x2="296" y2="188" stroke={INK_MUTED} strokeWidth="1.4" strokeDasharray="6 4" />
      <line x1="364" y1="88" x2="364" y2="188" stroke={INK_MUTED} strokeWidth="1.4" strokeDasharray="6 4" />
      <line x1="454" y1="88" x2="454" y2="188" stroke={INK_MUTED} strokeWidth="1.4" strokeDasharray="6 4" />
      <line x1="522" y1="88" x2="522" y2="188" stroke={INK_MUTED} strokeWidth="1.4" strokeDasharray="6 4" />
      {layers.showLabels && (
        <text x="410" y="206" textAnchor="middle" fontSize="12.5" fontWeight={500} fill={INK_MUTED}>
          Промежуточная станция
        </text>
      )}

      {/* Main horizontal links */}
      <line x1="56" y1="92" x2="762" y2="92" stroke={INK} strokeWidth="1.5" />

      {/* Client lines 1, 2, ..., N left & right */}
      {[72, 92, 118].map((ly, i) => (
        <line key={`in-${i}`} x1="28" y1={ly} x2="58" y2={ly} stroke={INK} strokeWidth="1.3" />
      ))}
      <text x="18" y="76" textAnchor="middle" fontSize="11.5" fill={INK}>1</text>
      <text x="18" y="96" textAnchor="middle" fontSize="11.5" fill={INK}>2</text>
      <text x="18" y="109" textAnchor="middle" fontSize="10" fill={INK}>⋮</text>
      <text x="18" y="122" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>N</text>

      {[72, 92, 118].map((ly, i) => (
        <line key={`out-${i}`} x1="760" y1={ly} x2="790" y2={ly} stroke={INK} strokeWidth="1.3" />
      ))}
      <text x="800" y="76" textAnchor="middle" fontSize="11.5" fill={INK}>1</text>
      <text x="800" y="96" textAnchor="middle" fontSize="11.5" fill={INK}>2</text>
      <text x="800" y="109" textAnchor="middle" fontSize="10" fill={INK}>⋮</text>
      <text x="800" y="122" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>N</text>

      {/* Station A: КОО -> ОС -> Опер */}
      <InteractiveNodeGroup nodeId="el-tx" label="КОО и ОС (передача)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stElTx.opacity}>
        <rect x="58" y="54" width="54" height="76" fill={stElTx.fill} stroke={stElTx.stroke} strokeWidth={stElTx.strokeWidth} />
        {!layers.hideTextQuiz && <text x="85" y="97" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>КОО</text>}
        <rect x="128" y="54" width="54" height="76" fill={stElTx.fill} stroke={stElTx.stroke} strokeWidth={stElTx.strokeWidth} />
        {!layers.hideTextQuiz && <text x="155" y="97" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>ОС</text>}
        <NumberBadge x={85} y={54} n={1} active={stElTx.isActive || stElTx.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup nodeId="laser" label="Опер — оптический передатчик (Э→О)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLaser.opacity}>
        <rect x="200" y="54" width="76" height="76" fill={stLaser.fill} stroke={TEAL} strokeWidth={stLaser.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x="238" y="97" textAnchor="middle" fontSize="14" fontWeight={600} fill={INK}>
            О<tspan dy="3" fontSize="10">пер</tspan>
          </text>
        )}
        <NumberBadge x={238} y={54} n={2} active={stLaser.isActive || stLaser.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Optical fiber cylinders ОВ */}
      <InteractiveNodeGroup nodeId="fiber" label="ОВ — оптическое волокно и ОР — оптический регенератор" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stFiber.opacity}>
        {/* Left fiber cylinder */}
        <g>
          <path d="M 308 76 L 350 76 A 6 16 0 0 1 350 108 L 308 108 Z" fill="#F0FDFA" stroke={TEAL} strokeWidth="1.5" />
          <ellipse cx="308" cy="92" rx="6" ry="16" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.5" />
          <text x="329" y="64" textAnchor="middle" fontSize="13" fontWeight={600} fill={TEAL}>ОВ</text>
        </g>

        {/* Intermediate ОР block */}
        <rect x="380" y="54" width="58" height="76" fill={stFiber.fill} stroke={TEAL} strokeWidth={stFiber.strokeWidth} />
        {!layers.hideTextQuiz && <text x="409" y="97" textAnchor="middle" fontSize="14" fontWeight={600} fill={INK}>ОР</text>}

        {/* Right fiber cylinder */}
        <g>
          <path d="M 468 76 L 510 76 A 6 16 0 0 1 510 108 L 468 108 Z" fill="#F0FDFA" stroke={TEAL} strokeWidth="1.5" />
          <ellipse cx="468" cy="92" rx="6" ry="16" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.5" />
          <text x="489" y="64" textAnchor="middle" fontSize="13" fontWeight={600} fill={TEAL}>ОВ</text>
        </g>
        <NumberBadge x={409} y={54} n={3} active={stFiber.isActive || stFiber.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Station Б: Опр -> ОС -> КОО */}
      <InteractiveNodeGroup nodeId="rx" label="Опр, ОС и КОО (приём)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stRx.opacity}>
        <rect x="542" y="54" width="76" height="76" fill={stRx.fill} stroke={TEAL} strokeWidth={stRx.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x="580" y="97" textAnchor="middle" fontSize="14" fontWeight={600} fill={INK}>
            О<tspan dy="3" fontSize="10">пр</tspan>
          </text>
        )}
        <rect x="636" y="54" width="54" height="76" fill={stRx.fill} stroke={stRx.stroke} strokeWidth={stRx.strokeWidth} />
        {!layers.hideTextQuiz && <text x="663" y="97" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>ОС</text>}
        <rect x="706" y="54" width="54" height="76" fill={stRx.fill} stroke={stRx.stroke} strokeWidth={stRx.strokeWidth} />
        {!layers.hideTextQuiz && <text x="733" y="97" textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>КОО</text>}
        <NumberBadge x={580} y={54} n={4} active={stRx.isActive || stRx.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {layers.showDirections && (
        <>
          <SignalDot path="M 112 92 L 200 92" active={e1.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="Э" />
          <SignalDot path="M 276 92 L 380 92" active={o1.isActive} staticMode={layers.staticMode} dur={dur} color={TEAL} label="λ" />
          <SignalDot path="M 438 92 L 542 92" active={o2.isActive} staticMode={layers.staticMode} dur={dur} color={TEAL} label="λ" />
        </>
      )}

      {layers.showLabels && (
        <text x="410" y="242" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 26. Обобщённая структурная схема ВОСП (КОО — каналообразующее оборудование, ОС — оборудование сопряжения, ОР — оптический регенератор)
        </text>
      )}
    </svg>
  );
}
