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
  nodeVisualState,
} from './reconstructionShared';

/** Exact 9×270 STM-1 byte matrix matching PDF Fig. 27 (every cell labeled verbatim!) */
const RSOH_ROWS = [
  ['A1', 'A1', 'A1', 'A2', 'A2', 'A2', 'J0', '', ''],
  ['B1', '', '', 'E1', '', '', 'F1', '', ''],
  ['D1', '', '', 'D2', '', '', 'D3', '', ''],
];

const MSOH_ROWS = [
  ['B2', 'B2', 'B2', 'K1', '', '', 'K2', '', ''],
  ['D4', '', '', 'D5', '', '', 'D6', '', ''],
  ['D7', '', '', 'D8', '', '', 'D9', '', ''],
  ['D10', '', '', 'D11', '', '', 'D12', '', ''],
  ['S1', 'Z1', 'Z1', 'Z2', 'Z2', 'M1', 'E2', '', ''],
];

export function Fig27Stm1Matrix({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  const stRsoh = nodeVisualState('rsoh', selectedNodeId, currentStep);
  const stPtr = nodeVisualState('ptr', selectedNodeId, currentStep);
  const stMsoh = nodeVisualState('msoh', selectedNodeId, currentStep);
  const stPl = nodeVisualState('payload', selectedNodeId, currentStep);

  const cellW = 48;
  const cellH = 34;
  const x0 = 96;
  const y0 = 42;

  return (
    <svg viewBox="0 0 800 390" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Column headers 1..9, 10, ..., 270 */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
        <text key={`col-${c}`} x={x0 + (c - 0.5) * cellW} y={y0 - 10} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill={INK_MUTED}>
          {c}
        </text>
      ))}
      <text x={x0 + 9 * cellW + 24} y={y0 - 10} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill={INK_MUTED}>10</text>
      <text x={x0 + 9 * cellW + 230} y={y0 - 10} textAnchor="end" fontSize="11.5" fontFamily="monospace" fill={INK_MUTED}>270</text>

      {/* Row numbers 1..9 */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => (
        <text key={`row-${r}`} x={x0 - 16} y={y0 + (r - 0.5) * cellH + 4} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill={INK_MUTED}>
          {r}
        </text>
      ))}

      {/* Vertical RSOH & MSOH side labels */}
      <text x="34" y={y0 + 1.5 * cellH} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={AMBER} transform={`rotate(-90 34 ${y0 + 1.5 * cellH})`}>
        RSOH
      </text>
      <line x1="54" y1={y0 + 2} x2="54" y2={y0 + 3 * cellH - 2} stroke={AMBER} strokeWidth="2" />

      <text x="34" y={y0 + 6.5 * cellH} textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INDIGO} transform={`rotate(-90 34 ${y0 + 6.5 * cellH})`}>
        MSOH
      </text>
      <line x1="54" y1={y0 + 4 * cellH + 2} x2="54" y2={y0 + 9 * cellH - 2} stroke={INDIGO} strokeWidth="2" />

      {/* RSOH (rows 1–3) */}
      <InteractiveNodeGroup nodeId="rsoh" label="RSOH (строки 1–3, 27 байт): A1, A2, J0, B1, E1, F1, D1–D3" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stRsoh.opacity}>
        {RSOH_ROWS.map((row, rIdx) =>
          row.map((cell, cIdx) => (
            <g key={`r-${rIdx}-${cIdx}`}>
              <rect
                x={x0 + cIdx * cellW}
                y={y0 + rIdx * cellH}
                width={cellW}
                height={cellH}
                fill={cell ? (stRsoh.isActive || stRsoh.isSelected ? '#FEF3DC' : '#FFFBF2') : '#FFFFFF'}
                stroke={stRsoh.isSelected ? INK : INK_MUTED}
                strokeWidth={stRsoh.isSelected ? 1.5 : 0.9}
              />
              {!layers.hideTextQuiz && cell && (
                <text x={x0 + (cIdx + 0.5) * cellW} y={y0 + (rIdx + 0.5) * cellH + 4} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight={600} fill={INK}>
                  {cell}
                </text>
              )}
            </g>
          ))
        )}
        <NumberBadge x={x0 + 4} y={y0 + 4} n={1} active={stRsoh.isActive || stRsoh.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Row 4: AU-4 PTR */}
      <InteractiveNodeGroup nodeId="ptr" label="AU-4 PTR (строка 4, 9 байт): H1, H2, H3" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPtr.opacity}>
        <rect
          x={x0}
          y={y0 + 3 * cellH}
          width={9 * cellW}
          height={cellH}
          fill={stPtr.isActive || stPtr.isSelected ? '#E0E7FF' : '#F5F7FF'}
          stroke={stPtr.isSelected ? INK : INDIGO}
          strokeWidth={stPtr.isSelected ? 2 : 1.3}
        />
        {!layers.hideTextQuiz && (
          <text x={x0 + 4.5 * cellW} y={y0 + 3.5 * cellH + 4} textAnchor="middle" fontSize="12.5" fontFamily="monospace" fontWeight={700} fill={INDIGO}>
            AU-4 PTR (H1, H2, H3)
          </text>
        )}
        <NumberBadge x={x0 + 4} y={y0 + 3 * cellH + 17} n={2} active={stPtr.isActive || stPtr.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* MSOH (rows 5–9) */}
      <InteractiveNodeGroup nodeId="msoh" label="MSOH (строки 5–9, 45 байт): B2, K1, K2, D4–D12, S1, Z1, Z2, M1, E2" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stMsoh.opacity}>
        {MSOH_ROWS.map((row, rIdx) =>
          row.map((cell, cIdx) => (
            <g key={`m-${rIdx}-${cIdx}`}>
              <rect
                x={x0 + cIdx * cellW}
                y={y0 + (rIdx + 4) * cellH}
                width={cellW}
                height={cellH}
                fill={cell ? (stMsoh.isActive || stMsoh.isSelected ? '#E0E7FF' : '#F8F9FC') : '#FFFFFF'}
                stroke={stMsoh.isSelected ? INK : INK_MUTED}
                strokeWidth={stMsoh.isSelected ? 1.5 : 0.9}
              />
              {!layers.hideTextQuiz && cell && (
                <text x={x0 + (cIdx + 0.5) * cellW} y={y0 + (rIdx + 4.5) * cellH + 4} textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight={600} fill={INK}>
                  {cell}
                </text>
              )}
            </g>
          ))
        )}
        <NumberBadge x={x0 + 4} y={y0 + 4 * cellH + 4} n={3} active={stMsoh.isActive || stMsoh.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Columns 10 (POH VC-4) & 11–270 (VC-4 Payload) */}
      <InteractiveNodeGroup nodeId="payload" label="POH VC-4 (ст. 10) и полезная нагрузка VC-4 (ст. 11–270)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stPl.opacity}>
        <rect
          x={x0 + 9 * cellW}
          y={y0}
          width={48}
          height={9 * cellH}
          fill="#FEF3DC"
          fillOpacity="0.6"
          stroke={AMBER}
          strokeWidth="1.2"
        />
        {!layers.hideTextQuiz && (
          <text
            x={x0 + 9 * cellW + 24}
            y={y0 + 4.5 * cellH}
            textAnchor="middle"
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight={700}
            fill={AMBER}
            transform={`rotate(-90 ${x0 + 9 * cellW + 24} ${y0 + 4.5 * cellH})`}
          >
            POH VC-4 (J1, B3, C2…)
          </text>
        )}

        <rect
          x={x0 + 9 * cellW + 48}
          y={y0}
          width={190}
          height={9 * cellH}
          fill={stPl.isActive || stPl.isSelected ? '#E4EFEA' : '#F6FAF8'}
          stroke={stPl.isSelected ? INK : RYOKU}
          strokeWidth={stPl.isSelected ? 2 : 1.3}
        />
        {!layers.hideTextQuiz && (
          <>
            <text x={x0 + 9 * cellW + 143} y={y0 + 4.2 * cellH} textAnchor="middle" fontSize="16" fontWeight={700} fill={RYOKU}>
              VC-4
            </text>
            <text x={x0 + 9 * cellW + 143} y={y0 + 4.9 * cellH} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={INK_MUTED}>
              261 ст. × 9 = 2349 Б
            </text>
            <text x={x0 + 9 * cellW + 143} y={y0 + 5.5 * cellH} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={INK_MUTED}>
              150,336 Мбит/с
            </text>
          </>
        )}
        <NumberBadge x={x0 + 9 * cellW + 143} y={y0 + 20} n={4} active={stPl.isActive || stPl.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Transmission direction arrow */}
      {layers.showDirections && (
        <g>
          <line x1={x0} y1={y0 + 9 * cellH + 14} x2={x0 + 9 * cellW + 236} y2={y0 + 9 * cellH + 14} stroke={RYOKU} strokeWidth="1.4" markerEnd={`url(#rec-arr-g-${spec.id})`} />
          <text x={x0 + (9 * cellW + 236) / 2} y={y0 + 9 * cellH + 28} textAnchor="middle" fontSize="10.5" fill={RYOKU}>
            Порядок передачи: построчно слева направо (Tц = 125 мкс, 8000 раз/с)
          </text>
        </g>
      )}
    </svg>
  );
}
