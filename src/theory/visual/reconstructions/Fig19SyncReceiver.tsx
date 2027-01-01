import React from 'react';
import {
  AMBER,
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
 * Faithful reconstruction of Fig. 19 — Frame synchronization receiver block diagram
 * (Опознаватель, Анализатор, Решающее устройство, ВТЧ, ГО_пр).
 */
export function Fig19SyncReceiver({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 640 340');
  const dur = `${(1.9 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig19)' : undefined;
  const arrG = layers.showDirections ? 'url(#rec-arr-g-fig19)' : undefined;
  const arrT = layers.showDirections ? 'url(#rec-arr-t-fig19)' : undefined;
  const arrA = layers.showDirections ? 'url(#rec-arr-a-fig19)' : undefined;

  const stRx = nodeVisualState('rx', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stCmp = nodeVisualState('cmp', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stCheck = nodeVisualState('check', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stShift = nodeVisualState('shift', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stVtch = nodeVisualState('vtch', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stLock = nodeVisualState('lock', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const e4 = edgeVisualState('e4', currentStep);
  const e5 = edgeVisualState('e5', currentStep);

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 19. Схема приемника синхросигнала">
      <SchematicDefs id="fig19" />
      <rect x={0} y={0} width={640} height={340} fill={PAPER} />

      {/* Top main bus: Групповой ИКМ-сигнал -> К декодеру */}
      <InteractiveNodeGroup
        nodeId="rx"
        label="Групповой ИКМ-сигнал (входная шина к декодеру)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stRx.opacity}
      >
        <line x1={32} y1={56} x2={600} y2={56} stroke={stRx.isSelected || stRx.isActive ? RYOKU : INK} strokeWidth={stRx.isSelected || stRx.isActive ? 2.8 : 2} markerEnd={arr} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={44} y={42} fontSize="12.5" fontWeight={600} fill={INK}>Групповой ИКМ-сигнал</text>
            <text x={470} y={42} fontSize="12.5" fontWeight={600} fill={INK} textAnchor="middle">К декодеру</text>
          </>
        )}
        <NumberBadge x={36} y={56} n={1} active={stRx.isSelected || stRx.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Taps from top bus */}
      <line x1={154} y1={56} x2={154} y2={92} stroke={e1.isActive ? RYOKU : INK} strokeWidth={e1.strokeWidth} opacity={e1.opacity} markerEnd={e1.isActive ? arrG : arr} />
      <circle cx={154} cy={56} r={3.5} fill={INK} />
      <line x1={468} y1={56} x2={468} y2={78} stroke={e1.isActive ? TEAL : INK} strokeWidth={e1.strokeWidth} opacity={e1.opacity} markerEnd={e1.isActive ? arrT : arr} />
      <circle cx={468} cy={56} r={3.5} fill={INK} />

      {/* Left vertical chain arrows */}
      <line x1={154} y1={134} x2={154} y2={162} stroke={e4.isActive ? RYOKU : INK} strokeWidth={e4.strokeWidth} opacity={e4.opacity} markerEnd={e4.isActive ? arrG : arr} />
      <line x1={154} y1={204} x2={154} y2={232} stroke={e2.isActive ? AMBER : INK} strokeWidth={e2.strokeWidth} opacity={e2.opacity} markerEnd={e2.isActive ? arrA : arr} />

      {/* ВТЧ -> ГОпр and branch left to Опознаватель */}
      <line x1={468} y1={128} x2={468} y2={162} stroke={e5.isActive ? TEAL : INK} strokeWidth={e5.strokeWidth} opacity={e5.opacity} markerEnd={e5.isActive ? arrT : arr} />
      <path d="M468,144 L310,144 L294,113 L258,113" fill="none" stroke={e1.isActive ? TEAL : INK} strokeWidth={e1.strokeWidth} opacity={e1.opacity} markerEnd={e1.isActive ? arrT : arr} />
      <circle cx={468} cy={144} r={3.2} fill={INK} />
      {layers.showLabels && !layers.hideTextQuiz && (
        <text x={378} y={138} fontSize="10" fill={INK_MUTED} textAnchor="middle">fт (такты)</text>
      )}

      {/* ГОпр -> Анализатор (left horizontal arrow) */}
      <line x1={382} y1={183} x2={258} y2={183} stroke={e4.isActive ? TEAL : INK} strokeWidth={e4.strokeWidth} opacity={e4.opacity} markerEnd={e4.isActive ? arrT : arr} />
      {layers.showLabels && !layers.hideTextQuiz && (
        <text x={320} y={176} fontSize="10" fill={INK_MUTED} textAnchor="middle">окно ЦС</text>
      )}

      {/* Решающее устройство -> ГОпр (stepped elbow arrow) */}
      <path d="M258,262 L308,262 L322,202 L382,202" fill="none" stroke={e3.isActive ? AMBER : INK} strokeWidth={e3.strokeWidth} opacity={e3.opacity} markerEnd={e3.isActive ? arrA : arr} />
      {layers.showLabels && !layers.hideTextQuiz && (
        <g className="pointer-events-none">
          <rect x={320} y={236} width={66} height={15} rx={3} fill={PAPER} fillOpacity={0.96} />
          <text x={353} y={247} fontSize="10" fill={AMBER} fontWeight={600} textAnchor="middle">сдвиг фазы</text>
        </g>
      )}

      {/* Output arrows below ГОпр */}
      {[414, 441, 468, 495, 522].map((ox) => (
        <line key={ox} x1={ox} y1={218} x2={ox} y2={248} stroke={e5.isActive ? RYOKU : INK} strokeWidth={e5.isActive ? 2.2 : 1.7} opacity={e5.opacity} markerEnd={e5.isActive ? arrG : arr} />
      ))}
      {layers.showLabels && !layers.hideTextQuiz && (
        <>
          <text x={468} y={266} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>Разрядные</text>
          <text x={468} y={281} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>и канальные</text>
          <text x={468} y={296} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>импульсы</text>
        </>
      )}

      {/* Опознаватель */}
      <InteractiveNodeGroup nodeId="cmp" label="Опознаватель синхрокомбинации" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stCmp.opacity}>
        <rect x={50} y={92} width={208} height={42} rx={3} fill={stCmp.fill} stroke={stCmp.stroke} strokeWidth={stCmp.strokeWidth} />
        {!layers.hideTextQuiz && <text x={154} y={118} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>Опознаватель</text>}
        <NumberBadge x={58} y={94} n={2} active={stCmp.isSelected || stCmp.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Анализатор */}
      <InteractiveNodeGroup nodeId="check" label="Анализатор (защита от ложного ЦС)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stCheck.opacity}>
        <rect x={50} y={162} width={208} height={42} rx={3} fill={stCheck.fill} stroke={stCheck.stroke} strokeWidth={stCheck.strokeWidth} />
        {!layers.hideTextQuiz && <text x={154} y={188} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>Анализатор</text>}
        <NumberBadge x={58} y={164} n={3} active={stCheck.isSelected || stCheck.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Решающее устройство */}
      <InteractiveNodeGroup nodeId="shift" label="Решающее устройство (сдвиг на 1 бит)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stShift.opacity}>
        <rect x={50} y={232} width={208} height={58} rx={3} fill={stShift.fill} stroke={stShift.stroke} strokeWidth={stShift.strokeWidth} />
        {!layers.hideTextQuiz && (
          <>
            <text x={154} y={256} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>Решающее</text>
            <text x={154} y={275} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>устройство</text>
          </>
        )}
        <NumberBadge x={58} y={234} n={4} active={stShift.isSelected || stShift.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ВТЧ */}
      <InteractiveNodeGroup nodeId="vtch" label="ВТЧ — выделитель тактовой частоты" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stVtch.opacity}>
        <rect x={410} y={78} width={116} height={50} rx={3} fill={stVtch.fill} stroke={stVtch.stroke} strokeWidth={stVtch.strokeWidth} />
        {!layers.hideTextQuiz && <text x={468} y={108} textAnchor="middle" fontSize="14" fontWeight={700} fill={INK}>ВТЧ</text>}
        <NumberBadge x={522} y={82} n={5} active={stVtch.isSelected || stVtch.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ГО_пр */}
      <InteractiveNodeGroup nodeId="lock" label="ГОпр — генераторное оборудование приёмника" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLock.opacity}>
        <rect x={382} y={162} width={172} height={56} rx={3} fill={stLock.fill} stroke={stLock.stroke} strokeWidth={stLock.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={468} y={196} textAnchor="middle" fontSize="15" fontWeight={700} fill={INK}>
            ГО<tspan dy="4" fontSize="10.5">пр</tspan>
          </text>
        )}
        <NumberBadge x={550} y={166} n={6} active={stLock.isSelected || stLock.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Animated signal tokens */}
      <SignalDot path="M40,56 L154,56 L154,92" color={RYOKU} dur={dur} active={e1.isActive} staticMode={layers.staticMode} label="ЦС?" />
      <SignalDot path="M154,134 L154,162" color={RYOKU} dur={dur} active={e4.isActive} staticMode={layers.staticMode} />
      <SignalDot path="M154,204 L154,232" color={AMBER} dur={dur} active={e2.isActive} staticMode={layers.staticMode} />
      <SignalDot path="M258,262 L308,262 L322,202 L382,202" color={AMBER} dur={dur} active={e3.isActive} staticMode={layers.staticMode} label="±1 бит" />
      <SignalDot path="M468,128 L468,162" color={TEAL} dur={dur} active={e5.isActive} staticMode={layers.staticMode} />

      <text x={320} y={325} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 19. Схема приемника синхросигнала (цикловой синхронизации)
      </text>
    </svg>
  );
}
