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
  TEAL,
  nodeVisualState,
  viewBoxString,
} from './reconstructionShared';

/**
 * Faithful vector reconstruction of PDF Fig. 80 (p. 122 / PDF p. 60):
 * Complete ITU-T G.709 OTN multiplexing hierarchy (right-to-left: Client → OPU/ODTUG/ODU/OTU → OChr → OCG/OTM + OSC/OOS + legend).
 */
export function Fig80OtnMuxHierarchy({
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

  const stClient = n('otn-clients');
  const stOdu = n('otn-mux-tree');
  const stOtu = n('otn-otu');
  const stOchr = n('otn-ochr');
  const stOtm = n('otn-otm');
  const stOsc = n('otn-osc');

  const dur = `${(2.0 / speed).toFixed(2)}s`;

  const mapBox = (x: number, y: number, w: number, h: number, label: string, stroke = INK, fill = '#FFFFFF', fs = 10) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth="1.25" />
      {!layers.hideTextQuiz && (
        <text x={x + w / 2} y={y + h / 2 + 3.5} textAnchor="middle" fontSize={fs} fontWeight={600} fill={INK}>
          {label}
        </text>
      )}
    </g>
  );

  const muxBox = (x: number, y: number, w: number, h: number, label: string, stroke = INK, fill = '#FFFFFF', fs = 9.5) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" ry="6" fill={fill} stroke={stroke} strokeWidth="1.25" />
      {!layers.hideTextQuiz && (
        <text x={x + w / 2} y={y + h / 2 + 3.5} textAnchor="middle" fontSize={fs} fontWeight={600} fill={INK}>
          {label}
        </text>
      )}
    </g>
  );

  const ochrY = [64, 96, 128, 174, 206, 238];

  return (
    <svg
      viewBox={viewBoxString(focusViewBox, '0 0 920 356')}
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.title}
    >
      <SchematicDefs id={spec.id} />
      <rect x="4" y="4" width="912" height="348" rx="10" fill="#FFFFFF" stroke="#E5E3DB" strokeWidth="1" />

      {/* ================================================================= */}
      {/* 1. OTM / OCG INTERFACES (LEFT)                                    */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-otm"
        label="Оптические интерфейсы OTM-0.m, OTM-nr.m, OTM-n.m и группы OCG"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOtm.opacity}
      >
        {/* OTM-0.m dashed bypass paths */}
        <path
          d="M 88 29 L 194 29 L 194 140 L 236 140"
          fill="none"
          stroke={stOtm.isSelected ? INK : TEAL}
          strokeWidth="1.35"
          strokeDasharray="4 3"
          markerEnd={`url(#rec-arr-${spec.id})`}
        />
        <path
          d="M 194 76 L 236 76"
          fill="none"
          stroke={stOtm.isSelected ? INK : TEAL}
          strokeWidth="1.35"
          strokeDasharray="4 3"
        />

        {muxBox(24, 16, 64, 26, 'OTM-0.m', stOtm.stroke, stOtm.fill, 9.5)}

        {/* OTM-nr.m — OCG-nr.m */}
        <line x1="92" y1="108" x2="108" y2="108" stroke={INK} strokeWidth="1.2" />
        {muxBox(24, 95, 68, 26, 'OTM-nr.m', stOtm.stroke, stOtm.fill, 9.5)}
        {muxBox(108, 95, 66, 26, 'OCG-nr.m', stOtm.stroke, stOtm.fill, 9.5)}
        {!layers.hideTextQuiz && (
          <text x="116" y="88" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={INK_MUTED}>
            1 ≤ i+j+k ≤ n
          </text>
        )}

        {/* OTM-n.m — OCG-n.m */}
        <line x1="92" y1="218" x2="108" y2="218" stroke={INK} strokeWidth="1.2" />
        {muxBox(24, 205, 68, 26, 'OTM-n.m', stOtm.stroke, stOtm.fill, 9.5)}
        {muxBox(108, 205, 66, 26, 'OCG-n.m', stOtm.stroke, stOtm.fill, 9.5)}
        {!layers.hideTextQuiz && (
          <text x="116" y="198" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={INK_MUTED}>
            1 ≤ i+j+k ≤ n
          </text>
        )}

        {/* ×i, ×j, ×k fan-in lines */}
        <line x1="174" y1="108" x2="236" y2="76" stroke={INK} strokeWidth="1.15" />
        <line x1="174" y1="108" x2="236" y2="108" stroke={INK} strokeWidth="1.15" />
        <line x1="174" y1="108" x2="236" y2="140" stroke={INK} strokeWidth="1.15" />
        <text x="208" y="86" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×i</text>
        <text x="208" y="105" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×j</text>
        <text x="208" y="135" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×k</text>

        <line x1="174" y1="218" x2="236" y2="186" stroke={INK} strokeWidth="1.15" />
        <line x1="174" y1="218" x2="236" y2="218" stroke={INK} strokeWidth="1.15" />
        <line x1="174" y1="218" x2="236" y2="250" stroke={INK} strokeWidth="1.15" />
        <text x="208" y="196" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×i</text>
        <text x="208" y="215" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×j</text>
        <text x="208" y="245" fontSize="9" fontFamily="monospace" fill={INK_MUTED}>×k</text>

        <NumberBadge x={26} y={92} n={5} active={stOtm.isActive || stOtm.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 2. SIX OChr PAIRS (MIDDLE-LEFT)                                   */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-ochr"
        label="Оптические каналы OChr (6 пар с коммутацией на OTU1/2/3)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOchr.opacity}
      >
        {ochrY.map((y, idx) => (
          <g key={`ochr-${idx}`}>
            {mapBox(236, y, 42, 24, 'OChr', stOchr.stroke, stOchr.fill, 9.5)}
            <line x1="278" y1={y + 12} x2="292" y2={y + 12} stroke={INK} strokeWidth="1.1" />
            {mapBox(292, y, 42, 24, 'OChr', stOchr.stroke, stOchr.fill, 9.5)}
            <text x="285" y={y - 2} textAnchor="middle" fontSize="8" fontFamily="monospace" fill={INK_MUTED}>×1</text>
          </g>
        ))}

        {/* Cross-connections between OChr pairs and OTU3/2/1 */}
        <line x1="334" y1="76" x2="366" y2="92" stroke={INK} strokeWidth="1" />
        <line x1="334" y1="108" x2="366" y2="146" stroke={INK} strokeWidth="1" />
        <line x1="334" y1="140" x2="366" y2="206" stroke={INK} strokeWidth="1" />
        <line x1="334" y1="186" x2="366" y2="96" stroke={INK} strokeWidth="1" />
        <line x1="334" y1="218" x2="366" y2="152" stroke={INK} strokeWidth="1" />
        <line x1="334" y1="250" x2="366" y2="210" stroke={INK} strokeWidth="1" />

        <NumberBadge x={236} y={62} n={4} active={stOchr.isActive || stOchr.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 3. OTU3[V] / OTU2[V] / OTU1[V]                                    */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-otu"
        label="Линейные транспортные блоки OTU3[V], OTU2[V], OTU1[V]"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOtu.opacity}
      >
        {mapBox(366, 80, 56, 26, 'OTU3[V]', stOtu.stroke, stOtu.fill, 9.5)}
        {mapBox(366, 136, 56, 26, 'OTU2[V]', stOtu.stroke, stOtu.fill, 9.5)}
        {mapBox(366, 194, 56, 26, 'OTU1[V]', stOtu.stroke, stOtu.fill, 9.5)}
        <text x="427" y="76" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>
        <text x="427" y="132" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>
        <text x="427" y="190" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>
        <NumberBadge x={366} y={76} n={3} active={stOtu.isActive || stOtu.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 4. ODU / OPU / ODTUG MULTIPLEXING TREE (RIGHT-TO-LEFT)            */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-mux-tree"
        label="Дерево мультиплексирования OPU1 → ODTUG2 → OPU2 → ODTUG3 → OPU3 → ODU3"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOdu.opacity}
      >
        {/* Top branch: ODU3 — OPU3 */}
        <line x1="422" y1="93" x2="438" y2="93" stroke={INK} strokeWidth="1.2" />
        {mapBox(438, 80, 48, 26, 'ODU3', stOdu.stroke, stOdu.fill, 9.5)}
        <line x1="486" y1="93" x2="500" y2="93" stroke={INK} strokeWidth="1.2" />
        {mapBox(500, 80, 48, 26, 'OPU3', stOdu.stroke, stOdu.fill, 9.5)}

        {/* ODTUG3 (rounded mux) */}
        <path d="M 564 114 L 564 93 L 548 93" fill="none" stroke={INK} strokeWidth="1.2" />
        {muxBox(540, 114, 58, 26, 'ODTUG3', stOdu.stroke, stOdu.fill, 9.2)}
        <text x="548" y="110" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>

        {/* ×16 direct bypass from OPU1 to ODTUG3 */}
        <path d="M 792 206 L 792 124 L 598 124" fill="none" stroke={AMBER} strokeWidth="1.2" markerEnd={`url(#rec-arr-a-${spec.id})`} />
        <text x="614" y="118" fontSize="9" fontFamily="monospace" fontWeight={700} fill={AMBER}>×16</text>

        {/* Middle branch: OPU2 (mapping) — OPU2 (mux) → OTU2[V] & ODTUG3 */}
        <line x1="422" y1="149" x2="594" y2="149" stroke={INK} strokeWidth="1.2" />
        {mapBox(594, 136, 48, 26, 'OPU2', stOdu.stroke, stOdu.fill, 9.5)}
        <line x1="642" y1="149" x2="656" y2="149" stroke={INK} strokeWidth="1.2" />
        {mapBox(656, 136, 48, 26, 'OPU2', stOdu.stroke, stOdu.fill, 9.5)}
        <path d="M 618 136 L 618 128 L 598 128" fill="none" stroke={INK} strokeWidth="1.15" />
        <text x="606" y="132" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×4</text>

        {/* ODTUG2 (rounded mux) */}
        <path d="M 718 172 L 718 149 L 704 149" fill="none" stroke={INK} strokeWidth="1.2" />
        {muxBox(694, 172, 58, 26, 'ODTUG2', stOdu.stroke, stOdu.fill, 9.2)}
        <text x="702" y="168" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>

        {/* OPU1 — OPU1 → OTU1[V] & ODTUG2 (×4) */}
        <line x1="422" y1="207" x2="762" y2="207" stroke={INK} strokeWidth="1.2" />
        {mapBox(762, 194, 48, 26, 'OPU1', stOdu.stroke, stOdu.fill, 9.5)}
        <line x1="810" y1="207" x2="824" y2="207" stroke={INK} strokeWidth="1.2" />
        {mapBox(824, 194, 48, 26, 'OPU1', stOdu.stroke, stOdu.fill, 9.5)}
        <path d="M 784 194 L 784 185 L 752 185" fill="none" stroke={RYOKU} strokeWidth="1.3" />
        <text x="760" y="180" fontSize="9" fontFamily="monospace" fontWeight={700} fill={RYOKU}>×4</text>

        <NumberBadge x={542} y={114} n={2} active={stOdu.isActive || stOdu.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 5. CLIENT SIGNAL INPUTS (3 entry points)                          */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-clients"
        label="Клиентские сигналы (на входах OPU3, OPU2, OPU1)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stClient.opacity}
      >
        {/* Client -> OPU3 */}
        <line x1="636" y1="90" x2="548" y2="90" stroke={stClient.isActive ? RYOKU : INK} strokeWidth={stClient.isActive ? 2.2 : 1.2} markerEnd={`url(#rec-arr-${spec.id})`} />
        {!layers.hideTextQuiz && <text x="594" y="83" textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>Client signal</text>}

        {/* Client -> OPU2 */}
        <line x1="782" y1="146" x2="704" y2="146" stroke={stClient.isActive ? RYOKU : INK} strokeWidth={stClient.isActive ? 2.2 : 1.2} markerEnd={`url(#rec-arr-${spec.id})`} />
        {!layers.hideTextQuiz && <text x="744" y="139" textAnchor="middle" fontSize="9.5" fill={INK_MUTED}>Client signal</text>}

        {/* Client -> OPU1 */}
        <line x1="904" y1="207" x2="872" y2="207" stroke={stClient.isActive ? RYOKU : INK} strokeWidth={stClient.isActive ? 2.2 : 1.2} markerEnd={`url(#rec-arr-${spec.id})`} />
        {!layers.hideTextQuiz && (
          <text x="894" y="182" textAnchor="middle" fontSize="9" fill={INK_MUTED} transform="rotate(90 894 182)">
            Client signal
          </text>
        )}
        <NumberBadge x={852} y={194} n={1} active={stClient.isActive || stClient.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 6. OSC / OOS SUPERVISORY CHANNEL (BOTTOM LEFT)                    */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="otn-osc"
        label="Оптический служебный канал OSC / OOS (OTS, OMS, OCh, COMMS)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOsc.opacity}
      >
        <path d="M 280 294 L 94 294 L 94 231" fill="none" stroke={stOsc.isSelected ? INK : INDIGO} strokeWidth="1.3" markerEnd={`url(#rec-arr-i-${spec.id})`} />
        {mapBox(280, 281, 44, 26, 'OSC', stOsc.stroke, stOsc.fill, 10)}
        <line x1="324" y1="294" x2="340" y2="294" stroke={INK} strokeWidth="1.2" />
        {mapBox(340, 281, 44, 26, 'OOS', stOsc.stroke, stOsc.fill, 10)}
        <text x="332" y="276" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill={INK_MUTED}>×1</text>
        {!layers.hideTextQuiz && (
          <>
            <text x="418" y="290" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>OTS, OMS,</text>
            <text x="418" y="303" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>OCh, COMMS</text>
          </>
        )}
        <NumberBadge x={280} y={281} n={6} active={stOsc.isActive || stOsc.isSelected} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 7. ORIGINAL SYMBOL LEGEND (BOTTOM CENTER-RIGHT)                   */}
      {/* ================================================================= */}
      <g>
        <rect x="518" y="246" width="44" height="24" rx="6" ry="6" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />
        <text x="572" y="262" fontSize="10.5" fill={INK}>Multiplexing (мультиплексирование)</text>

        <rect x="518" y="280" width="44" height="24" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />
        <text x="572" y="296" fontSize="10.5" fill={INK}>Mapping (отображение/упаковка)</text>
      </g>

      {/* Moving signal dots */}
      <SignalDot path="M 872 207 L 762 207" active={stClient.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="C" />
      <SignalDot path="M 784 194 L 784 185 L 656 149 L 422 149" active={stOdu.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="×4" />
      <SignalDot path="M 366 149 L 236 108 L 108 108 L 24 108" active={stOchr.isActive || stOtm.isActive} staticMode={layers.staticMode} dur={dur} color={TEAL} label="λ" />
      <SignalDot path="M 340 294 L 94 294 L 94 231" active={stOsc.isActive} staticMode={layers.staticMode} dur={dur} color={INDIGO} label="OSC" />

      {layers.showLabels && (
        <text x="460" y="336" textAnchor="middle" fontSize="11" fontStyle="italic" fill={INK_MUTED}>
          Рис. 80. Схема мультиплексирования OTN (ITU-T G.709): справа налево от клиентов к многоволновым интерфейсам OTM-n.m
        </text>
      )}
    </svg>
  );
}
