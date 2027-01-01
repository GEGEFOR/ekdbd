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
 * Faithful reconstruction of Fig. 34 — Byte-interleaving assembly of STM-N (STM-4 example)
 * Preserving exact curly braces, 4 input byte rows b₀ⁱ…b₃ⁱ, intermediate streams, and output stream.
 */
export function Fig34ByteInterleave({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 780 350');
  const dur = `${(2.0 / speed).toFixed(2)}s`;

  const stM1 = nodeVisualState('m1', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stM2 = nodeVisualState('m2', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stM3 = nodeVisualState('m3', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stInt = nodeVisualState('interleave', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOut = nodeVisualState('out', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const e4 = edgeVisualState('e4', currentStep);

  const streamColors = [RYOKU, INDIGO, TEAL, AMBER];
  const nodeForRow = ['m1', 'm2', 'm3', 'm3'];
  const stateForRow = [stM1, stM2, stM3, stM3];

  // Clean right-facing SVG curly brace path
  const brace = (x: number, yTop: number, yBot: number, w = 12) => {
    const mid = (yTop + yBot) / 2;
    return `M${x},${yTop} C${x + w * 0.8},${yTop} ${x + w * 0.3},${mid - 6} ${x + w},${mid} C${x + w * 0.3},${mid + 6} ${x + w * 0.8},${yBot} ${x},${yBot}`;
  };

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 34. Побайтовое чередование при сборке STM-N">
      <SchematicDefs id="fig34" />
      <rect x={0} y={0} width={780} height={350} fill={PAPER} />

      {/* 4 STM-1 input bundles matching exact staggered layout of original fig-34.jpg */}
      {[0, 1, 2, 3].map((row) => {
        const yBase = 24 + row * 74;
        const xOff = row === 1 || row === 2 ? 120 : 28;
        const color = streamColors[row];
        const st = stateForRow[row];
        const nodeId = nodeForRow[row];
        const sup = row + 1;
        return (
          <InteractiveNodeGroup
            key={`stm-${row}`}
            nodeId={nodeId}
            label={`Входной модуль STM-1 #${sup} (байты b₀^${sup}…b₃^${sup})`}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            opacity={st.opacity}
          >
            {/* 4 byte rows */}
            {[0, 1, 2, 3].map((bIdx) => (
              <text
                key={`b-${row}-${bIdx}`}
                x={xOff}
                y={yBase + 13 + bIdx * 14}
                fontSize="11"
                fontWeight={600}
                fill={st.isSelected || st.isActive ? color : INK}
                fontFamily="var(--font-mono, monospace)"
              >
                b<tspan dy="3" fontSize="8">{bIdx}</tspan><tspan dy="-6" fontSize="8" fill={color}>{sup}</tspan><tspan dy="3" fontSize="11"> </tspan>
                b<tspan dy="3" fontSize="8">{bIdx}</tspan><tspan dy="-6" fontSize="8" fill={color}>{sup}</tspan><tspan dy="3" fontSize="11"> </tspan>
                b<tspan dy="3" fontSize="8">{bIdx}</tspan><tspan dy="-6" fontSize="8" fill={color}>{sup}</tspan><tspan dy="3" fontSize="10" fill={INK_MUTED}>…</tspan>
              </text>
            ))}
            {/* Inner curly brace */}
            <path d={brace(xOff + 76, yBase + 4, yBase + 56, 12)} fill="none" stroke={color} strokeWidth={1.6} />
            {/* Horizontal serial line */}
            <line
              x1={xOff + 92}
              y1={yBase + 30}
              x2={434}
              y2={yBase + 30}
              stroke={st.isSelected || st.isActive ? color : INK}
              strokeWidth={st.isSelected || st.isActive ? 2.1 : 1.3}
            />
            {/* Intermediate serial byte sequence */}
            {!layers.hideTextQuiz && (
              <text
                x={row === 1 || row === 2 ? 240 : 184}
                y={yBase + 22}
                fontSize="11.5"
                fontWeight={700}
                fill={color}
                fontFamily="var(--font-mono, monospace)"
              >
                b<tspan dy="3" fontSize="8">{0}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3"> </tspan>
                b<tspan dy="3" fontSize="8">{1}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3"> </tspan>
                b<tspan dy="3" fontSize="8">{2}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3"> </tspan>
                b<tspan dy="3" fontSize="8">{3}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3"> </tspan>
                b<tspan dy="3" fontSize="8">{0}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3"> </tspan>
                b<tspan dy="3" fontSize="8">{1}</tspan><tspan dy="-6" fontSize="8">{sup}</tspan><tspan dy="3" fill={INK_MUTED}>…</tspan>
              </text>
            )}
            {layers.showLabels && !layers.hideTextQuiz && (
              <text x={xOff} y={yBase - 2} fontSize="9.5" fontWeight={700} fill={color}>
                STM-1 #{sup}
              </text>
            )}
            {row < 3 && (
              <NumberBadge x={xOff - 10} y={yBase + 30} n={row + 1} active={st.isSelected || st.isActive} show={layers.showNumbers} />
            )}
          </InteractiveNodeGroup>
        );
      })}

      {/* Outer curly brace: байтовое чередование */}
      <InteractiveNodeGroup
        nodeId="interleave"
        label="Блок побайтового чередования (мультиплексор STM-N)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stInt.opacity}
      >
        <path d={brace(440, 48, 282, 22)} fill="none" stroke={stInt.isSelected || stInt.isActive ? RYOKU : INK} strokeWidth={stInt.isSelected || stInt.isActive ? 2.6 : 1.9} />
        <NumberBadge x={456} y={165} n={4} active={stInt.isSelected || stInt.isActive} show={layers.showNumbers} />
        {layers.showLabels && !layers.hideTextQuiz && (
          <text x={451} y={304} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={INK_MUTED}>
            Чередование
          </text>
        )}
      </InteractiveNodeGroup>

      {/* Output STM-N line */}
      <InteractiveNodeGroup
        nodeId="out"
        label="Выходной агрегатный поток STM-N (STM-4)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOut.opacity}
      >
        <line x1={466} y1={165} x2={758} y2={165} stroke={stOut.isSelected || stOut.isActive ? RYOKU : INK} strokeWidth={stOut.isSelected || stOut.isActive ? 2.6 : 1.7} />
        {!layers.hideTextQuiz && (
          <>
            <text x={476} y={154} fontSize="11" fontWeight={700} fontFamily="var(--font-mono, monospace)">
              <tspan fill={RYOKU}>b₀¹ b₁¹ b₂¹ b₃¹ </tspan>
              <tspan fill={INDIGO}>b₀² b₁² b₂² b₃² </tspan>
              <tspan fill={INK_MUTED}>… </tspan>
              <tspan fill={AMBER}>b₀⁴ b₁⁴ b₂⁴ b₃⁴ </tspan>
              <tspan fill={RYOKU}>b₀¹…</tspan>
            </text>
            <text x={612} y={188} textAnchor="middle" fontSize="10.5" fontWeight={700} fill={RYOKU}>
              STM-4 (4 × 155,52 = 622,08 Мбит/с)
            </text>
            {/* Color legend chips for interleaved bytes */}
            {[
              { lbl: 'байты STM-1 #1', c: RYOKU, x: 478 },
              { lbl: 'STM-1 #2', c: INDIGO, x: 584 },
              { lbl: 'STM-1 #3', c: TEAL, x: 648 },
              { lbl: 'STM-1 #4', c: AMBER, x: 710 },
            ].map((item) => (
              <g key={item.lbl}>
                <rect x={item.x - 4} y={202} width={item.lbl.length * 5.6 + 8} height={15} rx={3} fill={item.c} fillOpacity={0.14} stroke={item.c} strokeWidth={0.9} />
                <text x={item.x} y={213} fontSize="8.8" fontWeight={700} fill={item.c}>{item.lbl}</text>
              </g>
            ))}
          </>
        )}
        <NumberBadge x={752} y={165} n={5} active={stOut.isSelected || stOut.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Signal motion dots */}
      <SignalDot path="M120,54 L434,54" color={RYOKU} dur={dur} active={e1.isActive} staticMode={layers.staticMode} label="b¹" />
      <SignalDot path="M210,128 L434,128" color={INDIGO} dur={dur} active={e2.isActive} staticMode={layers.staticMode} label="b²" />
      <SignalDot path="M210,202 L434,202" color={TEAL} dur={dur} active={e3.isActive} staticMode={layers.staticMode} label="b³" />
      <SignalDot path="M466,165 L744,165" color={RYOKU} dur={dur} active={e4.isActive} staticMode={layers.staticMode} label="STM-N" />

      <text x={390} y={334} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 34. Побайтовое чередование при формировании синхронного транспортного модуля STM-N (пример STM-4)
      </text>
    </svg>
  );
}
