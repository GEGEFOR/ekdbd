import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RYOKU,
  SchematicDefs,
  SignalDot,
  nodeVisualState,
  viewBoxString,
} from './reconstructionShared';

/**
 * Faithful 4-row stacked reconstruction of PDF Fig. 75 (p. 112 / PDF p. 50):
 * «Варианты структурного построения оптической линии WDM».
 */
export function Fig75WdmLines({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
  speed,
  focusViewBox,
  activeGroupNodeIds,
  linkedNodeIds,
}: ReconstructionProps) {
  const n = (id: string) =>
    nodeVisualState(id, selectedNodeId, currentStep, activeGroupNodeIds, linkedNodeIds);

  const st1 = n('line-640');
  const st2 = n('line-600');
  const st3 = n('line-220');
  const st4 = n('line-120');

  const dur = `${(2.1 / speed).toFixed(2)}s`;

  const renderOmux = (x: number, y: number, stroke: string, fill: string) => (
    <g>
      <line x1={x - 24} y1={y + 14} x2={x} y2={y + 14} stroke={INK} strokeWidth="1.2" />
      <line x1={x - 24} y1={y + 38} x2={x} y2={y + 38} stroke={INK} strokeWidth="1.2" />
      <rect x={x} y={y} width={44} height={52} fill={fill} stroke={stroke} strokeWidth="1.4" />
      <rect x={x + 44} y={y} width={34} height={52} fill={fill} stroke={stroke} strokeWidth="1.4" />
      <polygon points={`${x + 44},${y} ${x + 78},${y + 26} ${x + 44},${y + 52}`} fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
      {!layers.hideTextQuiz && (
        <>
          <text x={x + 56} y={y + 30} textAnchor="middle" fontSize="11" fontWeight={700} fill={INK}>
            BA
          </text>
          <text x={x + 38} y={y + 67} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight={600} fill={INK}>
            OMUX
          </text>
        </>
      )}
    </g>
  );

  const renderDmux = (x: number, y: number, stroke: string, fill: string) => (
    <g>
      <rect x={x} y={y} width={34} height={52} fill={fill} stroke={stroke} strokeWidth="1.4" />
      <polygon points={`${x},${y} ${x + 34},${y + 26} ${x},${y + 52}`} fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
      <rect x={x + 34} y={y} width={44} height={52} fill={fill} stroke={stroke} strokeWidth="1.4" />
      <line x1={x + 78} y1={y + 14} x2={x + 102} y2={y + 14} stroke={INK} strokeWidth="1.2" />
      <line x1={x + 78} y1={y + 38} x2={x + 102} y2={y + 38} stroke={INK} strokeWidth="1.2" />
      {!layers.hideTextQuiz && (
        <>
          <text x={x + 12} y={y + 30} textAnchor="middle" fontSize="11" fontWeight={700} fill={INK}>
            PA
          </text>
          <text x={x + 38} y={y + 67} textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight={600} fill={INK}>
            DMUX
          </text>
        </>
      )}
    </g>
  );

  const renderLa = (x: number, y: number, stroke: string) => (
    <g>
      <polygon points={`${x},${y} ${x + 36},${y + 26} ${x},${y + 52}`} fill="#FFFFFF" stroke={stroke} strokeWidth="1.4" />
      {!layers.hideTextQuiz && (
        <text x={x + 13} y={y + 30} textAnchor="middle" fontSize="11" fontWeight={700} fill={INK}>
          LA
        </text>
      )}
    </g>
  );

  const renderSpanArrow = (x1: number, x2: number, y: number, text: string) => (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        stroke={INK}
        strokeWidth="1.1"
        markerStart={`url(#rec-arr-l-${spec.id})`}
        markerEnd={`url(#rec-arr-${spec.id})`}
      />
      <text x={(x1 + x2) / 2} y={y + 14} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight={600} fill={INK}>
        {text}
      </text>
    </g>
  );

  const x0 = 42;

  return (
    <svg
      viewBox={viewBoxString(focusViewBox, '0 0 820 460')}
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.title}
    >
      <SchematicDefs id={spec.id} />
      <defs>
        <marker id={`rec-arr-l-${spec.id}`} markerWidth="7" markerHeight="5" refX="1" refY="2.5" orient="auto">
          <polygon points="7 0, 0 2.5, 7 5" fill={INK} />
        </marker>
      </defs>

      <rect x="4" y="4" width="812" height="452" rx="10" fill="#FFFFFF" stroke="#E5E3DB" strokeWidth="1" />

      {/* ================================================================= */}
      {/* ROW 1: L-class — 640 km, 22 dB span, BA + 7×LA + PA               */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="line-640"
        label="Вариант 1: 640 км (BA + 7×LA + PA, пролёт 22 дБ)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={st1.opacity}
      >
        <line x1={x0 + 78} y1="42" x2="646" y2="42" stroke={st1.isActive || st1.isSelected ? RYOKU : INK} strokeWidth={st1.isActive ? 2.2 : 1.3} />
        {renderOmux(x0, 16, st1.stroke, st1.fill)}
        {[172, 240, 308, 376, 444, 512, 580].map((lx) => (
          <g key={`la1-${lx}`}>{renderLa(lx, 16, st1.stroke)}</g>
        ))}
        {renderDmux(646, 16, st1.stroke, st1.fill)}
        {!layers.hideTextQuiz && (
          <>
            <line x1={x0 + 82} y1="24" x2={168} y2="24" stroke={AMBER} strokeWidth="1.1" />
            <text x="145" y="19" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight={700} fill={AMBER}>
              22 дБ
            </text>
          </>
        )}
        {renderSpanArrow(x0 + 84, 640, 82, '640 км, 0,3 дБ/км')}
        <NumberBadge x={x0} y={16} n={1} active={st1.isActive || st1.isSelected} show={layers.showNumbers} />
        <SignalDot path={`M ${x0 + 78} 42 L 646 42`} active={st1.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="7×LA" />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* ROW 2: V-class — 600 km, 30 dB span, BA + 4×LA + PA + OB          */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="line-600"
        label="Вариант 2: 600 км (BA + 4×LA + PA, пролёт 30 дБ)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={st2.opacity}
      >
        <line x1={x0 + 78} y1="148" x2="646" y2="148" stroke={st2.isActive || st2.isSelected ? RYOKU : INK} strokeWidth={st2.isActive ? 2.2 : 1.3} />
        {renderOmux(x0, 122, st2.stroke, st2.fill)}
        {[178, 298, 418, 538].map((lx) => (
          <g key={`la2-${lx}`}>{renderLa(lx, 122, st2.stroke)}</g>
        ))}
        {renderDmux(646, 122, st2.stroke, st2.fill)}
        {!layers.hideTextQuiz && (
          <>
            <line x1={x0 + 82} y1="130" x2={174} y2="130" stroke={AMBER} strokeWidth="1.1" />
            <text x="148" y="125" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight={700} fill={AMBER}>
              30 дБ
            </text>
            {[148, 256, 376, 496, 610].map((ox) => (
              <text key={`ob2-${ox}`} x={ox} y="166" textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>
                ОВ
              </text>
            ))}
          </>
        )}
        {renderSpanArrow(x0 + 84, 640, 188, '600 км, 0,3 дБ/км')}
        <NumberBadge x={x0} y={122} n={2} active={st2.isActive || st2.isSelected} show={layers.showNumbers} />
        <SignalDot path={`M ${x0 + 78} 148 L 646 148`} active={st2.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="4×LA" />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* ROW 3: 220 km — 33 dB span, BA + 1×LA + PA + OB                   */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="line-220"
        label="Вариант 3: 220 км (BA + 1×LA + PA, пролёт 33 дБ)*"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={st3.opacity}
      >
        <line x1={x0 + 78} y1="254" x2="530" y2="254" stroke={st3.isActive || st3.isSelected ? RYOKU : INK} strokeWidth={st3.isActive ? 2.2 : 1.3} />
        {renderOmux(x0, 228, st3.stroke, st3.fill)}
        {renderLa(320, 228, st3.stroke)}
        {renderDmux(530, 228, st3.stroke, st3.fill)}
        {!layers.hideTextQuiz && (
          <>
            {renderSpanArrow(150, 290, 232, '')}
            <text x="220" y="227" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight={700} fill={AMBER}>
              33 дБ
            </text>
            <text x="220" y="272" textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>ОВ</text>
            <text x="444" y="272" textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>ОВ</text>
          </>
        )}
        {renderSpanArrow(x0 + 84, 524, 294, '220 км, 0,3 дБ/км*')}
        <NumberBadge x={x0} y={228} n={3} active={st3.isActive || st3.isSelected} show={layers.showNumbers} />
        <SignalDot path={`M ${x0 + 78} 254 L 530 254`} active={st3.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="1×LA" />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* ROW 4: 120 km — 36 dB span, BA + PA (no LA)                       */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="line-120"
        label="Вариант 4: 120 км (BA + PA без LA, пролёт 36 дБ)*"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={st4.opacity}
      >
        <line x1={x0 + 78} y1="360" x2="366" y2="360" stroke={st4.isActive || st4.isSelected ? RYOKU : INK} strokeWidth={st4.isActive ? 2.2 : 1.3} />
        {renderOmux(x0, 334, st4.stroke, st4.fill)}
        {renderDmux(366, 334, st4.stroke, st4.fill)}
        {!layers.hideTextQuiz && (
          <>
            {renderSpanArrow(152, 334, 338, '')}
            <text x="243" y="333" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight={700} fill={AMBER}>
              36 дБ
            </text>
            <text x="243" y="378" textAnchor="middle" fontSize="10.5" fill={INK_MUTED}>ОВ</text>
          </>
        )}
        {renderSpanArrow(x0 + 84, 360, 400, '120 км, 0,3 дБ/км*')}
        <NumberBadge x={x0} y={334} n={4} active={st4.isActive || st4.isSelected} show={layers.showNumbers} />
        <SignalDot path={`M ${x0 + 78} 360 L 366 360`} active={st4.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="ОВ" />
      </InteractiveNodeGroup>

      {layers.showLabels && (
        <text x="410" y="438" textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
          Рис. 75. Варианты структурного построения оптической линии WDM (*в тексте учебника для цепи U указаны 44 дБ и 160 км)
        </text>
      )}
    </svg>
  );
}
