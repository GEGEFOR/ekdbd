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
 * Faithful dual-part reconstruction of Fig. 21:
 * (а) Побитовое (посимвольное) мультиплексирование
 * (б) Групповое (пословное) мультиплексирование
 * Both showing 4 input flows, sync signal placement, combined digital stream, and frame cycle.
 */
export function Fig21MultiplexingTiming({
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
  const dur = `${(2.0 / speed).toFixed(2)}s`;
  const arr = layers.showDirections ? 'url(#rec-arr-fig21)' : undefined;

  const stWr = nodeVisualState('wr', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stBuf = nodeVisualState('buf', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stDet = nodeVisualState('det', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stMux = nodeVisualState('mux', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOut = nodeVisualState('out', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);

  const flowColors = [RYOKU, INDIGO, TEAL, AMBER];

  // Helper to render one pulse (high or low)
  const Pulse = ({ x, y, w, high, color }: { x: number; y: number; w: number; high: boolean; color: string }) => {
    const h = high ? 24 : 5;
    return <rect x={x} y={y - h} width={w} height={h} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.2} />;
  };

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 21. Побитовое и групповое мультиплексирование">
      <SchematicDefs id="fig21" />
      <rect x={0} y={0} width={700} height={540} fill={PAPER} />

      {/* ================================================================= */}
      {/* VARIANT (а) — Посимвольное (побитовое) мультиплексирование         */}
      {/* ================================================================= */}
      <g opacity={Math.max(stWr.opacity, stMux.opacity, stDet.opacity)}>
        <text x={350} y={24} textAnchor="middle" fontSize="12.5" fontWeight={700} fill={INK}>
          а) Побитовое (посимвольное) мультиплексирование
        </text>
        {layers.showLabels && !layers.hideTextQuiz && (
          <text x={156} y={46} textAnchor="end" fontSize="11" fontWeight={600} fill={INK_MUTED}>Символы:</text>
        )}

        {/* 4 input rows */}
        {[0, 1, 2, 3].map((row) => {
          const y = 66 + row * 34;
          const color = flowColors[row];
          const off = row * 12;
          const bits = [
            row === 0 ? true : row === 1 ? true : row === 2 ? true : true,
            row === 0 ? true : row === 1 ? false : row === 2 ? true : false,
            row === 0 ? false : row === 1 ? true : row === 2 ? true : false,
          ];
          return (
            <g key={`a-row-${row}`}>
              {layers.showLabels && !layers.hideTextQuiz && (
                <text x={156} y={y - 4} textAnchor="end" fontSize="11" fill={INK}>
                  {row + 1}-го потока
                </text>
              )}
              <line x1={164} y1={y} x2={658} y2={y} stroke={INK} strokeWidth={1.15} markerEnd={arr} />
              <Pulse x={198 + off} y={y} w={22} high={bits[0]} color={color} />
              <Pulse x={262 + off} y={y} w={22} high={bits[1]} color={color} />
              <Pulse x={326 + off} y={y} w={22} high={bits[2]} color={color} />
              <line x1={392 + off} y1={y - 10} x2={468 + off} y2={y - 10} stroke={INK_MUTED} strokeWidth={1.1} strokeDasharray="3 3" />
              <Pulse x={486 + off} y={y} w={22} high={true} color={color} />
            </g>
          );
        })}

        {/* Vertical dashed alignment guides */}
        {[198, 210, 222, 234, 486, 498].map((vx) => (
          <line key={`vg-${vx}`} x1={vx} y1={42} x2={vx} y2={228} stroke="#8D9690" strokeWidth={0.9} strokeDasharray="4 3" />
        ))}

        {/* Sync row */}
        <InteractiveNodeGroup nodeId="det" label="Синхросигнал цикла передачи (вариант а)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stDet.opacity}>
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={156} y={200} textAnchor="end" fontSize="11" fontWeight={600} fill={INK}>Синхросигнал</text>
              <text x={600} y={194} textAnchor="middle" fontSize="10" fontWeight={600} fill={INK_MUTED}>Синхросигнал</text>
            </>
          )}
          <line x1={164} y1={204} x2={658} y2={204} stroke={INK} strokeWidth={1.15} markerEnd={arr} />
          <NumberBadge x={172} y={194} n={3} active={stDet.isSelected || stDet.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Combined digital stream (а) */}
        <InteractiveNodeGroup nodeId="wr" label="Объединённый цифровой поток (побитовое чередование)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stWr.opacity}>
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={156} y={224} textAnchor="end" fontSize="10.5" fill={INK}>Объединённый</text>
              <text x={156} y={237} textAnchor="end" fontSize="10.5" fill={INK}>цифровой поток</text>
            </>
          )}
          <line x1={164} y1={236} x2={658} y2={236} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          {/* Sync burst */}
          {[168, 178, 188].map((sx, i) => (
            <Pulse key={`as1-${i}`} x={sx} y={236} w={7} high={i !== 1} color={INK} />
          ))}
          {/* Interleaved bits from 4 flows */}
          {[198, 210, 222, 234, 246, 258, 270, 282, 294, 306, 318, 330, 342, 354, 486, 498, 510, 522, 534].map((bx, i) => (
            <Pulse key={`ab-${i}`} x={bx} y={236} w={7} high={i % 3 !== 2} color={flowColors[i % 4]} />
          ))}
          <line x1={374} y1={226} x2={474} y2={226} stroke={INK_MUTED} strokeWidth={1.1} strokeDasharray="3 3" />
          {/* Next sync burst */}
          {[546, 556, 566].map((sx, i) => (
            <Pulse key={`as2-${i}`} x={sx} y={236} w={7} high={i !== 1} color={INK} />
          ))}
          {/* Curly braces under sync */}
          <path d="M168,210 Q181,200 195,210" fill="none" stroke={INK_MUTED} strokeWidth={1.1} />
          <path d="M546,210 Q560,200 574,210" fill="none" stroke={INK_MUTED} strokeWidth={1.1} />
          {/* Frame cycle arrow */}
          <line x1={168} y1={252} x2={546} y2={252} stroke={RYOKU} strokeWidth={1.4} markerEnd={arr} />
          <line x1={168} y1={238} x2={168} y2={256} stroke={RYOKU} strokeWidth={1} />
          <line x1={546} y1={238} x2={546} y2={256} stroke={RYOKU} strokeWidth={1} />
          {layers.showLabels && !layers.hideTextQuiz && (
            <text x={357} y={266} textAnchor="middle" fontSize="11" fontWeight={700} fill={RYOKU}>Цикл передачи</text>
          )}
          <NumberBadge x={182} y={248} n={1} active={stWr.isSelected || stWr.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>
      </g>

      <line x1={28} y1={282} x2={672} y2={282} stroke="#DFDDD4" strokeWidth={1.2} strokeDasharray="6 4" />

      {/* ================================================================= */}
      {/* VARIANT (б) — Групповое (пословное) мультиплексирование            */}
      {/* ================================================================= */}
      <g>
        <text x={350} y={306} textAnchor="middle" fontSize="12.5" fontWeight={700} fill={INK}>
          б) Групповое (пословное) мультиплексирование
        </text>
        {layers.showLabels && !layers.hideTextQuiz && (
          <>
            <text x={156} y={326} textAnchor="end" fontSize="10.5" fontWeight={600} fill={INK_MUTED}>Группа</text>
            <text x={156} y={339} textAnchor="end" fontSize="10.5" fontWeight={600} fill={INK_MUTED}>символов:</text>
          </>
        )}

        {[0, 1, 2, 3].map((row) => {
          const y = 354 + row * 32;
          const color = flowColors[row];
          const off = row * 12;
          return (
            <g key={`b-row-${row}`}>
              {layers.showLabels && !layers.hideTextQuiz && (
                <text x={156} y={y - 4} textAnchor="end" fontSize="11" fill={INK}>
                  {row + 1}-го потока
                </text>
              )}
              <line x1={164} y1={y} x2={658} y2={y} stroke={INK} strokeWidth={1.15} markerEnd={arr} />
              <Pulse x={198 + off} y={y} w={20} high={true} color={color} />
              <Pulse x={236 + off} y={y} w={20} high={row !== 1} color={color} />
              <Pulse x={274 + off} y={y} w={20} high={row !== 0 && row !== 3} color={color} />
              {row === 3 && (
                <>
                  <line x1={370} y1={y - 9} x2={446} y2={y - 9} stroke={INK_MUTED} strokeWidth={1} strokeDasharray="3 3" />
                  <Pulse x={456} y={y} w={20} high={false} color={color} />
                  <Pulse x={494} y={y} w={20} high={true} color={color} />
                  <Pulse x={532} y={y} w={20} high={true} color={color} />
                </>
              )}
            </g>
          );
        })}

        {/* Curly brace mapping group 1 -> combined stream */}
        <path d="M198,358 L246,366 L294,358" fill="none" stroke={RYOKU} strokeWidth={1.2} />
        <line x1={246} y1={366} x2={266} y2={468} stroke={RYOKU} strokeWidth={1.1} strokeDasharray="4 3" />

        {/* Curly brace mapping group 4 -> combined stream */}
        <path d="M234,454 L276,462 L322,454" fill="none" stroke={AMBER} strokeWidth={1.2} />
        <path d="M276,462 L276,468 L384,468" fill="none" stroke={AMBER} strokeWidth={1.1} strokeDasharray="4 3" />

        {/* Combined digital stream (б) */}
        <InteractiveNodeGroup nodeId="mux" label="Формирователь цикла — групповой объединённый поток" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stMux.opacity}>
          {layers.showLabels && !layers.hideTextQuiz && (
            <>
              <text x={156} y={474} textAnchor="end" fontSize="10.5" fill={INK}>Объединённый</text>
              <text x={156} y={487} textAnchor="end" fontSize="10.5" fill={INK}>цифровой поток</text>
              <rect x={182} y={451} width={76} height={14} rx={3} fill={PAPER} fillOpacity={0.96} />
              <text x={220} y={461} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={INK_MUTED}>Синхросигнал</text>
              <rect x={516} y={451} width={76} height={14} rx={3} fill={PAPER} fillOpacity={0.96} />
              <text x={554} y={461} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={INK_MUTED}>Синхросигнал</text>
            </>
          )}
          <line x1={164} y1={486} x2={658} y2={486} stroke={INK} strokeWidth={1.2} markerEnd={arr} />
          {/* Sync */}
          {[206, 215, 224].map((sx, i) => (
            <Pulse key={`bs1-${i}`} x={sx} y={486} w={6} high={true} color={INK} />
          ))}
          {/* Group 1 */}
          {[250, 260, 270].map((bx, i) => (
            <Pulse key={`bg1-${i}`} x={bx} y={486} w={7} high={i !== 2} color={flowColors[0]} />
          ))}
          {/* Group 2 */}
          {[286, 296, 306].map((bx, i) => (
            <Pulse key={`bg2-${i}`} x={bx} y={486} w={7} high={i !== 1} color={flowColors[1]} />
          ))}
          {/* Group 3 */}
          {[322, 332, 342].map((bx, i) => (
            <Pulse key={`bg3-${i}`} x={bx} y={486} w={7} high={true} color={flowColors[2]} />
          ))}
          {/* Group 4 */}
          {[362, 372, 382].map((bx, i) => (
            <Pulse key={`bg4-${i}`} x={bx} y={486} w={7} high={i === 0} color={flowColors[3]} />
          ))}
          <line x1={404} y1={476} x2={490} y2={476} stroke={INK_MUTED} strokeWidth={1.1} strokeDasharray="3 3" />
          {/* Next sync + group */}
          {[500, 509, 518].map((sx, i) => (
            <Pulse key={`bs2-${i}`} x={sx} y={486} w={6} high={true} color={INK} />
          ))}
          {[536, 546, 556].map((bx, i) => (
            <Pulse key={`bg5-${i}`} x={bx} y={486} w={7} high={true} color={flowColors[0]} />
          ))}
          {/* Cycle bar */}
          <line x1={206} y1={502} x2={500} y2={502} stroke={INDIGO} strokeWidth={1.4} markerEnd={arr} />
          <line x1={206} y1={488} x2={206} y2={506} stroke={INDIGO} strokeWidth={1} />
          <line x1={500} y1={488} x2={500} y2={506} stroke={INDIGO} strokeWidth={1} />
          {layers.showLabels && !layers.hideTextQuiz && (
            <text x={353} y={515} textAnchor="middle" fontSize="11" fontWeight={700} fill={INDIGO}>Цикл передачи</text>
          )}
          <NumberBadge x={368} y={498} n={4} active={stMux.isSelected || stMux.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Elastic buffer & output indicator badges */}
        <InteractiveNodeGroup nodeId="buf" label="Эластичный буфер согласования скоростей" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stBuf.opacity}>
          <rect x={28} y={136} width={44} height={24} rx={4} fill={stBuf.fill} stroke={stBuf.stroke} strokeWidth={stBuf.strokeWidth} />
          <text x={50} y={152} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={INK}>БУФ</text>
          <NumberBadge x={28} y={136} n={2} active={stBuf.isSelected || stBuf.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        <InteractiveNodeGroup nodeId="out" label="Линейный выход объединённого потока" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOut.opacity}>
          <rect x={600} y={472} width={54} height={24} rx={4} fill={stOut.fill} stroke={stOut.stroke} strokeWidth={stOut.strokeWidth} />
          <text x={627} y={488} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={INK}>Выход</text>
          <NumberBadge x={652} y={472} n={5} active={stOut.isSelected || stOut.isActive} show={layers.showNumbers} />
        </InteractiveNodeGroup>
      </g>

      <SignalDot path="M168,236 L566,236" color={RYOKU} dur={dur} active={e1.isActive || e2.isActive} staticMode={layers.staticMode} label="бит" />
      <SignalDot path="M206,486 L556,486" color={INDIGO} dur={dur} active={e3.isActive} staticMode={layers.staticMode} label="группа" />

      <text x={350} y={534} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 21. Посимвольное (а) и групповое (б) временное мультиплексирование потоков
      </text>
    </svg>
  );
}
