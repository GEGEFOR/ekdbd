import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RED,
  RYOKU,
  SchematicDefs,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 7: bipolar uniform quantizer transfer characteristic Uвых = f(Uвх) */
export function Fig07QuantizerChar({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  const stIn = nodeVisualState('in-aim', selectedNodeId, currentStep);
  const stStair = nodeVisualState('stair', selectedNodeId, currentStep);
  const stErr = nodeVisualState('err', selectedNodeId, currentStep);
  const stClip = nodeVisualState('clip', selectedNodeId, currentStep);

  // Origin at (320, 190), step size = 34px
  const cx = 320;
  const cy = 190;
  const sx = 36;
  const sy = 32;

  // Bipolar uniform staircase path (exact 4 positive + 4 negative steps from Fig. 7)
  const staircaseD = [
    `M ${cx - 5 * sx} ${cy + 4 * sy}`,
    `L ${cx - 4 * sx} ${cy + 4 * sy}`,
    `L ${cx - 4 * sx} ${cy + 3 * sy}`,
    `L ${cx - 3 * sx} ${cy + 3 * sy}`,
    `L ${cx - 3 * sx} ${cy + 2 * sy}`,
    `L ${cx - 2 * sx} ${cy + 2 * sy}`,
    `L ${cx - 2 * sx} ${cy + 1 * sy}`,
    `L ${cx - 1 * sx} ${cy + 1 * sy}`,
    `L ${cx - 1 * sx} ${cy}`,
    `L ${cx + 1 * sx} ${cy}`,
    `L ${cx + 1 * sx} ${cy - 1 * sy}`,
    `L ${cx + 2 * sx} ${cy - 1 * sy}`,
    `L ${cx + 2 * sx} ${cy - 2 * sy}`,
    `L ${cx + 3 * sx} ${cy - 2 * sy}`,
    `L ${cx + 3 * sx} ${cy - 3 * sy}`,
    `L ${cx + 4 * sx} ${cy - 3 * sy}`,
    `L ${cx + 4 * sx} ${cy - 4 * sy}`,
    `L ${cx + 5 * sx} ${cy - 4 * sy}`,
  ].join(' ');

  return (
    <svg viewBox="0 0 640 390" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Clipping region backgrounds */}
      <InteractiveNodeGroup nodeId="clip" label="Зоны ограничения (|Uвх| > U₀)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stClip.opacity}>
        <rect x={cx - 5.6 * sx} y={24} width={0.6 * sx + 18} height={332} fill={RED} fillOpacity={stClip.isActive || stClip.isSelected ? 0.14 : 0.05} />
        <rect x={cx + 5 * sx - 18} y={24} width={0.6 * sx + 18} height={332} fill={RED} fillOpacity={stClip.isActive || stClip.isSelected ? 0.14 : 0.05} />
        {/* Dashed clipping boundary walls */}
        <line x1={cx - 5 * sx} y1="26" x2={cx - 5 * sx} y2="354" stroke={stClip.isActive ? RED : INK} strokeWidth="1.5" strokeDasharray="6 4" />
        <line x1={cx + 5 * sx} y1="26" x2={cx + 5 * sx} y2="354" stroke={stClip.isActive ? RED : INK} strokeWidth="1.5" strokeDasharray="6 4" />
        {!layers.hideTextQuiz && (
          <>
            <text x={cx - 5 * sx - 18} y={cy} textAnchor="middle" fontSize="13" fontWeight={600} fill={stClip.isActive ? RED : INK} transform={`rotate(-90 ${cx - 5 * sx - 18} ${cy})`}>
              Зона ограничения
            </text>
            <text x={cx + 5 * sx + 22} y={cy} textAnchor="middle" fontSize="13" fontWeight={600} fill={stClip.isActive ? RED : INK} transform={`rotate(-90 ${cx + 5 * sx + 22} ${cy})`}>
              Зона ограничения
            </text>
          </>
        )}
        <NumberBadge x={cx + 5 * sx} y={32} n={4} active={stClip.isActive || stClip.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Axes */}
      <InteractiveNodeGroup nodeId="in-aim" label="Ось входного напряжения Uвх" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stIn.opacity}>
        <line x1={cx - 5.6 * sx} y1={cy} x2={cx + 5.9 * sx} y2={cy} stroke={INK} strokeWidth="1.6" markerEnd={`url(#rec-arr-${spec.id})`} />
        <line x1={cx} y1={356} x2={cx} y2={24} stroke={INK} strokeWidth="1.6" markerEnd={`url(#rec-arr-${spec.id})`} />
        {/* Ticks on X */}
        {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((i) => (
          <line key={`tx-${i}`} x1={cx + i * sx} y1={cy - 5} x2={cx + i * sx} y2={cy + 5} stroke={INK} strokeWidth="1.2" />
        ))}
        {/* Ticks on Y */}
        {[-4, -3, -2, -1, 1, 2, 3, 4].map((i) => (
          <line key={`ty-${i}`} x1={cx - 5} y1={cy + i * sy} x2={cx + 5} y2={cy + i * sy} stroke={INK} strokeWidth="1.2" />
        ))}
        {/* Horizontal dashed lines for ±Uогр */}
        <line x1={cx} y1={cy - 4 * sy} x2={cx + 4 * sx} y2={cy - 4 * sy} stroke={INK_MUTED} strokeWidth="1.1" strokeDasharray="5 4" />
        <line x1={cx - 4 * sx} y1={cy + 4 * sy} x2={cx} y2={cy + 4 * sy} stroke={INK_MUTED} strokeWidth="1.1" strokeDasharray="5 4" />

        {!layers.hideTextQuiz && (
          <>
            <text x={cx + 5.7 * sx} y={cy + 20} textAnchor="middle" fontSize="13.5" fontStyle="italic" fontWeight={600} fill={INK}>
              U<tspan dy="2.5" fontSize="9.5" fontStyle="normal">вх</tspan>
            </text>
            <text x={cx + 12} y={cy + 18} fontSize="13" fill={INK}>0</text>
            <text x={cx - 5 * sx + 18} y={cy + 20} textAnchor="middle" fontSize="13" fontStyle="italic" fill={INK}>
              −U<tspan dy="2.5" fontSize="9.5" fontStyle="normal">0</tspan>
            </text>
            <text x={cx + 5 * sx - 16} y={cy + 20} textAnchor="middle" fontSize="13" fontStyle="italic" fill={INK}>
              U<tspan dy="2.5" fontSize="9.5" fontStyle="normal">0</tspan>
            </text>
            <text x={cx + 8} y={cy - 4 * sy + 4} fontSize="13" fontStyle="italic" fontWeight={600} fill={INK}>
              U<tspan dy="2.5" fontSize="9.5" fontStyle="normal">огр</tspan>
            </text>
            <text x={cx + 8} y={cy + 4 * sy + 5} fontSize="13" fontStyle="italic" fontWeight={600} fill={INK}>
              −U<tspan dy="2.5" fontSize="9.5" fontStyle="normal">огр</tspan>
            </text>
            <text x={cx - 65} y={108} textAnchor="middle" fontSize="13.5" fill={INK_MUTED}>Зона</text>
            <text x={cx - 65} y={126} textAnchor="middle" fontSize="13.5" fill={INK_MUTED}>квантования</text>
            <text x={cx + 75} y={248} textAnchor="middle" fontSize="13.5" fill={INK_MUTED}>Зона</text>
            <text x={cx + 75} y={266} textAnchor="middle" fontSize="13.5" fill={INK_MUTED}>квантования</text>
          </>
        )}
      </InteractiveNodeGroup>

      {/* Ideal linear reference line Uвых = Uвх (for error visualization) */}
      <InteractiveNodeGroup nodeId="err" label="Отклонение от прямой — ошибка квантования εкв" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stErr.opacity}>
        <line
          x1={cx - 4 * sx}
          y1={cy + 4 * sy}
          x2={cx + 4 * sx}
          y2={cy - 4 * sy}
          stroke={AMBER}
          strokeWidth={stErr.isActive || stErr.isSelected ? 2.2 : 1.3}
          strokeDasharray="4 4"
        />
        {layers.showLabels && (
          <text x={cx + 2.1 * sx} y={cy - 3.3 * sy} fontSize="11" fontWeight={600} fill={AMBER}>
            εкв ≤ ±Δ/2
          </text>
        )}
        <NumberBadge x={cx + 2 * sx} y={cy - 2.6 * sy} n={3} active={stErr.isActive || stErr.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* Exact staircase characteristic */}
      <InteractiveNodeGroup nodeId="stair" label="Ступенчатая характеристика квантования" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stStair.opacity}>
        <path
          d={staircaseD}
          fill="none"
          stroke={stStair.isActive || stStair.isSelected ? RYOKU : INK}
          strokeWidth={stStair.isActive || stStair.isSelected ? 3.2 : 2.6}
          strokeLinejoin="miter"
        />
        {/* Δ step width callout */}
        {layers.showLabels && (
          <g>
            <line x1={cx + 2 * sx} y1={cy - 1 * sy - 10} x2={cx + 3 * sx} y2={cy - 1 * sy - 10} stroke={RYOKU} strokeWidth="1.3" />
            <text x={cx + 2.5 * sx} y={cy - 1 * sy - 14} textAnchor="middle" fontSize="11" fontWeight={700} fill={RYOKU}>Δ</text>
          </g>
        )}
        <NumberBadge x={cx - 2.5 * sx} y={cy + 2 * sy} n={2} active={stStair.isActive || stStair.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {layers.showLabels && (
        <text x="320" y="380" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 7. Амплитудная характеристика квантующего устройства Uвых = f(Uвх) с равномерным шагом квантования
        </text>
      )}
    </svg>
  );
}
