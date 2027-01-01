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
 * Faithful reconstruction of Fig. 79 — ITU-T G.709 OTN container frame structure (4 rows × 4080 columns)
 * Showing exact sections: Framing (1–7), OTU OH (8–14), ODU OH (rows 2–4, cols 1–14),
 * OPU OH (cols 15–16, vertical label), Payload (cols 17–3824), and OTU FEC (cols 3825–4080).
 */
export function Fig79OtnFrame({
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const vb = viewBoxString(focusViewBox, '0 0 760 320');
  const dur = `${(2.0 / speed).toFixed(2)}s`;

  const stClient = nodeVisualState('client', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOpu = nodeVisualState('opu', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOdu = nodeVisualState('odu', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOtu = nodeVisualState('otu', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);
  const stOch = nodeVisualState('och', selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const e1 = edgeVisualState('e1', currentStep);
  const e2 = edgeVisualState('e2', currentStep);
  const e3 = edgeVisualState('e3', currentStep);
  const o1 = edgeVisualState('o1', currentStep);

  // Frame grid coordinates (schematic proportional view matching fig-79.jpg)
  const gx = 96;
  const gy = 68;
  const rh = 46; // row height -> total 184
  const wFraming = 90;  // cols 1–7
  const wOtuOh = 90;    // cols 8–14
  const wOpuOh = 46;    // cols 15–16
  const wPayload = 214; // cols 17–3824
  const wFec = 176;     // cols 3825–4080

  const xOtuOh = gx + wFraming;
  const xOpuOh = xOtuOh + wOtuOh;
  const xPayload = xOpuOh + wOpuOh;
  const xFec = xPayload + wPayload;
  const xEnd = xFec + wFec;

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="img" aria-label="Рис. 79. Структура контейнера OTN (4 × 4080 байт)">
      <SchematicDefs id="fig79" />
      <rect x={0} y={0} width={760} height={320} fill={PAPER} />

      {/* Axis labels matching original fig-79.jpg */}
      <text x={gx - 58} y={32} fontSize="12" fontWeight={700} fill={INK}>Столбцы</text>
      <text x={gx - 52} y={54} fontSize="11.5" fill={INK_MUTED}>Строки</text>
      <g fontSize="12" fontWeight={700} fill={INK} fontFamily="var(--font-mono, monospace)">
        <text x={gx} y={54} textAnchor="middle">1</text>
        <text x={xOpuOh} y={54} textAnchor="middle">15</text>
        <text x={xPayload} y={54} textAnchor="middle">17</text>
        <text x={xFec} y={54} textAnchor="middle">3825</text>
        <text x={xEnd} y={54} textAnchor="middle">4080</text>
      </g>
      {[1, 2, 3, 4].map((r) => (
        <text key={`row-${r}`} x={gx - 18} y={gy + (r - 0.5) * rh + 5} textAnchor="middle" fontSize="12" fontWeight={700} fill={INK} fontFamily="var(--font-mono, monospace)">
          {r}
        </text>
      ))}

      {/* Subtle horizontal row guide lines */}
      {[1, 2, 3].map((r) => (
        <line key={`gl-${r}`} x1={gx} y1={gy + r * rh} x2={xEnd} y2={gy + r * rh} stroke="#E4E2DA" strokeWidth={0.9} strokeDasharray="4 3" />
      ))}

      {/* Framing (row 1, cols 1–7) */}
      <InteractiveNodeGroup nodeId="och" label="Framing (FAS / MFAS) — синхронизация кадра OTN" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOch.opacity}>
        <rect x={gx} y={gy} width={wFraming} height={rh} fill={stOch.isSelected || stOch.isActive ? '#E4EFEA' : '#F6F5F0'} stroke={stOch.stroke} strokeWidth={stOch.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={gx + wFraming / 2} y={gy + rh / 2 + 5} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INK}>
            Framing
          </text>
        )}
        <NumberBadge x={gx + 8} y={gy + 8} n={5} active={stOch.isSelected || stOch.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* OTU OH (row 1, cols 8–14) */}
      <InteractiveNodeGroup nodeId="otu" label="OTU OH (строка 1, ст. 8–14) и OTU FEC (ст. 3825–4080)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOtu.opacity}>
        <rect x={xOtuOh} y={gy} width={wOtuOh} height={rh} fill={stOtu.isSelected || stOtu.isActive ? '#FEF3DC' : '#FFF9ED'} stroke={stOtu.isSelected || stOtu.isActive ? AMBER : stOtu.stroke} strokeWidth={stOtu.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text x={xOtuOh + wOtuOh / 2} y={gy + rh / 2 + 5} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={AMBER}>
            OTU OH
          </text>
        )}

        {/* OTU FEC (rows 1–4, cols 3825–4080) */}
        <rect x={xFec} y={gy} width={wFec} height={rh * 4} fill={stOtu.isSelected || stOtu.isActive ? '#FEF3DC' : '#FFF9ED'} stroke={stOtu.isSelected || stOtu.isActive ? AMBER : stOtu.stroke} strokeWidth={stOtu.strokeWidth} />
        {!layers.hideTextQuiz && (
          <>
            <text x={xFec + wFec / 2} y={gy + rh * 2 - 2} textAnchor="middle" fontSize="15" fontWeight={700} fill={AMBER}>
              OTU FEC
            </text>
            <text x={xFec + wFec / 2} y={gy + rh * 2 + 18} textAnchor="middle" fontSize="10" fill={INK_MUTED}>
              RS(255, 239) · 256 байт
            </text>
          </>
        )}
        <NumberBadge x={xFec + wFec - 10} y={gy + 10} n={4} active={stOtu.isSelected || stOtu.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ODU OH (rows 2–4, cols 1–14) */}
      <InteractiveNodeGroup nodeId="odu" label="ODU OH (строки 2–4, ст. 1–14) — контроль пути" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOdu.opacity}>
        <rect x={gx} y={gy + rh} width={wFraming + wOtuOh} height={rh * 3} fill={stOdu.isSelected || stOdu.isActive ? '#E0E7FF' : '#F4F6FF'} stroke={stOdu.isSelected || stOdu.isActive ? INDIGO : stOdu.stroke} strokeWidth={stOdu.strokeWidth} />
        {!layers.hideTextQuiz && (
          <>
            <text x={gx + (wFraming + wOtuOh) / 2} y={gy + rh * 2.5 + 2} textAnchor="middle" fontSize="15" fontWeight={700} fill={INDIGO}>
              ODU OH
            </text>
            <text x={gx + (wFraming + wOtuOh) / 2} y={gy + rh * 2.5 + 20} textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>
              PM / TCM1–6 / APS
            </text>
          </>
        )}
        <NumberBadge x={gx + 10} y={gy + rh + 12} n={3} active={stOdu.isSelected || stOdu.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* OPU OH (rows 1–4, cols 15–16, vertical rotated text) */}
      <InteractiveNodeGroup nodeId="opu" label="OPU OH (ст. 15–16) — заголовок полезной нагрузки" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stOpu.opacity}>
        <rect x={xOpuOh} y={gy} width={wOpuOh} height={rh * 4} fill={stOpu.isSelected || stOpu.isActive ? '#CCFBF1' : '#F0FDFA'} stroke={stOpu.isSelected || stOpu.isActive ? TEAL : stOpu.stroke} strokeWidth={stOpu.strokeWidth} />
        {!layers.hideTextQuiz && (
          <text
            x={xOpuOh + wOpuOh / 2 + 5}
            y={gy + rh * 2}
            textAnchor="middle"
            fontSize="14.5"
            fontWeight={700}
            fill={TEAL}
            transform={`rotate(-90 ${xOpuOh + wOpuOh / 2 + 5} ${gy + rh * 2})`}
          >
            OPU OH
          </text>
        )}
        <NumberBadge x={xOpuOh + wOpuOh / 2} y={gy + 12} n={2} active={stOpu.isSelected || stOpu.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Payload (rows 1–4, cols 17–3824) */}
      <InteractiveNodeGroup nodeId="client" label="Payload (ст. 17–3824) — клиентский трафик" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stClient.opacity}>
        <rect x={xPayload} y={gy} width={wPayload} height={rh * 4} fill={stClient.isSelected || stClient.isActive ? '#E4EFEA' : '#F8FBF9'} stroke={stClient.isSelected || stClient.isActive ? RYOKU : stClient.stroke} strokeWidth={stClient.strokeWidth} />
        {!layers.hideTextQuiz && (
          <>
            <text x={xPayload + wPayload / 2} y={gy + rh * 2 - 2} textAnchor="middle" fontSize="16" fontWeight={700} fill={RYOKU}>
              Payload
            </text>
            <text x={xPayload + wPayload / 2} y={gy + rh * 2 + 18} textAnchor="middle" fontSize="10" fill={INK_MUTED}>
              3808 столбцов (SDH / 10GE / 40GE)
            </text>
          </>
        )}
        <NumberBadge x={xPayload + wPayload / 2} y={gy + 12} n={1} active={stClient.isSelected || stClient.isActive} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Bottom scope bracket legend */}
      {layers.showLabels && !layers.hideTextQuiz && (
        <g fontSize="9.5" fill={INK_MUTED} fontWeight={600}>
          <path d={`M${xOpuOh},${gy + rh * 4 + 8} L${xOpuOh},${gy + rh * 4 + 16} L${xFec - 2},${gy + rh * 4 + 16} L${xFec - 2},${gy + rh * 4 + 8}`} fill="none" stroke={TEAL} strokeWidth={1.3} />
          <text x={(xOpuOh + xFec) / 2} y={gy + rh * 4 + 28} textAnchor="middle" fill={TEAL}>OPUk (ст. 15–3824)</text>

          <path d={`M${gx},${gy + rh * 4 + 28} L${gx},${gy + rh * 4 + 36} L${xFec - 2},${gy + rh * 4 + 36} L${xFec - 2},${gy + rh * 4 + 28}`} fill="none" stroke={INDIGO} strokeWidth={1.2} />
          <text x={(gx + xFec) / 2} y={gy + rh * 4 + 48} textAnchor="middle" fill={INDIGO}>ODUk (ст. 1–3824)</text>
        </g>
      )}

      {/* Motion dots */}
      <SignalDot path={`M${xPayload},${gy + rh * 2} L${xFec},${gy + rh * 2}`} color={RYOKU} dur={dur} active={e1.isActive} staticMode={layers.staticMode} label="клиент" />
      <SignalDot path={`M${xOpuOh + 20},${gy + rh * 2} L${gx + 80},${gy + rh * 2}`} color={INDIGO} dur={dur} active={e2.isActive} staticMode={layers.staticMode} label="OH" />
      <SignalDot path={`M${xOtuOh + 45},${gy + 22} L${xFec + 88},${gy + 22}`} color={AMBER} dur={dur} active={e3.isActive} staticMode={layers.staticMode} label="FEC" />
      <SignalDot path={`M${gx},${gy + 22} L${xEnd},${gy + 22}`} color={RYOKU} dur={dur} active={o1.isActive} staticMode={layers.staticMode} label="OTUk" />

      <text x={380} y={313} textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
        Рис. 79. Структура контейнера OTN (ITU-T G.709): 4 строки × 4080 столбцов (16 320 байт)
      </text>
    </svg>
  );
}
