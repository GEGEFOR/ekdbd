import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  nodeVisualState,
} from './reconstructionShared';

/** Exact right-to-left SDH multiplexing tree matching PDF Fig. 28 (C-11/12/21/22/31/32/4 -> STM-1) */
export function Fig28SdhMuxTree({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  const stC12 = nodeVisualState('c12', selectedNodeId, currentStep);
  const stTug2 = nodeVisualState('tug2', selectedNodeId, currentStep);
  const stTug3 = nodeVisualState('tug3', selectedNodeId, currentStep);
  const stVc4 = nodeVisualState('vc4', selectedNodeId, currentStep);
  const stStm1 = nodeVisualState('stm1', selectedNodeId, currentStep);

  const box = (x: number, y: number, w: number, h: number, label: string, stroke = INK, fill = '#FFFFFF') => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth="1.4" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize="11" fontWeight={600} fill={INK}>
        {label}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 860 350" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Right-to-left flow branches */}
      {/* C-32 -> VC-32 -> AU-32 -> AUG and VC-32 -> TU-32 -> VC-4 */}
      <line x1="690" y1="36" x2="458" y2="36" stroke={INK} strokeWidth="1.2" />
      <line x1="398" y1="36" x2="318" y2="36" stroke={INK} strokeWidth="1.2" />
      <path d="M 258 36 C 215 36, 195 162, 160 162" fill="none" stroke={INK} strokeWidth="1.2" />
      <text x="216" y="92" fontSize="11" fontFamily="monospace" fill={INK_MUTED}>×3</text>
      <path d="M 398 44 C 384 44, 384 82, 376 82" fill="none" stroke={INK} strokeWidth="1.15" />
      <path d="M 332 82 C 322 82, 322 152, 316 152" fill="none" stroke={INK} strokeWidth="1.15" />
      <text x="322" y="114" fontSize="9.5" fontFamily="monospace" fill={INK_MUTED}>×3</text>

      {/* C-21/C-11 -> TUG-21 -> VC-32 / VC-4 / VC-31 */}
      <line x1="690" y1="88" x2="624" y2="88" stroke={INK} strokeWidth="1.2" />
      <line x1="690" y1="128" x2="624" y2="128" stroke={INK} strokeWidth="1.2" />
      <path d="M 526 88 C 508 88, 502 108, 488 108" fill="none" stroke={INK} strokeWidth="1.2" />
      <path d="M 526 128 C 508 128, 502 108, 488 108" fill="none" stroke={INK} strokeWidth="1.2" />
      {/* Cross-links TU-11 -> TUG-22 and TU-12 -> TUG-21 */}
      <path d="M 526 136 C 510 136, 514 218, 488 218" fill="none" stroke={INK_MUTED} strokeWidth="0.95" strokeDasharray="3 2" />
      <path d="M 526 202 C 508 202, 512 118, 488 118" fill="none" stroke={INK_MUTED} strokeWidth="0.95" strokeDasharray="3 2" />
      <text x="510" y="84" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>×4</text>
      <text x="510" y="146" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>×3</text>
      <path d="M 426 104 C 410 104, 412 46, 398 46" fill="none" stroke={INK} strokeWidth="1.1" />
      <text x="415" y="68" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>×7</text>

      {/* Main E1 highlight path: C-12 (2048) -> VC-12/TU-12 -> TUG-22 -> VC-4/AU-4 -> AUG -> STM-1 */}
      <line x1="690" y1="210" x2="624" y2="210" stroke={stC12.isActive ? RYOKU : INK} strokeWidth={stC12.isActive ? 2.4 : 1.3} />
      <line x1="690" y1="250" x2="624" y2="250" stroke={INK} strokeWidth="1.2" />
      <path d="M 526 210 C 508 210, 502 228, 488 228" fill="none" stroke={stTug2.isActive ? RYOKU : INK} strokeWidth={stTug2.isActive ? 2.4 : 1.2} />
      <path d="M 526 250 C 508 250, 502 228, 488 228" fill="none" stroke={INK} strokeWidth="1.2" />
      <text x="504" y="206" fontSize="10" fontFamily="monospace" fontWeight={700} fill={RYOKU}>×3</text>
      <text x="504" y="264" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>×4</text>

      {/* TUG-21 <-> VC-31 (×5) and TUG-22 <-> VC-32 (×5), VC-31 (×4) */}
      <path d="M 426 118 C 392 118, 392 284, 398 284" fill="none" stroke={INK_MUTED} strokeWidth="0.95" strokeDasharray="3 2" />
      <path d="M 426 236 C 408 236, 412 288, 398 288" fill="none" stroke={INK_MUTED} strokeWidth="0.95" strokeDasharray="3 2" />
      <text x="415" y="268" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×4</text>
      <g>
        <rect x="394" y="168" width="18" height="12" rx="2" fill="#FFFFFF" opacity="0.92" />
        <text x="403" y="177" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×5</text>
      </g>

      {/* TUG-21/22 -> VC-4 */}
      <path d="M 426 108 C 365 108, 360 162, 316 162" fill="none" stroke={stTug3.isActive ? RYOKU : INK} strokeWidth={stTug3.isActive ? 2.4 : 1.2} />
      <path d="M 426 228 C 365 228, 360 162, 316 162" fill="none" stroke={stTug3.isActive ? RYOKU : INK} strokeWidth={stTug3.isActive ? 2.4 : 1.2} />
      <text x="366" y="136" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>×21</text>
      <g>
        <rect x="339" y="191" width="44" height="13" rx="2" fill="#FFFFFF" opacity="0.92" />
        <text x="361" y="201" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight={700} fill={RYOKU}>×16/21</text>
      </g>

      {/* C-4 -> VC-4 */}
      <line x1="690" y1="168" x2="316" y2="168" stroke={INK} strokeWidth="1.2" />

      {/* C-31 -> VC-31 -> TU-31 -> VC-4 / AU-31 -> AUG */}
      <line x1="690" y1="294" x2="458" y2="294" stroke={INK} strokeWidth="1.2" />
      <line x1="398" y1="294" x2="318" y2="294" stroke={INK} strokeWidth="1.2" />
      <path d="M 258 294 C 215 294, 195 168, 160 168" fill="none" stroke={INK} strokeWidth="1.2" />
      <text x="216" y="242" fontSize="11" fontFamily="monospace" fill={INK_MUTED}>×4</text>
      <path d="M 398 286 C 384 286, 384 246, 376 246" fill="none" stroke={INK} strokeWidth="1.15" />
      <path d="M 332 246 C 322 246, 322 174, 316 174" fill="none" stroke={INK} strokeWidth="1.15" />
      <text x="322" y="218" fontSize="9.5" fontFamily="monospace" fill={INK_MUTED}>×4</text>

      {/* AU-4|VC-4 -> AUG -> STM-1 */}
      <line x1="208" y1="162" x2="160" y2="162" stroke={stVc4.isActive ? RYOKU : INK} strokeWidth={stVc4.isActive ? 2.5 : 1.4} />
      <line x1="108" y1="162" x2="80" y2="162" stroke={stStm1.isActive ? RYOKU : INK} strokeWidth={stStm1.isActive ? 2.5 : 1.4} markerEnd={`url(#rec-arr-${spec.id})`} />
      <text x="94" y="152" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>

      {/* STM-1 & AUG (left) */}
      <InteractiveNodeGroup nodeId="stm1" label="STM-1 (155,52 Мбит/с) и AUG" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stStm1.opacity}>
        {box(20, 145, 58, 34, 'STM-1', stStm1.stroke, stStm1.fill)}
        {box(108, 145, 52, 34, 'AUG', stStm1.stroke, stStm1.fill)}
        <NumberBadge x={49} y={142} n={5} active={stStm1.isActive || stStm1.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* AU-32 / AU-4|VC-4 / AU-31 */}
      {box(258, 19, 60, 34, 'AU-32')}
      {box(258, 277, 60, 34, 'AU-31')}
      {box(332, 68, 44, 28, 'TU-32')}
      {box(332, 232, 44, 28, 'TU-31')}
      <InteractiveNodeGroup nodeId="vc4" label="AU-4 / VC-4 (до 63 потоков E1)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stVc4.opacity}>
        {box(208, 145, 54, 34, 'AU-4', stVc4.stroke, stVc4.fill)}
        {box(262, 145, 54, 34, 'VC-4', stVc4.stroke, stVc4.fill)}
        <NumberBadge x={262} y={142} n={4} active={stVc4.isActive || stVc4.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* VC-32 / TUG-21 / TUG-22 / VC-31 */}
      {box(398, 19, 60, 34, 'VC-32')}
      {box(398, 277, 60, 34, 'VC-31')}
      <InteractiveNodeGroup nodeId="tug3" label="TUG-21 / TUG-3 (группы контейнеров)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTug3.opacity}>
        {box(426, 91, 62, 34, 'TUG-21', stTug3.stroke, stTug3.fill)}
        <NumberBadge x={457} y={88} n={3} active={stTug3.isActive || stTug3.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>
      <InteractiveNodeGroup nodeId="tug2" label="TUG-22 (×3 потока E1)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stTug2.opacity}>
        {box(426, 211, 62, 34, 'TUG-22', stTug2.stroke, stTug2.fill)}
        <NumberBadge x={457} y={208} n={2} active={stTug2.isActive || stTug2.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* TU/VC pairs */}
      {box(526, 71, 48, 34, 'TU-21')}
      {box(574, 71, 50, 34, 'VC-21')}
      {box(526, 111, 48, 34, 'TU-11')}
      {box(574, 111, 50, 34, 'VC-11')}
      <InteractiveNodeGroup nodeId="c12" label="C-12 → VC-12 → TU-12 (E1, 2048 кбит/с)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stC12.opacity}>
        {box(526, 193, 48, 34, 'TU-12', stC12.stroke, stC12.fill)}
        {box(574, 193, 50, 34, 'VC-12', stC12.stroke, stC12.fill)}
        {box(690, 193, 54, 34, 'C-12', AMBER, '#FFFBF2')}
        <NumberBadge x={717} y={190} n={1} active={stC12.isActive || stC12.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>
      {box(526, 233, 48, 34, 'TU-22')}
      {box(574, 233, 50, 34, 'VC-22')}

      {/* Rightmost Containers C-n with exact textbook bitrates */}
      {[
        { y: 19, c: 'C-32', rate: 'H22, 33 763 кбит/с' },
        { y: 71, c: 'C-21', rate: '6312 кбит/с' },
        { y: 111, c: 'C-11', rate: 'H11, 1544 кбит/с' },
        { y: 151, c: 'C-4', rate: 'H4, 139 264 кбит/с' },
        { y: 233, c: 'C-22', rate: '6312 кбит/с' },
        { y: 277, c: 'C-31', rate: 'H21, 34 368 кбит/с' },
      ].map((item) => (
        <g key={item.c}>
          {box(690, item.y, 54, 34, item.c)}
          <text x="752" y={item.y + 21} fontSize="10" fontFamily="monospace" fill={INK_MUTED}>
            {item.rate}
          </text>
        </g>
      ))}
      <text x="752" y="214" fontSize="10" fontFamily="monospace" fontWeight={700} fill={RYOKU}>
        H12, 2048 кбит/с
      </text>

      {layers.showLabels && (
        <text x="430" y="334" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 28. Обобщённая схема мультиплексирования SDH (потоки идут справа налево: от клиентских контейнеров C-n к STM-1)
        </text>
      )}
    </svg>
  );
}
