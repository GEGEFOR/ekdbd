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

/** Exact full Tx/Rx reconstruction of PDF Fig. 6: «Структурная схема трёхканальной системы передачи с ВРК» */
export function Fig06TdmSchematic({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
}: ReconstructionProps) {
  const dur = `${(1.8 / speed).toFixed(2)}s`;
  const stC1 = nodeVisualState('ch1', selectedNodeId, currentStep);
  const stC2 = nodeVisualState('ch2', selectedNodeId, currentStep);
  const stC3 = nodeVisualState('ch3', selectedNodeId, currentStep);
  const stMux = nodeVisualState('mux', selectedNodeId, currentStep);
  const stDist = nodeVisualState('dist', selectedNodeId, currentStep);
  const stLine = nodeVisualState('line', selectedNodeId, currentStep);
  const stSync = nodeVisualState('sync', selectedNodeId, currentStep);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const e4 = edgeVisualState('e4', currentStep);
  const e5 = edgeVisualState('e5', currentStep);
  const c1 = edgeVisualState('c1', currentStep);

  return (
    <svg viewBox="0 0 860 350" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Section headings matching original PDF */}
      {layers.showLabels && (
        <>
          <text x="235" y="28" textAnchor="middle" fontSize="14" fontWeight={600} fill={INK}>Передача</text>
          <text x="655" y="28" textAnchor="middle" fontSize="14" fontWeight={600} fill={INK}>Приём</text>
        </>
      )}

      {/* --- TX side: 3 channels C1(t), C2(t), C3(t) -> ФНЧ -> diagonal ЭК -> vertical Сумматор --- */}
      {[
        { id: 'ch1', y: 74, ex: 185, label: 'C₁(t)', outLabel: 'C₁*(t)', rxEx: 688, st: stC1, ev: e1, n: 1 },
        { id: 'ch2', y: 128, ex: 228, label: 'C₂(t)', outLabel: 'C₂*(t)', rxEx: 644, st: stC2, ev: e2, n: 2 },
        { id: 'ch3', y: 182, ex: 271, label: 'C₃(t)', outLabel: 'C₃*(t)', rxEx: 600, st: stC3, ev: e3, n: 3 },
      ].map((ch) => (
        <g key={ch.id} opacity={ch.st.opacity}>
          {/* TX input line -> ФНЧ -> ЭК -> Сумматор */}
          <line x1="18" y1={ch.y} x2="72" y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
          <text x="42" y={ch.y - 7} textAnchor="middle" fontSize="13" fontStyle="italic" fill={INK}>{ch.label}</text>

          <InteractiveNodeGroup nodeId={ch.id} label={`Канал ${ch.label} (ФНЧ и ЭК)`} selectedNodeId={selectedNodeId} onSelectNode={onSelectNode}>
            <rect x="74" y={ch.y - 18} width="52" height="36" fill={ch.st.fill} stroke={ch.st.stroke} strokeWidth={ch.st.strokeWidth} />
            {!layers.hideTextQuiz && (
              <text x="100" y={ch.y + 5} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ФНЧ</text>
            )}
            <line x1="126" y1={ch.y} x2={ch.ex - 18} y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
            <circle cx={ch.ex} cy={ch.y} r="18" fill={ch.st.fill} stroke={ch.st.stroke} strokeWidth={ch.st.strokeWidth} />
            {!layers.hideTextQuiz && (
              <text x={ch.ex} y={ch.y + 5} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ЭК</text>
            )}
            <NumberBadge x={80} y={ch.y - 20} n={ch.n} active={ch.st.isActive || ch.st.isSelected} show={layers.showNumbers} />
          </InteractiveNodeGroup>

          <line x1={ch.ex + 18} y1={ch.y} x2="328" y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />

          {/* Clock taps from ГТИ bottom distributor */}
          <line x1={ch.ex} y1="254" x2={ch.ex} y2={ch.y + 19} stroke={c1.isActive ? INDIGO : INK} strokeWidth={c1.isActive ? 1.8 : 1.2} markerEnd={`url(#rec-arr-i-${spec.id})`} />

          {/* RX side: Line fanout -> ЭК -> ФНЧ -> C*(t) */}
          <line x1="518" y1={ch.y} x2={ch.rxEx - 18} y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
          <circle cx={ch.rxEx} cy={ch.y} r="18" fill={ch.st.fill} stroke={ch.st.stroke} strokeWidth={ch.st.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x={ch.rxEx} y={ch.y + 5} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ЭК</text>
          )}
          <line x1={ch.rxEx + 18} y1={ch.y} x2="736" y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} />
          <rect x="738" y={ch.y - 18} width="52" height="36" fill={ch.st.fill} stroke={ch.st.stroke} strokeWidth={ch.st.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x="764" y={ch.y + 5} textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ФНЧ</text>
          )}
          <line x1="790" y1={ch.y} x2="836" y2={ch.y} stroke={ch.ev.isActive ? RYOKU : INK} strokeWidth={ch.ev.strokeWidth} markerEnd={`url(#rec-arr-${spec.id})`} />
          <text x="816" y={ch.y - 7} textAnchor="middle" fontSize="12.5" fontStyle="italic" fill={INK}>{ch.outLabel}</text>

          {/* Rx РКИ taps */}
          <line x1={ch.rxEx} y1="254" x2={ch.rxEx} y2={ch.y + 19} stroke={c1.isActive ? INDIGO : INK} strokeWidth={c1.isActive ? 1.8 : 1.2} markerEnd={`url(#rec-arr-i-${spec.id})`} />
        </g>
      ))}

      {/* Vertical Δt markers between TX clock taps */}
      <g opacity={stDist.opacity}>
        <line x1="186" y1="224" x2="227" y2="224" stroke={INK} strokeWidth="1.1" markerStart={`url(#rec-arr-${spec.id})`} markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="206" y="218" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>Δt</text>
        <line x1="229" y1="224" x2="270" y2="224" stroke={INK} strokeWidth="1.1" markerStart={`url(#rec-arr-${spec.id})`} markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="249" y="218" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK}>Δt</text>
      </g>

      {/* Vertical Сумматор box */}
      <InteractiveNodeGroup nodeId="mux" label="Сумматор" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stMux.opacity}>
        <rect x="330" y="54" width="44" height="156" fill={stMux.fill} stroke={stMux.stroke} strokeWidth={stMux.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x="352" y="132" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK} transform="rotate(-90 352 132)">
            Сумматор
          </text>
        )}
        <NumberBadge x={352} y={46} n={4} active={stMux.isActive || stMux.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Линия связи */}
      <InteractiveNodeGroup nodeId="line" label="Линия связи" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLine.opacity}>
        <line x1="374" y1="128" x2="426" y2="128" stroke={e4.isActive ? RYOKU : INK} strokeWidth={e4.strokeWidth} />
        <line x1="426" y1="128" x2="466" y2="128" stroke={e4.isActive ? RYOKU : INK} strokeWidth={e4.strokeWidth} strokeDasharray="3 4" />
        <line x1="466" y1="128" x2="518" y2="128" stroke={e4.isActive ? RYOKU : INK} strokeWidth={e4.strokeWidth} />
        {/* Fanout vertical bus on RX side */}
        <line x1="518" y1="74" x2="518" y2="274" stroke={e4.isActive ? RYOKU : INK} strokeWidth="1.5" />
        <circle cx="518" cy="128" r="3" fill={INK} />
        {!layers.hideTextQuiz && (
          <text x="446" y="116" textAnchor="middle" fontSize="13" fontWeight={600} fill={stLine.isActive ? RYOKU : INK}>
            Линия
          </text>
        )}
      </InteractiveNodeGroup>

      {/* Bottom TX timing blocks: ГТИ -> ГТИ -> ФИЦС */}
      <InteractiveNodeGroup nodeId="dist" label="ГТИ (генератор тактовых импульсов)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stDist.opacity}>
        <rect x="74" y="256" width="54" height="36" fill={stDist.fill} stroke={INDIGO} strokeWidth={stDist.strokeWidth} />
        <text x="101" y="279" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ГТИ</text>
        <line x1="128" y1="274" x2="162" y2="274" stroke={INDIGO} strokeWidth="1.4" markerEnd={`url(#rec-arr-i-${spec.id})`} />
        <rect x="164" y="256" width="128" height="36" fill={stDist.fill} stroke={INDIGO} strokeWidth={stDist.strokeWidth} />
        <text x="228" y="279" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ГТИ (распр.)</text>
        <NumberBadge x={168} y={254} n={5} active={stDist.isActive || stDist.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ФИЦС & ПЦС */}
      <InteractiveNodeGroup nodeId="sync" label="ФИЦС / ПЦС (цикловая синхронизация)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stSync.opacity}>
        <line x1="292" y1="274" x2="322" y2="274" stroke={AMBER} strokeWidth="1.4" markerEnd={`url(#rec-arr-a-${spec.id})`} />
        <rect x="324" y="256" width="56" height="36" fill={stSync.fill} stroke={AMBER} strokeWidth={stSync.strokeWidth} />
        <text x="352" y="279" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ФИЦС</text>
        <line x1="352" y1="256" x2="352" y2="212" stroke={AMBER} strokeWidth={e5.strokeWidth} markerEnd={`url(#rec-arr-a-${spec.id})`} />

        {/* RX ПЦС -> РКИ */}
        <rect x="518" y="256" width="56" height="36" fill={stSync.fill} stroke={AMBER} strokeWidth={stSync.strokeWidth} />
        <text x="546" y="279" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>ПЦС</text>
        <line x1="574" y1="274" x2="588" y2="274" stroke={AMBER} strokeWidth="1.4" markerEnd={`url(#rec-arr-a-${spec.id})`} />
        <rect x="590" y="256" width="118" height="36" fill={stDist.fill} stroke={INDIGO} strokeWidth={stDist.strokeWidth} />
        <text x="649" y="279" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>РКИ</text>
        <NumberBadge x={522} y={254} n={6} active={stSync.isActive || stSync.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Moving tokens */}
      {layers.showDirections && (
        <>
          <SignalDot path="M 374 128 L 518 128" active={e4.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="КИ" />
          <SignalDot path="M 352 256 L 352 212" active={e5.isActive} staticMode={layers.staticMode} dur={dur} color={AMBER} label="ЦС" />
          <SignalDot path="M 185 256 L 185 92" active={c1.isActive && e1.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} />
          <SignalDot path="M 228 256 L 228 146" active={c1.isActive && e2.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} />
        </>
      )}

      {layers.showLabels && (
        <text x="430" y="330" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 6. Структурная схема трёхканальной системы передачи с ВРК (ГТИ — генератор тактовых импульсов, РКИ — распределитель канальных импульсов)
        </text>
      )}
    </svg>
  );
}
