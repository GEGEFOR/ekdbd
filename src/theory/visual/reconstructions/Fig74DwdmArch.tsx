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
  SignalDot,
  edgeVisualState,
  nodeVisualState,
  viewBoxString,
} from './reconstructionShared';

/**
 * High-fidelity interactive reconstruction of PDF Fig. 74 (p. 109 / PDF p. 47):
 * «Общая архитектура DWDM системы».
 * Preserves the exact textbook composition:
 * - 3 client stacks (GE, ATM, SDH) → OEO transponders (with «ITE-T передатчик» typo faithfully marked)
 * - Yellow trapezoidal OM & OD
 * - Blue fiber backbone: OM → OA → OADM → OA → DCU → OD
 * - All 6 genuine cropped instrument captures (2 eye diagrams above DCU, 4 spectra below)
 *   connected by red measurement arrows to the exact tap points of the original illustration.
 */
export function Fig74DwdmArch({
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
  const e = (id: string) => edgeVisualState(id, currentStep);

  const stTx = n('tx-clients');
  const stOeoTx = n('tx-oeo');
  const stOm = n('om');
  const stOa1 = n('oa1');
  const stOadm = n('oadm');
  const stOa2 = n('oa2');
  const stDcu = n('dcu');
  const stOd = n('od');
  const stOeoRx = n('rx-oeo');
  const stRx = n('rx-clients');
  const stEyePre = n('eye-pre');
  const stEyePost = n('eye-post');
  const stSpec1 = n('spec-1');
  const stSpec2 = n('spec-2');
  const stSpec3 = n('spec-3');
  const stSpec4 = n('spec-4');

  const eTx = e('e-tx-oeo');
  const eOeoOm = e('e-oeo-om');
  const eOmOa1 = e('e-om-oa1');
  const eOa1Oadm = e('e-oa1-oadm');
  const eOadmOa2 = e('e-oadm-oa2');
  const eOa2Dcu = e('e-oa2-dcu');
  const eDcuOd = e('e-dcu-od');
  const eOdRx = e('e-od-rx');

  const dur = `${(1.85 / speed).toFixed(2)}s`;
  const FIBER = '#2563A8';
  const CALLOUT = '#C83B4A';
  const YELLOW_OM = '#F1EE3D';
  const CYAN_DCU = '#57C4F0';
  const OA_FILL = '#DFDCE8';

  const rowYs = [212, 266, 356];
  const clientLabels = ['GE', 'ATM', 'SDH'];

  const drawCalloutArrow = (x1: number, y1: number, x2: number, y2: number, dashed = false) => (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={CALLOUT}
      strokeWidth={1.35}
      strokeDasharray={dashed ? '4 2.5' : undefined}
      markerEnd={`url(#rec-arr-r-${spec.id})`}
    />
  );

  return (
    <svg
      viewBox={viewBoxString(focusViewBox, '0 0 920 660')}
      className="h-auto w-full select-none"
      role="img"
      aria-label={spec.title}
    >
      <SchematicDefs id={spec.id} />
      <defs>
        <marker
          id={`rec-arr-r-${spec.id}`}
          markerWidth="7"
          markerHeight="5.5"
          refX="6"
          refY="2.75"
          orient="auto"
        >
          <polygon points="0 0, 7 2.75, 0 5.5" fill={CALLOUT} />
        </marker>
        <marker
          id={`rec-arr-b-${spec.id}`}
          markerWidth="7"
          markerHeight="5.5"
          refX="6"
          refY="2.75"
          orient="auto"
        >
          <polygon points="0 0, 7 2.75, 0 5.5" fill={FIBER} />
        </marker>
      </defs>

      {/* Subtle architectural frame */}
      <rect x="4" y="4" width="912" height="652" rx="10" fill="#FFFFFF" stroke="#E5E3DB" strokeWidth="1" />

      {/* ================================================================= */}
      {/* TOP LABELS & RED CALLOUT ARROWS (mirroring PDF Fig. 74 verbatim)  */}
      {/* ================================================================= */}
      {layers.showLabels && !layers.hideTextQuiz && (
        <g pointerEvents="none">
          <text x="92" y="152" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>
            ITE-T*
          </text>
          <text x="92" y="168" textAnchor="middle" fontSize="13" fill={INK}>
            передатчик
          </text>
          {drawCalloutArrow(72, 175, 42, 224)}

          <text x="276" y="146" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>
            Оптический
          </text>
          <text x="276" y="162" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>
            мультиплексор
          </text>
          {drawCalloutArrow(298, 168, 286, 204)}

          <text x="415" y="218" textAnchor="middle" fontSize="13" fontWeight={600} fill={INK}>
            OM
          </text>
          <text x="415" y="234" textAnchor="middle" fontSize="12.5" fill={INK}>
            ввода/вывода
          </text>
          {drawCalloutArrow(415, 240, 415, 276)}

          <text x="349" y="392" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>
            Оптический
          </text>
          <text x="349" y="408" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>
            усилитель
          </text>
          {drawCalloutArrow(344, 376, 326, 320)}

          <text x="720" y="468" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>
            Компенсатор
          </text>
          <text x="720" y="484" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>
            хроматической
          </text>
          <text x="720" y="500" textAnchor="middle" fontSize="12.5" fontWeight={600} fill={INK}>
            дисперсии
          </text>
          {drawCalloutArrow(712, 450, 576, 320)}

          <text x="108" y="329" textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>
            Транспондеры
          </text>
          {drawCalloutArrow(126, 314, 152, 296)}
          {drawCalloutArrow(126, 336, 152, 353)}

          <text x="814" y="321" textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>
            Принимающие
          </text>
          <text x="814" y="335" textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK}>
            транспондеры
          </text>
          {drawCalloutArrow(784, 309, 764, 296)}
          {drawCalloutArrow(784, 340, 764, 353)}
        </g>
      )}

      {/* ================================================================= */}
      {/* TAP ARROWS TO 2 TOP EYE DIAGRAMS & 4 BOTTOM SPECTRUM ANALYZERS    */}
      {/* ================================================================= */}
      {/* Eye 1 tap: from line between 2nd OA and DCU -> up to left eye screen */}
      {drawCalloutArrow(524, 294, 524, 144, true)}
      {/* Eye 2 tap: from line between DCU and OD -> up to right eye screen */}
      {drawCalloutArrow(618, 294, 618, 144, true)}

      {/* Spectrum 1 tap: between SDH and OEO -> down */}
      {drawCalloutArrow(108, 370, 108, 424, true)}
      {/* Spectrum 2 tap: between OEO (SDH) and OM -> down */}
      {drawCalloutArrow(216, 370, 216, 424, true)}
      {/* Spectrum 3 tap: between OADM and 2nd OA -> down */}
      {drawCalloutArrow(462, 298, 462, 424, true)}
      {/* Spectrum 4 tap: between 2nd OA and DCU -> down */}
      {drawCalloutArrow(524, 298, 524, 424, true)}

      {/* ================================================================= */}
      {/* SIGNAL CONNECTIONS (Client → OEO → OM → OA → OADM → OA → DCU → OD) */}
      {/* ================================================================= */}
      {rowYs.map((y, idx) => (
        <g key={`tx-wire-${idx}`}>
          <line
            x1={84}
            y1={y + 14}
            x2={128}
            y2={y + 14}
            stroke={eTx.isActive ? RYOKU : FIBER}
            strokeWidth={eTx.isActive ? 2.5 : 1.7}
            markerEnd={layers.showDirections ? `url(#rec-arr-b-${spec.id})` : undefined}
          />
          <line
            x1={194}
            y1={y + 14}
            x2={236}
            y2={y + 14}
            stroke={eOeoOm.isActive ? RYOKU : FIBER}
            strokeWidth={eOeoOm.isActive ? 2.6 : 1.7}
            strokeDasharray="4 2.5"
            markerEnd={layers.showDirections ? `url(#rec-arr-b-${spec.id})` : undefined}
          />
        </g>
      ))}

      {/* Main blue DWDM backbone */}
      <line
        x1={296}
        y1={298}
        x2={316}
        y2={298}
        stroke={eOmOa1.isActive ? RYOKU : FIBER}
        strokeWidth={eOmOa1.isActive ? 4.5 : 3.4}
      />
      <line
        x1={356}
        y1={298}
        x2={382}
        y2={298}
        stroke={eOa1Oadm.isActive ? RYOKU : FIBER}
        strokeWidth={eOa1Oadm.isActive ? 4.5 : 3.4}
      />
      <line
        x1={448}
        y1={298}
        x2={474}
        y2={298}
        stroke={eOadmOa2.isActive ? RYOKU : FIBER}
        strokeWidth={eOadmOa2.isActive ? 4.5 : 3.4}
      />
      <line
        x1={514}
        y1={298}
        x2={546}
        y2={298}
        stroke={eOa2Dcu.isActive ? RYOKU : FIBER}
        strokeWidth={eOa2Dcu.isActive ? 4.5 : 3.4}
      />
      <line
        x1={598}
        y1={298}
        x2={636}
        y2={298}
        stroke={eDcuOd.isActive ? RYOKU : FIBER}
        strokeWidth={eDcuOd.isActive ? 4.5 : 3.4}
      />

      {/* Receiver output branches */}
      {rowYs.map((y, idx) => (
        <g key={`rx-wire-${idx}`}>
          <line
            x1={694}
            y1={y + 14}
            x2={730}
            y2={y + 14}
            stroke={eOdRx.isActive ? RYOKU : FIBER}
            strokeWidth={eOdRx.isActive ? 2.6 : 1.7}
            strokeDasharray="4 2.5"
            markerEnd={layers.showDirections ? `url(#rec-arr-b-${spec.id})` : undefined}
          />
          <line
            x1={794}
            y1={y + 14}
            x2={832}
            y2={y + 14}
            stroke={eOdRx.isActive ? RYOKU : FIBER}
            strokeWidth={eOdRx.isActive ? 2.5 : 1.7}
            markerEnd={layers.showDirections ? `url(#rec-arr-b-${spec.id})` : undefined}
          />
        </g>
      ))}

      {/* ================================================================= */}
      {/* 2 TOP EYE-DIAGRAM OSCILLOSCOPE CAPTURES (EXACT PDF CROPS)         */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="eye-pre"
        label="Глаз-диаграмма до DCU (с дисперсионным джиттером)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stEyePre.opacity}
      >
        <rect
          x="442"
          y="16"
          width="112"
          height="124"
          rx="4"
          fill="#FFFFFF"
          stroke={stEyePre.isSelected ? INK : stEyePre.isLinked ? AMBER : '#8B908D'}
          strokeWidth={stEyePre.isSelected ? 3 : stEyePre.isLinked ? 2.6 : 1.4}
        />
        <image
          href="/assets/pdf-diagrams/fig-74-eye-pre.jpg"
          x="445"
          y="19"
          width="106"
          height="118"
          preserveAspectRatio="xMidYMid meet"
        />
        {layers.showLabels && !layers.hideTextQuiz && (
          <g>
            <rect x="454" y="146" width="52" height="14" rx="3" fill="#FFFFFF" opacity="0.92" />
            <text x="480" y="156.5" textAnchor="middle" fontSize="9.5" fontWeight={600} fill={RED}>
              До DCU
            </text>
          </g>
        )}
        <NumberBadge x={442} y={16} n={11} active={stEyePre.isActive || stEyePre.isSelected || stEyePre.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup
        nodeId="eye-post"
        label="Глаз-диаграмма после DCU (чистый раскрытый «глаз»)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stEyePost.opacity}
      >
        <rect
          x="582"
          y="16"
          width="112"
          height="124"
          rx="4"
          fill="#FFFFFF"
          stroke={stEyePost.isSelected ? INK : stEyePost.isLinked ? AMBER : '#8B908D'}
          strokeWidth={stEyePost.isSelected ? 3 : stEyePost.isLinked ? 2.6 : 1.4}
        />
        <image
          href="/assets/pdf-diagrams/fig-74-eye-post.jpg"
          x="585"
          y="19"
          width="106"
          height="118"
          preserveAspectRatio="xMidYMid meet"
        />
        {layers.showLabels && !layers.hideTextQuiz && (
          <g>
            <rect x="626" y="146" width="64" height="14" rx="3" fill="#FFFFFF" opacity="0.92" />
            <text x="658" y="156.5" textAnchor="middle" fontSize="9.5" fontWeight={600} fill={RYOKU}>
              После DCU
            </text>
          </g>
        )}
        <NumberBadge x={694} y={16} n={12} active={stEyePost.isActive || stEyePost.isSelected || stEyePost.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* LEFT CLIENT SIGNALS (GE, ATM, SDH) & TX TRANSPONDERS (OEO)        */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="tx-clients"
        label="Клиентские сигналы на передаче: GE, ATM, SDH (подпись «ITE-T»)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stTx.opacity}
      >
        {rowYs.map((y, idx) => (
          <g key={`cl-tx-${idx}`}>
            <rect
              x="24"
              y={y}
              width="60"
              height="28"
              fill={stTx.isSelected ? '#E4EFEA' : '#FFFFFF'}
              stroke={stTx.stroke}
              strokeWidth={stTx.strokeWidth}
            />
            {!layers.hideTextQuiz && (
              <text x="54" y={y + 19} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>
                {clientLabels[idx]}
              </text>
            )}
          </g>
        ))}
        <NumberBadge x={24} y={212} n={1} active={stTx.isActive || stTx.isSelected || stTx.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup
        nodeId="tx-oeo"
        label="Передающие транспондеры OEO (стабилизация λ по сетке ITU-T G.694.1)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOeoTx.opacity}
      >
        {rowYs.map((y, idx) => (
          <g key={`oeo-tx-${idx}`}>
            <rect
              x="130"
              y={y}
              width="64"
              height="28"
              fill={stOeoTx.isSelected ? '#E4EFEA' : '#FFFFFF'}
              stroke={stOeoTx.stroke}
              strokeWidth={stOeoTx.strokeWidth}
            />
            {!layers.hideTextQuiz && (
              <text x="162" y={y + 19} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>
                OEO
              </text>
            )}
          </g>
        ))}
        <NumberBadge x={130} y={212} n={2} active={stOeoTx.isActive || stOeoTx.isSelected || stOeoTx.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* OM (YELLOW TRAPEZOID)                                             */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="om"
        label="Оптический мультиплексор OM"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOm.opacity}
      >
        <polygon
          points="238,196 296,216 296,380 238,402"
          fill={stOm.isLinked ? '#FEF3DC' : YELLOW_OM}
          stroke={stOm.isSelected ? INK : stOm.isLinked ? AMBER : stOm.isActive ? RYOKU : INK}
          strokeWidth={stOm.isSelected ? 2.8 : stOm.isActive || stOm.isLinked ? 2.3 : 1.7}
        />
        {!layers.hideTextQuiz && (
          <text x="267" y="304" textAnchor="middle" fontSize="17" fontWeight={700} fill={INK}>
            OM
          </text>
        )}
        <NumberBadge x={238} y={198} n={3} active={stOm.isActive || stOm.isSelected || stOm.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* OA #1 (BOOSTER / OPTICAL AMPLIFIER)                               */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="oa1"
        label="Оптический усилитель OA (выходной/бустер)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOa1.opacity}
      >
        <polygon
          points="316,276 356,298 316,320"
          fill={stOa1.isSelected ? '#E4EFEA' : stOa1.isLinked ? '#FEF3DC' : OA_FILL}
          stroke={stOa1.isSelected ? INK : stOa1.isLinked ? AMBER : '#C84B58'}
          strokeWidth={stOa1.isSelected ? 2.8 : 1.8}
        />
        {!layers.hideTextQuiz && (
          <text x="329" y="303" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>
            OA
          </text>
        )}
        <NumberBadge x={316} y={272} n={4} active={stOa1.isActive || stOa1.isSelected || stOa1.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* OADM (OPTICAL ADD/DROP MULTIPLEXER)                               */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="oadm"
        label="Оптический мультиплексор ввода/вывода OADM"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOadm.opacity}
      >
        <rect
          x="382"
          y="280"
          width="66"
          height="36"
          fill={stOadm.fill}
          stroke={stOadm.stroke}
          strokeWidth={stOadm.strokeWidth}
        />
        {!layers.hideTextQuiz && (
          <text x="415" y="303" textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INK}>
            OADM
          </text>
        )}
        <NumberBadge x={382} y={280} n={5} active={stOadm.isActive || stOadm.isSelected || stOadm.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* OA #2 (INLINE / PRE-DCU AMPLIFIER)                                */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="oa2"
        label="Линейный оптический усилитель OA (перед DCU)"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOa2.opacity}
      >
        <polygon
          points="474,276 514,298 474,320"
          fill={stOa2.isSelected ? '#E4EFEA' : stOa2.isLinked ? '#FEF3DC' : OA_FILL}
          stroke={stOa2.isSelected ? INK : stOa2.isLinked ? AMBER : '#C84B58'}
          strokeWidth={stOa2.isSelected ? 2.8 : 1.8}
        />
        {!layers.hideTextQuiz && (
          <text x="487" y="303" textAnchor="middle" fontSize="12" fontWeight={700} fill={INK}>
            OA
          </text>
        )}
        <NumberBadge x={474} y={272} n={6} active={stOa2.isActive || stOa2.isSelected || stOa2.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* DCU (CHROMATIC DISPERSION COMPENSATOR — CYAN BOX)                 */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="dcu"
        label="Компенсатор хроматической дисперсии DCU"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stDcu.opacity}
      >
        <rect
          x="546"
          y="280"
          width="52"
          height="36"
          rx="2"
          fill={stDcu.isLinked ? '#FEF3DC' : CYAN_DCU}
          stroke={stDcu.isSelected ? INK : stDcu.isLinked ? AMBER : stDcu.isActive ? RYOKU : '#0B6B91'}
          strokeWidth={stDcu.isSelected ? 2.8 : stDcu.isActive || stDcu.isLinked ? 2.3 : 1.6}
        />
        {!layers.hideTextQuiz && (
          <text x="572" y="303" textAnchor="middle" fontSize="13.5" fontWeight={700} fill={INK}>
            DCU
          </text>
        )}
        <NumberBadge x={546} y={280} n={7} active={stDcu.isActive || stDcu.isSelected || stDcu.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* OD (YELLOW TRAPEZOID)                                             */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="od"
        label="Оптический демультиплексор OD"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOd.opacity}
      >
        <polygon
          points="636,216 694,196 694,402 636,380"
          fill={stOd.isLinked ? '#FEF3DC' : YELLOW_OM}
          stroke={stOd.isSelected ? INK : stOd.isLinked ? AMBER : stOd.isActive ? RYOKU : INK}
          strokeWidth={stOd.isSelected ? 2.8 : stOd.isActive || stOd.isLinked ? 2.3 : 1.7}
        />
        {!layers.hideTextQuiz && (
          <text x="665" y="304" textAnchor="middle" fontSize="17" fontWeight={700} fill={INK}>
            OD
          </text>
        )}
        <NumberBadge x={694} y={198} n={8} active={stOd.isActive || stOd.isSelected || stOd.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* RECEIVING TRANSPONDERS (OEO) & CLIENTS (GE, ATM, SDH)             */}
      {/* ================================================================= */}
      <InteractiveNodeGroup
        nodeId="rx-oeo"
        label="Принимающие транспондеры OEO"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stOeoRx.opacity}
      >
        {rowYs.map((y, idx) => (
          <g key={`oeo-rx-${idx}`}>
            <rect
              x="730"
              y={y}
              width="64"
              height="28"
              fill={stOeoRx.isSelected ? '#E4EFEA' : '#FFFFFF'}
              stroke={stOeoRx.stroke}
              strokeWidth={stOeoRx.strokeWidth}
            />
            {!layers.hideTextQuiz && (
              <text x="762" y={y + 19} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>
                OEO
              </text>
            )}
          </g>
        ))}
        <NumberBadge x={794} y={212} n={9} active={stOeoRx.isActive || stOeoRx.isSelected || stOeoRx.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      <InteractiveNodeGroup
        nodeId="rx-clients"
        label="Выходные клиентские сигналы: GE, ATM, SDH"
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        opacity={stRx.opacity}
      >
        {rowYs.map((y, idx) => (
          <g key={`cl-rx-${idx}`}>
            <rect
              x="834"
              y={y}
              width="60"
              height="28"
              fill={stRx.isSelected ? '#E4EFEA' : '#FFFFFF'}
              stroke={stRx.stroke}
              strokeWidth={stRx.strokeWidth}
            />
            {!layers.hideTextQuiz && (
              <text x="864" y={y + 19} textAnchor="middle" fontSize="13.5" fontWeight={600} fill={INK}>
                {clientLabels[idx]}
              </text>
            )}
          </g>
        ))}
        <NumberBadge x={894} y={212} n={10} active={stRx.isActive || stRx.isSelected || stRx.isLinked} show={layers.showNumbers} />
      </InteractiveNodeGroup>

      {/* ================================================================= */}
      {/* 4 BOTTOM OPTICAL SPECTRUM ANALYZER CAPTURES (EXACT PDF CROPS)     */}
      {/* ================================================================= */}
      {[
        {
          id: 'spec-1',
          n: 13,
          x: 24,
          w: 146,
          img: '/assets/pdf-diagrams/fig-74-spec-1.jpg',
          cap: 'Широкий спектр (до OEO)',
          st: stSpec1,
          label: 'Спектр 1: широкий сигнал клиентского передатчика до OEO',
        },
        {
          id: 'spec-2',
          n: 14,
          x: 184,
          w: 146,
          img: '/assets/pdf-diagrams/fig-74-spec-2.jpg',
          cap: 'Узкий лазер λ (после OEO)',
          st: stSpec2,
          label: 'Спектр 2: стабилизированная несущая DWDM после OEO',
        },
        {
          id: 'spec-3',
          n: 15,
          x: 344,
          w: 138,
          img: '/assets/pdf-diagrams/fig-74-spec-3.jpg',
          cap: 'Гребёнка DWDM (до OA)',
          st: stSpec3,
          label: 'Спектр 3: ослабленная гребёнка каналов до второго OA',
        },
        {
          id: 'spec-4',
          n: 16,
          x: 496,
          w: 138,
          img: '/assets/pdf-diagrams/fig-74-spec-4.jpg',
          cap: 'Гребёнка DWDM (после OA)',
          st: stSpec4,
          label: 'Спектр 4: усиленная гребёнка каналов после второго OA',
        },
      ].map((sp) => (
        <InteractiveNodeGroup
          key={sp.id}
          nodeId={sp.id}
          label={sp.label}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          opacity={sp.st.opacity}
        >
          <rect
            x={sp.x}
            y="428"
            width={sp.w}
            height="156"
            rx="4"
            fill="#FFFFFF"
            stroke={sp.st.isSelected ? INK : sp.st.isLinked ? AMBER : '#8B908D'}
            strokeWidth={sp.st.isSelected ? 3 : sp.st.isLinked ? 2.6 : 1.4}
          />
          <image
            href={sp.img}
            x={sp.x + 3}
            y="431"
            width={sp.w - 6}
            height="150"
            preserveAspectRatio="xMidYMid meet"
          />
          {layers.showLabels && !layers.hideTextQuiz && (
            <text
              x={sp.x + sp.w / 2}
              y="601"
              textAnchor="middle"
              fontSize="10"
              fontWeight={600}
              fill={INK_MUTED}
            >
              {sp.cap}
            </text>
          )}
          <NumberBadge
            x={sp.x + 4}
            y={428}
            n={sp.n}
            active={sp.st.isActive || sp.st.isSelected || sp.st.isLinked}
            show={layers.showNumbers}
          />
        </InteractiveNodeGroup>
      ))}

      {/* Moving optical signal animations along active edges */}
      <SignalDot path="M 84 226 L 128 226" active={eTx.isActive} staticMode={layers.staticMode} dur={dur} color={FIBER} label="GE" />
      <SignalDot path="M 84 280 L 128 280" active={eTx.isActive} staticMode={layers.staticMode} dur={dur} color={FIBER} label="ATM" />
      <SignalDot path="M 84 370 L 128 370" active={eTx.isActive} staticMode={layers.staticMode} dur={dur} color={FIBER} label="SDH" />

      <SignalDot path="M 194 226 L 236 226" active={eOeoOm.isActive} staticMode={layers.staticMode} dur={dur} color="#0F766E" label="λ₁" />
      <SignalDot path="M 194 280 L 236 280" active={eOeoOm.isActive} staticMode={layers.staticMode} dur={dur} color="#B45309" label="λ₂" />
      <SignalDot path="M 194 370 L 236 370" active={eOeoOm.isActive} staticMode={layers.staticMode} dur={dur} color="#4338CA" label="λ₃" />

      <SignalDot path="M 296 298 L 382 298" active={eOmOa1.isActive || eOa1Oadm.isActive} staticMode={layers.staticMode} dur={dur} color="#0F766E" label="Σλ" />
      <SignalDot path="M 448 298 L 546 298" active={eOadmOa2.isActive || eOa2Dcu.isActive} staticMode={layers.staticMode} dur={dur} color="#C83B4A" label="OA" />
      <SignalDot path="M 598 298 L 636 298" active={eDcuOd.isActive} staticMode={layers.staticMode} dur={dur} color={RYOKU} label="OK" />
      <SignalDot path="M 694 226 L 832 226" active={eOdRx.isActive} staticMode={layers.staticMode} dur={dur} color="#0F766E" label="GE" />
      <SignalDot path="M 694 280 L 832 280" active={eOdRx.isActive} staticMode={layers.staticMode} dur={dur} color="#B45309" label="ATM" />
      <SignalDot path="M 694 370 L 832 370" active={eOdRx.isActive} staticMode={layers.staticMode} dur={dur} color="#4338CA" label="SDH" />

      {/* Bottom caption mirroring PDF */}
      {layers.showLabels && (
        <text x="460" y="630" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          <tspan x="460" dy="0">
            Рис. 74. Общая архитектура DWDM системы (с подлинными осциллограммами и спектрами PDF)
          </tspan>
          <tspan x="460" dy="15" fontSize="10.5">
            *«ITE-T» — опечатка оригинала вместо ITU-T
          </tspan>
        </text>
      )}
    </svg>
  );
}
