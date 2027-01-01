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
 * Faithful 3-part stacked reconstruction of Figs. 47, 48, and 49:
 * - Рис. 47: Последовательная линейная цепь (TM — TDM — TM)
 * - Рис. 48: «Упрощённое кольцо» с защитой 1 + 1
 * - Рис. 49: Топология «звезда» (3×MUX → SMUX → ADM)
 */
export function Fig47To49Topologies({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 700 540');
  const dur = `${(1.9 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig47)' : undefined;

  const stA = nodeVisualState('a', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stB = nodeVisualState('b', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stC = nodeVisualState('c', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stD = nodeVisualState('d', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const w1 = edgeVisualState('w1', currentStep);
  const w2 = edgeVisualState('w2', currentStep);
  const p1 = edgeVisualState('p1', currentStep);
  const p2 = edgeVisualState('p2', currentStep);

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 47–49. Топологии сети SDH">
      <SchematicDefs id="fig47" />
      <rect x={0} y={0} width={700} height={540} fill={PAPER} />

      {/* ================================================================ */}
      {/* Рис. 47 — Последовательная линейная цепь (TM — TDM — TM)          */}
      {/* ================================================================ */}
      <g opacity={Math.max(stA.opacity, stB.opacity, stC.opacity)}>
        {/* Double fiber line */}
        <line x1={164} y1={52} x2={528} y2={52} stroke={w1.isActive ? RYOKU : INK} strokeWidth={1.5} />
        <line x1={164} y1={58} x2={528} y2={58} stroke={w1.isActive ? RYOKU : INK} strokeWidth={1.5} />
        {/* Direction arrows */}
        <line x1={232} y1={40} x2={266} y2={40} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
        <line x1={426} y1={40} x2={460} y2={40} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
        <line x1={266} y1={70} x2={232} y2={70} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
        <line x1={460} y1={70} x2={426} y2={70} stroke={INK} strokeWidth={1.2} markerEnd={arr} />

        {/* Left TM */}
        <InteractiveNodeGroup nodeId="a" label="Терминальный мультиплексор TM (узел A)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stA.opacity}>
          <polygon points="118,16 118,94 176,55" fill={stA.fill} stroke={stA.stroke} strokeWidth={stA.strokeWidth} />
          <text x={140} y={59} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>TM</text>
          {[32, 55, 78].map((ay) => (
            <line key={`47-la-${ay}`} x1={82} y1={ay} x2={116} y2={ay} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          ))}
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={74} y={50} textAnchor="end" fontSize="10.5" fill={INK_MUTED}>Каналы</text>
              <text x={74} y={64} textAnchor="end" fontSize="10.5" fill={INK_MUTED}>доступа</text>
            </>
          )}
          <NumberBadge x={118} y={18} n={1} active={stA.isSelected || stA.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Center TDM triangle */}
        <InteractiveNodeGroup nodeId="b" label="Промежуточный мультиплексор TDM / ADM (узел B)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stB.opacity}>
          <polygon points="348,46 300,104 396,104" fill={stB.fill} stroke={stB.stroke} strokeWidth={stB.strokeWidth} />
          <text x={348} y={96} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>TDM</text>
          <line x1={328} y1={104} x2={328} y2={126} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          <line x1={368} y1={126} x2={368} y2={104} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={306} y={76} textAnchor="end" fontSize="10" fill={INK_MUTED}>Запад</text>
              <text x={390} y={76} fontSize="10" fill={INK_MUTED}>Восток</text>
              <text x={318} y={120} textAnchor="end" fontSize="9.5" fill={INK_MUTED}>Вывод</text>
              <text x={378} y={120} fontSize="9.5" fill={INK_MUTED}>Ввод</text>
              <text x={348} y={136} textAnchor="middle" fontSize="10" fill={INK_MUTED}>Каналы доступа</text>
            </>
          )}
          <NumberBadge x={348} y={46} n={2} active={stB.isSelected || stB.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Right TM */}
        <InteractiveNodeGroup nodeId="c" label="Терминальный мультиплексор TM (узел C)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stC.opacity}>
          <polygon points="574,16 574,94 516,55" fill={stC.fill} stroke={stC.stroke} strokeWidth={stC.strokeWidth} />
          <text x={552} y={59} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>TM</text>
          {[32, 55, 78].map((ay) => (
            <line key={`47-ra-${ay}`} x1={576} y1={ay} x2={610} y2={ay} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          ))}
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={618} y={50} fontSize="10.5" fill={INK_MUTED}>Каналы</text>
              <text x={618} y={64} fontSize="10.5" fill={INK_MUTED}>доступа</text>
            </>
          )}
          <NumberBadge x={574} y={18} n={3} active={stC.isSelected || stC.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        <text x={350} y={156} textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
          Рис. 47. Топология «последовательная линейная цепь», реализованная на TM и TDM
        </text>
      </g>

      <line x1={26} y1={170} x2={674} y2={170} stroke="#DFDDD4" strokeWidth={1.1} strokeDasharray="5 4" />

      {/* ================================================================ */}
      {/* Рис. 48 — «Упрощённое кольцо» с защитой 1 + 1                     */}
      {/* ================================================================ */}
      <g>
        {/* Upper ring arc (protection / 1+1) */}
        <line x1={146} y1={202} x2={546} y2={202} stroke={p1.isActive ? AMBER : INK} strokeWidth={p1.isActive ? 2.4 : 1.5} />
        <line x1={146} y1={208} x2={546} y2={208} stroke={p1.isActive ? AMBER : INK} strokeWidth={p1.isActive ? 2.4 : 1.5} />
        <line x1={328} y1={194} x2={366} y2={194} stroke={AMBER} strokeWidth={1.2} markerEnd={arr} />
        <line x1={366} y1={217} x2={328} y2={217} stroke={AMBER} strokeWidth={1.2} markerEnd={arr} />

        {/* Lower ring arc through TDM */}
        <line x1={146} y1={264} x2={546} y2={264} stroke={w2.isActive ? RYOKU : INK} strokeWidth={w2.isActive ? 2.4 : 1.5} />
        <line x1={146} y1={270} x2={546} y2={270} stroke={w2.isActive ? RYOKU : INK} strokeWidth={w2.isActive ? 2.4 : 1.5} />

        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={248} y={189} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={AMBER}>Упрощённое кольцо (резерв 1+1)</text>
            <text x={170} y={197} fontSize="9.5" fill={INK_MUTED}>Запад</text>
            <text x={524} y={197} textAnchor="end" fontSize="9.5" fill={INK_MUTED}>Восток</text>
            <text x={170} y={286} fontSize="9.5" fill={INK_MUTED}>Восток</text>
            <text x={524} y={286} textAnchor="end" fontSize="9.5" fill={INK_MUTED}>Запад</text>
          </>
        )}

        {/* Left TM */}
        <InteractiveNodeGroup nodeId="a" label="TM (узел A) с двумя агрегатными портами Запад/Восток" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stA.opacity}>
          <polygon points="104,192 104,282 162,237" fill={stA.fill} stroke={stA.stroke} strokeWidth={stA.strokeWidth} />
          <text x={125} y={241} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>TM</text>
          <text x={74} y={233} textAnchor="end" fontSize="10" fill={INK_MUTED}>Каналы</text>
          <text x={74} y={247} textAnchor="end" fontSize="10" fill={INK_MUTED}>доступа</text>
        </InteractiveNodeGroup>

        {/* Center TDM in lower arc */}
        <InteractiveNodeGroup nodeId="d" label="Промежуточный узел защиты 1+1 (TDM / ADM)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stD.opacity}>
          <polygon points="348,258 302,306 394,306" fill={stD.fill} stroke={stD.stroke} strokeWidth={stD.strokeWidth} />
          <text x={348} y={299} textAnchor="middle" fontSize="12.5" fontWeight={700} fill={INK}>TDM</text>
          <line x1={328} y1={306} x2={328} y2={324} stroke={INK} strokeWidth={1.15} markerEnd={arr} />
          <line x1={368} y1={324} x2={368} y2={306} stroke={INK} strokeWidth={1.15} markerEnd={arr} />
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={300} y={288} textAnchor="end" fontSize="9.5" fill={INK_MUTED}>Запад</text>
              <text x={396} y={288} fontSize="9.5" fill={INK_MUTED}>Восток</text>
              <text x={348} y={334} textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>Вывод / Ввод каналов</text>
            </>
          )}
          <NumberBadge x={348} y={256} n={4} active={stD.isSelected || stD.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Right TM */}
        <InteractiveNodeGroup nodeId="c" label="TM (узел C) кольца с защитой 1+1" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stC.opacity}>
          <polygon points="588,192 588,282 530,237" fill={stC.fill} stroke={stC.stroke} strokeWidth={stC.strokeWidth} />
          <text x={567} y={241} textAnchor="middle" fontSize="13" fontWeight={700} fill={INK}>TM</text>
          <text x={614} y={233} fontSize="10" fill={INK_MUTED}>Каналы</text>
          <text x={614} y={247} fontSize="10" fill={INK_MUTED}>доступа</text>
        </InteractiveNodeGroup>

        <text x={350} y={352} textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
          Рис. 48. Топология «последовательная линейная цепь» типа «упрощённое кольцо» с защитой 1 + 1
        </text>
      </g>

      <line x1={26} y1={366} x2={674} y2={366} stroke="#DFDDD4" strokeWidth={1.1} strokeDasharray="5 4" />

      {/* ================================================================ */}
      {/* Рис. 49 — Топология «звезда» (3×MUX → SMUX → ADM)                 */}
      {/* ================================================================ */}
      <g opacity={Math.max(stB.opacity, stC.opacity, stD.opacity)}>
        {/* 3 MUX triangles on left */}
        {[382, 430, 478].map((my, i) => (
          <g key={`mux-${i}`}>
            <polygon points={`76,${my - 18} 76,${my + 18} 128,${my}`} fill={i === 1 ? '#F0F7F4' : PAPER} stroke={INDIGO} strokeWidth={1.45} />
            <text x={94} y={my + 4} textAnchor="middle" fontSize="10" fontWeight={700} fill={INK}>MUX</text>
          </g>
        ))}

        {/* Orthogonal links into SMUX hub */}
        <path d="M128,382 L222,382 L222,422 L286,422" fill="none" stroke={INK} strokeWidth={1.3} markerEnd={arr} />
        <line x1={128} y1={430} x2={286} y2={430} stroke={INK} strokeWidth={1.3} markerEnd={arr} />
        <path d="M128,478 L222,478 L222,438 L286,438" fill="none" stroke={INK} strokeWidth={1.3} markerEnd={arr} />

        {/* SMUX concentrator */}
        <polygon points="286,400 286,460 356,430" fill={PAPER} stroke={TEAL} strokeWidth={1.8} />
        <text x={312} y={434} textAnchor="middle" fontSize="11" fontWeight={700} fill={TEAL}>SMUX</text>

        {/* Link to ADM */}
        <line x1={356} y1={430} x2={466} y2={430} stroke={RYOKU} strokeWidth={1.6} markerEnd={arr} />
        <polygon points="466,400 466,460 536,430" fill={PAPER} stroke={RYOKU} strokeWidth={1.8} />
        <text x={492} y={434} textAnchor="middle" fontSize="11" fontWeight={700} fill={RYOKU}>ADM</text>
        <line x1={536} y1={430} x2={618} y2={430} stroke={INK} strokeWidth={1.5} markerEnd={arr} />

        <text x={350} y={522} textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
          Рис. 49. Топология «звезда» с мультиплексором SMUX в качестве концентратора
        </text>
      </g>

      {/* Signal motion dots */}
      <SignalDot path="M164,55 L528,55" color={RYOKU} dur={dur} active={w1.isActive} staticMode={layers.staticMode} label="раб." />
      <SignalDot path="M146,205 L546,205" color={AMBER} dur={dur} active={p1.isActive || p2.isActive} staticMode={layers.staticMode} label="1+1" />
      <SignalDot path="M128,430 L610,430" color={TEAL} dur={dur} active={w2.isActive} staticMode={layers.staticMode} />
    </svg>
  );
}
