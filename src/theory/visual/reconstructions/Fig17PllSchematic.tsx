import {
  AMBER,
  INDIGO,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  SignalDot,
  edgeVisualState,
  nodeVisualState,
} from './reconstructionShared';

/** Exact side-by-side reconstruction of PDF Fig. 17 (а: Analog PLL, б: Digital PLL) */
export function Fig17PllSchematic({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stPd = nodeVisualState('pd', selectedNodeId, currentStep);
  const stLpf = nodeVisualState('lpf', selectedNodeId, currentStep);
  const stVco = nodeVisualState('vco', selectedNodeId, currentStep);
  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const fb = edgeVisualState('fb', currentStep);

  return (
    <svg viewBox="0 0 760 320" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Vertical divider between а and б */}
      <line x1="362" y1="20" x2="362" y2="278" stroke="#D5D1C7" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* ===================== PANEL а: Аналоговое УТС ===================== */}
      <text x="175" y="26" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK_MUTED}>
        Аналоговая система ФАПЧ
      </text>

      {/* ВС -> ФД -> fт */}
      <line x1="20" y1="68" x2="78" y2="68" stroke={e1.isActive ? RYOKU : INK} strokeWidth={e1.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="48" y="60" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>ВС</text>

      <InteractiveNodeGroup nodeId="pd" label="ФД — фазовый детектор" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPd.opacity}>
        <rect x="80" y="42" width="60" height="52" fill={stPd.fill} stroke={stPd.stroke} strokeWidth={stPd.strokeWidth} />
        {!layers.hideTextQuiz && <text x="110" y="73" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>ФД</text>}
        <NumberBadge x={82} y={42} n={1} active={stPd.isActive || stPd.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Output bus fт */}
      <line x1="140" y1="68" x2="328" y2="68" stroke={fb.isActive ? INDIGO : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="318" y="56" textAnchor="middle" fontSize="13.5" fontStyle="italic" fontWeight={600} fill={INK}>
        f<tspan dy="2.5" fontSize="9.5" fontStyle="normal">т</tspan>
      </text>
      {/* Feedback tap from output line to ФД */}
      <line x1="286" y1="68" x2="142" y2="68" stroke={fb.isActive ? AMBER : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-a-${spec.id})`} />
      <circle cx="286" cy="68" r="3" fill={INK} />

      {/* ФД -> U_РФ -> И -> Ус -> ЗГ -> fт */}
      <line x1="110" y1="94" x2="110" y2="128" stroke={e2.isActive ? RYOKU : INK} strokeWidth={e2.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="118" y="114" fontSize="12.5" fontStyle="italic" fill={INK}>
        U<tspan dy="2.5" fontSize="9" fontStyle="normal">РФ</tspan>
      </text>

      <InteractiveNodeGroup nodeId="lpf" label="И — интегратор (ФНЧ) и Ус — усилитель" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLpf.opacity}>
        <rect x="80" y="130" width="60" height="54" fill={stLpf.fill} stroke={stLpf.stroke} strokeWidth={stLpf.strokeWidth} />
        {!layers.hideTextQuiz && <text x="110" y="162" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>И</text>}
        <NumberBadge x={82} y={130} n={2} active={stLpf.isActive || stLpf.isSelected} show={layers.showNumbers} />

        {/* И -> Ус */}
        <path d="M 110 184 L 110 218 L 160 218" fill="none" stroke={e2.isActive ? RYOKU : INK} strokeWidth={e2.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
        <rect x="162" y="190" width="62" height="56" fill={stLpf.fill} stroke={stLpf.stroke} strokeWidth={stLpf.strokeWidth} />
        {/* Exact triangle amplifier symbol matching PDF Fig. 17 */}
        <polygon points="180,204 180,232 208,218" fill="none" stroke={INK} strokeWidth="1.5" />
        <text x="193" y="182" textAnchor="middle" fontSize="12.5" fontStyle="italic" fill={INK}>
          У<tspan dy="2.5" fontSize="9" fontStyle="normal">с</tspan>
        </text>
      </InteractiveNodeGroup>

      {/* Ус -> ЗГ -> feedback up to fт */}
      <path d="M 224 218 L 286 218 L 286 186" fill="none" stroke={e3.isActive ? RYOKU : INK} strokeWidth={e3.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <InteractiveNodeGroup nodeId="vco" label="ЗГ — задающий (подстраиваемый) генератор" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stVco.opacity}>
        <rect x="256" y="130" width="60" height="54" fill={stVco.fill} stroke={stVco.stroke} strokeWidth={stVco.strokeWidth} />
        {!layers.hideTextQuiz && <text x="286" y="162" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>ЗГ</text>}
        <NumberBadge x={314} y={130} n={3} active={stVco.isActive || stVco.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>
      <line x1="286" y1="130" x2="286" y2="70" stroke={fb.isActive ? INDIGO : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-i-${spec.id})`} />

      <text x="175" y="274" textAnchor="middle" fontSize="13.5" fontStyle="italic" fill={INK_MUTED}>а</text>

      {/* ===================== PANEL б: Цифровое УТС ===================== */}
      <text x="560" y="26" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK_MUTED}>
        Дискретная (цифровая) ФАПЧ
      </text>

      {/* ВС -> ФД -> fт */}
      <line x1="382" y1="68" x2="438" y2="68" stroke={e1.isActive ? RYOKU : INK} strokeWidth={e1.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="408" y="60" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>ВС</text>

      <InteractiveNodeGroup nodeId="pd" label="ФД — фазовый детектор" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPd.opacity}>
        <rect x="440" y="42" width="60" height="52" fill={stPd.fill} stroke={stPd.stroke} strokeWidth={stPd.strokeWidth} />
        {!layers.hideTextQuiz && <text x="470" y="73" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>ФД</text>}
      </InteractiveNodeGroup>

      <line x1="500" y1="68" x2="670" y2="68" stroke={fb.isActive ? INDIGO : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="660" y="56" textAnchor="middle" fontSize="13.5" fontStyle="italic" fontWeight={600} fill={INK}>
        f<tspan dy="2.5" fontSize="9.5" fontStyle="normal">т</tspan>
      </text>
      <circle cx="596" cy="68" r="3" fill={INK} />

      {/* ФД -> РС -> СУ <- ЗГ -> ДЧ -> fт */}
      <line x1="470" y1="94" x2="470" y2="148" stroke={e2.isActive ? RYOKU : INK} strokeWidth={e2.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />

      <InteractiveNodeGroup nodeId="lpf" label="РС (реверсивный счётчик) и СУ (схема управления)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLpf.opacity}>
        <rect x="440" y="150" width="60" height="54" fill={stLpf.fill} stroke={stLpf.stroke} strokeWidth={stLpf.strokeWidth} />
        {!layers.hideTextQuiz && <text x="470" y="182" textAnchor="middle" fontSize="14.5" fontWeight={600} fill={INK}>РС</text>}
        <path d="M 470 204 L 470 232 L 564 232" fill="none" stroke={e2.isActive ? RYOKU : INK} strokeWidth={e2.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />

        <rect x="566" y="198" width="60" height="54" fill={stLpf.fill} stroke={stLpf.stroke} strokeWidth={stLpf.strokeWidth} />
        {!layers.hideTextQuiz && <text x="596" y="230" textAnchor="middle" fontSize="14.5" fontWeight={600} fill={INK}>СУ</text>}
      </InteractiveNodeGroup>

      {/* ЗГ (кварцевый) feeding СУ */}
      <InteractiveNodeGroup nodeId="vco" label="ЗГ — опорный генератор и ДЧ — делитель частоты" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stVco.opacity}>
        <rect x="668" y="202" width="60" height="54" fill={stVco.fill} stroke={stVco.stroke} strokeWidth={stVco.strokeWidth} />
        {!layers.hideTextQuiz && <text x="698" y="234" textAnchor="middle" fontSize="14.5" fontWeight={600} fill={INK}>ЗГ</text>}
        <path d="M 668 232 L 628 232" fill="none" stroke={e3.isActive ? RYOKU : INK} strokeWidth={e3.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />

        {/* СУ -> ДЧ (diagonal line divider symbol from PDF Fig. 17б!) */}
        <line x1="596" y1="198" x2="596" y2="162" stroke={e3.isActive ? RYOKU : INK} strokeWidth={e3.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
        <rect x="566" y="106" width="60" height="54" fill={stVco.fill} stroke={stVco.stroke} strokeWidth={stVco.strokeWidth} />
        <line x1="566" y1="160" x2="626" y2="106" stroke={INK} strokeWidth="1.5" />
        <text x="646" y="106" fontSize="12.5" fontWeight={600} fill={INK}>ДЧ</text>
      </InteractiveNodeGroup>
      <line x1="596" y1="106" x2="596" y2="70" stroke={fb.isActive ? INDIGO : INK} strokeWidth={fb.strokeWidth} markerEnd={`url(#rec-arr-i-${spec.id})`} />

      <text x="560" y="274" textAnchor="middle" fontSize="13.5" fontStyle="italic" fill={INK_MUTED}>б</text>

      {/* Animated pulse along PLL loop */}
      {layers.showDirections && (
        <>
          <SignalDot path="M 110 94 L 110 130 L 110 218 L 286 218 L 286 68 L 140 68" active={e2.isActive || fb.isActive} staticMode={layers.staticMode} dur={dur} color={AMBER} />
          <SignalDot path="M 470 94 L 470 232 L 596 232 L 596 68 L 500 68" active={e2.isActive || fb.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} />
        </>
      )}

      {layers.showLabels && (
        <text x="380" y="304" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 17. Структурная схема устройства активной фильтрации тактовой частоты (а — аналоговая, б — дискретная)
        </text>
      )}
    </svg>
  );
}
