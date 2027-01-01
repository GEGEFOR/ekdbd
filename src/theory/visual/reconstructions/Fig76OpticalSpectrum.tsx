import {
  AMBER,
  INK,
  INK_MUTED,
  InteractiveNodeGroup,
  NumberBadge,
  ReconstructionProps,
  RED,
  SchematicDefs,
  TEAL,
  nodeVisualState,
} from './reconstructionShared';

/** Exact reconstruction of PDF Fig. 76: ITU-T G.652 attenuation curve, water peak, O/E/S/C/L bands & CWDM channels */
export function Fig76OpticalSpectrum({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  const stO = nodeVisualState('o-band', selectedNodeId, currentStep);
  const stE = nodeVisualState('e-band', selectedNodeId, currentStep);
  const stC = nodeVisualState('c-band', selectedNodeId, currentStep);

  const bands = [
    { id: 'o-band', label: 'O-диапазон', range: '1260–1360 нм', x: 146, w: 120, st: stO, n: 1 },
    { id: 'e-band', label: 'E-диапазон', range: '1360–1460 нм', x: 266, w: 118, st: stE, n: 2 },
    { id: 'c-band', label: 'S-диапазон', range: '1460–1530 нм', x: 384, w: 84, st: stC, n: 3 },
    { id: 'c-band', label: 'C-диапазон', range: '1530–1565 нм', x: 468, w: 58, st: stC, n: 4 },
    { id: 'c-band', label: 'L-диапазон', range: '1565–1625 нм', x: 526, w: 72, st: stC, n: 5 },
  ];

  // CWDM channel colors matching PDF Fig. 76
  const channelColors = [
    '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF',
    '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF',
    '#93C5FD', '#A5B4FC', '#38BDF8', '#22C55E', '#FEF08A', '#FDBA74', '#FB7185', '#D6B08E',
  ];

  return (
    <svg viewBox="0 0 700 320" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
      <SchematicDefs id={spec.id} />

      {/* Band shading columns */}
      {bands.map((b, i) => (
        <InteractiveNodeGroup
          key={`band-${i}`}
          nodeId={b.id}
          label={`${b.label} (${b.range})`}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          opacity={b.st.opacity}
        >
          <rect
            x={b.x}
            y="24"
            width={b.w}
            height="228"
            fill={i === 1 ? '#FEE2E2' : i >= 3 ? '#CCFBF1' : '#ECEAE2'}
            fillOpacity={b.st.isActive || b.st.isSelected ? 0.55 : 0.38}
          />
          {!layers.hideTextQuiz && (
            <>
              <text x={b.x + b.w / 2} y="42" textAnchor="middle" fontSize="10" fontWeight={700} fill={INK}>
                {b.label}
              </text>
              <text x={b.x + b.w / 2} y="55" textAnchor="middle" fontSize="9.2" fontFamily="monospace" fill={INK_MUTED}>
                {b.range}
              </text>
            </>
          )}
          <NumberBadge x={b.x + b.w / 2} y={70} n={b.n} active={b.st.isActive || stO.isSelected} show={layers.showNumbers && i < 4} />
        </InteractiveNodeGroup>
      ))}

      {/* CWDM channel arches inside O..L matching PDF Fig. 76 */}
      {channelColors.map((col, idx) => {
        const cx = 152 + idx * 24.4;
        return (
          <path
            key={`ch-${idx}`}
            d={`M ${cx} 224 L ${cx} 152 Q ${cx + 11} 142, ${cx + 22} 152 L ${cx + 22} 224 Z`}
            fill={col}
            fillOpacity="0.82"
            stroke={INK}
            strokeWidth="1"
          />
        );
      })}

      {/* Water peak dashed spike in E-band (~1383 nm) */}
      <path d="M 272 222 Q 294 218, 306 110 Q 320 198, 356 226" fill="none" stroke={RED} strokeWidth="2" strokeDasharray="5 3" />
      {layers.showLabels && (
        <text x="334" y="102" fontSize="11.5" fontWeight={700} fill={RED}>Пик водного поглощения</text>
      )}

      {/* ITU-T G.652 attenuation curve (blue line at bottom) */}
      <path d="M 102 220 C 168 228, 250 232, 272 228 Q 306 210, 344 226 C 415 244, 520 246, 616 232" fill="none" stroke="#0284C7" strokeWidth="3" />
      <text x="275" y="246" textAnchor="end" fontSize="10.5" fontWeight={700} fill="#0284C7">ITU-T G.652</text>

      {/* Axes */}
      <line x1="94" y1="252" x2="650" y2="252" stroke={INK} strokeWidth="1.6" markerEnd={`url(#rec-arr-${spec.id})`} />
      <line x1="94" y1="252" x2="94" y2="24" stroke={INK} strokeWidth="1.6" markerEnd={`url(#rec-arr-${spec.id})`} />

      {/* Y ticks (0..3.0 дБ/км) */}
      {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((v, i) => {
        const py = 252 - i * 36;
        return (
          <g key={`yt-${v}`}>
            <line x1="88" y1={py} x2="94" y2={py} stroke={INK} strokeWidth="1.2" />
            <text x="84" y={py + 4} textAnchor="end" fontSize="10" fontFamily="monospace" fill={INK_MUTED}>
              {v.toFixed(1).replace('.', ',')}
            </text>
          </g>
        );
      })}
      <text x="28" y="138" textAnchor="middle" fontSize="11.5" fontWeight={600} fill={INK} transform="rotate(-90 28 138)">
        Затухание (дБ/км)
      </text>

      {/* X ticks (1200..1600 нм) */}
      {[1200, 1300, 1400, 1500, 1600].map((lam, i) => {
        const px = 94 + i * 124;
        return (
          <g key={`xt-${lam}`}>
            <line x1={px} y1="252" x2={px} y2="258" stroke={INK} strokeWidth="1.2" />
            <text x={px} y="274" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill={INK_MUTED}>
              {lam}
            </text>
          </g>
        );
      })}
      <text x="646" y="274" textAnchor="end" fontSize="11.5" fontStyle="italic" fontWeight={600} fill={INK}>λ (нм)</text>

      {layers.showLabels && (
        <text x="360" y="302" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
          Рис. 76. Спектр затухания волокна G.652 и окна прозрачности O / E / S / C / L (CWDM-каналы с шагом 20 нм)
        </text>
      )}
    </svg>
  );
}
