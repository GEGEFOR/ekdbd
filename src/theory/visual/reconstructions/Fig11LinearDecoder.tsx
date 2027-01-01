import { useState } from 'react';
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

const WEIGHTS = [1, 2, 4, 8, 16, 32, 64]; // bit 7 -> bit 1 (left to right matching fig-11.jpg!)

/**
 * SIGNATURE FLAGSHIP: Exact interactive reconstruction of PDF Fig. 11
 * «Структурная схема линейного декодера»
 * Includes REAL live bit toggling directly on the schematic:
 * clicking any of the 8 bits flips it, updates DD1 inverter, Кл+/Кл− polarity,
 * active resistor current branches, and calculates exact output voltage!
 */
export function Fig11LinearDecoder({
  spec,
  currentStep,
  selectedNodeId,
  onSelectNode,
  layers,
}: ReconstructionProps) {
  // Default matches PDF Fig. 11 exactly: serial input 01101001 (LSB-first shown in LU as 1 0 0 1 0 1 1 0!)
  // Bits stored in left-to-right LU order: [b7(Δ), b6(2Δ), b5(4Δ), b4(8Δ), b3(16Δ), b2(32Δ), b1(64Δ), sign(b0)]
  const [bits, setBits] = useState<number[]>([1, 0, 0, 1, 0, 1, 1, 0]);

  const toggleBit = (idx: number) => {
    setBits((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
  };

  const signBit = bits[7]; // 0 -> negative (−E, Кл− closed via DD1), 1 -> positive (+E, Кл+ closed)
  const isPositive = signBit === 1;
  const magnitude = bits.slice(0, 7).reduce((sum, b, i) => sum + b * WEIGHTS[i], 0);
  const signedOutput = isPositive ? magnitude : -magnitude;
  const serialInput = [...bits].reverse().join('');

  const stReg = nodeVisualState('reg', selectedNodeId, currentStep);
  const stLu = nodeVisualState('lu', selectedNodeId, currentStep);
  const stDd1 = nodeVisualState('dd1', selectedNodeId, currentStep);
  const stGet = nodeVisualState('get', selectedNodeId, currentStep);

  // Column x positions for bits 8..1 (left to right matching fig-11.jpg)
  const colX = [170, 224, 278, 332, 386, 440, 494, 548];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs">
        <span className="text-[var(--color-ink-secondary)]">
          Нажимайте на любой бит <strong className="text-[var(--color-ink)]">8…1</strong> в схеме, чтобы переключить ключи ГЭТ:
        </span>
        <div className="flex items-center gap-2 font-mono">
          <span className="text-[var(--color-ink-muted)]">Вход:</span>
          <strong className="text-[var(--color-ink)]">{serialInput}</strong>
          <span className="text-[var(--color-ink-muted)]">→</span>
          <strong className={isPositive ? 'text-[var(--color-ryoku)]' : 'text-red-700'}>
            {signedOutput > 0 ? `+${signedOutput}` : signedOutput}Δ
          </strong>
          <button
            type="button"
            onClick={() => setBits([1, 0, 0, 1, 0, 1, 1, 0])}
            className="ml-1 rounded border border-[var(--color-border)] px-1.5 py-0.5 text-[11px] font-sans text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            Пример PDF (−105Δ)
          </button>
        </div>
      </div>

      <svg viewBox="0 0 740 430" className="h-auto w-full select-none" role="img" aria-label={spec.title}>
        <SchematicDefs id={spec.id} />

        {/* Serial input arrow into ПК */}
        <line x1="20" y1="42" x2="144" y2="42" stroke={INK} strokeWidth="1.5" markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="80" y="28" textAnchor="middle" fontSize="11.5" fill={INK}>Вх. ИКМ-сигнал</text>
        <text x="80" y="60" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight={700} fill={RYOKU}>
          {serialInput}
        </text>

        {/* ПК block */}
        <InteractiveNodeGroup nodeId="reg" label="ПК — преобразователь кода (последовательный → параллельный)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stReg.opacity}>
          <rect x="146" y="22" width="430" height="40" fill={stReg.fill} stroke={stReg.stroke} strokeWidth={stReg.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x="361" y="47" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>ПК</text>
          )}
          <NumberBadge x={152} y={22} n={1} active={stReg.isActive || stReg.isSelected} show={layers.showNumbers} />
        </InteractiveNodeGroup>
        {/* ГО input on ПК */}
        <line x1="606" y1="42" x2="578" y2="42" stroke={AMBER} strokeWidth="1.4" markerEnd={`url(#rec-arr-a-${spec.id})`} />
        <text x="612" y="46" fontSize="12" fontWeight={600} fill={AMBER}>ГО</text>

        {/* 8 parallel lines ПК -> ЛУ */}
        {colX.map((cx, i) => (
          <g key={`p-${i}`}>
            <line x1={cx} y1="62" x2={cx} y2="96" stroke={INK} strokeWidth="1.3" markerEnd={`url(#rec-arr-${spec.id})`} />
            <text x={cx - 8} y="82" textAnchor="end" fontSize="11.5" fontFamily="monospace" fill={INK_MUTED}>
              {8 - i}
            </text>
          </g>
        ))}

        {/* ЛУ block */}
        <InteractiveNodeGroup nodeId="lu" label="ЛУ — логическое устройство" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stLu.opacity}>
          <rect x="146" y="98" width="430" height="40" fill={stLu.fill} stroke={stLu.stroke} strokeWidth={stLu.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x="361" y="123" textAnchor="middle" fontSize="15" fontWeight={600} fill={INK}>ЛУ</text>
          )}
          <NumberBadge x={152} y={98} n={2} active={stLu.isActive || stLu.isSelected} show={layers.showNumbers} />
        </InteractiveNodeGroup>
        {/* ГО input on ЛУ */}
        <line x1="606" y1="118" x2="578" y2="118" stroke={AMBER} strokeWidth="1.4" markerEnd={`url(#rec-arr-a-${spec.id})`} />
        <text x="612" y="122" fontSize="12" fontWeight={600} fill={AMBER}>ГО</text>

        {/* Interactive clickable bit buttons between ЛУ and ГЭТ */}
        {colX.map((cx, i) => {
          const val = bits[i];
          const isSign = i === 7;
          const activeLine = val === 1;
          return (
            <g key={`bit-${i}`}>
              <line
                x1={cx}
                y1="138"
                x2={cx}
                y2={isSign ? 168 : 194}
                stroke={isSign ? (isPositive ? RYOKU : RED) : activeLine ? RYOKU : INK_MUTED}
                strokeWidth={activeLine || isSign ? 1.8 : 1.2}
                markerEnd={isSign ? undefined : `url(#rec-arr-${spec.id})`}
              />
              {/* Clickable bit pill */}
              <g
                role="button"
                tabIndex={0}
                aria-label={`Переключить разряд ${8 - i} (сейчас ${val})`}
                className="cursor-pointer"
                onClick={() => toggleBit(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleBit(i);
                  }
                }}
              >
                <rect
                  x={cx - 12}
                  y="148"
                  width="24"
                  height="22"
                  rx="4"
                  fill={isSign ? (isPositive ? '#DCFCE7' : '#FEE2E2') : activeLine ? RYOKU : '#FFFFFF'}
                  stroke={isSign ? (isPositive ? RYOKU : RED) : activeLine ? RYOKU : INK}
                  strokeWidth="1.4"
                />
                <text
                  x={cx}
                  y="163"
                  textAnchor="middle"
                  fontSize="12.5"
                  fontFamily="monospace"
                  fontWeight={700}
                  fill={isSign ? (isPositive ? RYOKU : RED) : activeLine ? '#FFFFFF' : INK}
                >
                  {val}
                </text>
              </g>
            </g>
          );
        })}

        {/* DD1 Inverter on sign bit (bit 1) */}
        <InteractiveNodeGroup nodeId="dd1" label="DD1 — логический инвертор знака" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stDd1.opacity}>
          <rect x="556" y="168" width="40" height="22" rx="3" fill={stDd1.fill} stroke={stDd1.stroke} strokeWidth={stDd1.strokeWidth} />
          <text x="576" y="183" textAnchor="middle" fontSize="11" fontWeight={700} fill={INK}>DD1</text>
          {/* Direct line to Кл+ (active when signBit = 1) */}
          <line x1="548" y1="168" x2="548" y2="210" stroke={isPositive ? RYOKU : INK_MUTED} strokeWidth={isPositive ? 2 : 1.1} />
          {/* Inverted line from DD1 to Кл− (active when signBit = 0), routed cleanly right of ГЭТ border */}
          <circle cx="576" cy="193" r="2.8" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" />
          <path d="M 576 196 L 576 202 L 594 202 L 594 378 L 548 378 L 548 366" fill="none" stroke={!isPositive ? RED : INK_MUTED} strokeWidth={!isPositive ? 2 : 1.1} />
          <NumberBadge x={604} y={168} n={3} active={stDd1.isActive || stDd1.isSelected} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* ГЭТ generator frame */}
        <InteractiveNodeGroup nodeId="get" label="ГЭТ — генератор эталонных токов (взвешенные резисторы и ключи)" selectedNodeId={selectedNodeId} onSelectNode={onSelectNode} opacity={stGet.opacity}>
          <rect x="132" y="196" width="440" height="196" fill={stGet.fill} fillOpacity="0.45" stroke={stGet.stroke} strokeWidth={stGet.strokeWidth} />
          {!layers.hideTextQuiz && (
            <text x="148" y="378" fontSize="14" fontWeight={700} fill={INK}>ГЭТ</text>
          )}
          <NumberBadge x={132} y={196} n={4} active={stGet.isActive || stGet.isSelected} show={layers.showNumbers} />
        </InteractiveNodeGroup>

        {/* Upper +E rail & Кл+ switch */}
        <line x1="170" y1="216" x2="520" y2="216" stroke={isPositive ? RYOKU : INK} strokeWidth={isPositive ? 2.2 : 1.3} />
        {/* Switch Кл+ */}
        <line
          x1="520"
          y1="216"
          x2={isPositive ? 548 : 544}
          y2={isPositive ? 216 : 206}
          stroke={isPositive ? RYOKU : INK}
          strokeWidth="2.2"
        />
        <line x1="548" y1="216" x2="564" y2="216" stroke={isPositive ? RYOKU : INK} strokeWidth="1.5" />
        <text x="526" y="205" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={isPositive ? RYOKU : INK_MUTED}>Кл+</text>
        <text x="578" y="220" fontSize="12" fontWeight={700} fill={isPositive ? RYOKU : INK}>+E</text>

        {/* Lower −E rail & Кл− switch */}
        <line x1="170" y1="366" x2="520" y2="366" stroke={!isPositive ? RED : INK} strokeWidth={!isPositive ? 2.2 : 1.3} />
        <line
          x1="520"
          y1="366"
          x2={!isPositive ? 548 : 544}
          y2={!isPositive ? 366 : 356}
          stroke={!isPositive ? RED : INK}
          strokeWidth="2.2"
        />
        <line x1="548" y1="366" x2="564" y2="366" stroke={!isPositive ? RED : INK} strokeWidth="1.5" />
        <text x="534" y="356" textAnchor="middle" fontSize="10.5" fontWeight={600} fill={!isPositive ? RED : INK_MUTED}>Кл−</text>
        <text x="582" y="370" fontSize="12" fontWeight={700} fill={!isPositive ? RED : INK}>−E</text>

        {/* Common horizontal summing output bus */}
        <line x1="170" y1="292" x2="612" y2="292" stroke={signedOutput !== 0 ? (isPositive ? RYOKU : RED) : INK} strokeWidth="2" markerEnd={`url(#rec-arr-${spec.id})`} />
        <text x="618" y="286" fontSize="11.5" fill={INK}>Вых. АИМ-сигнал</text>
        <text x="618" y="308" fontSize="15" fontFamily="monospace" fontWeight={700} fill={isPositive ? RYOKU : RED}>
          {signedOutput > 0 ? `+${signedOutput}` : signedOutput}Δ
        </text>

        {/* 7 weighted resistor + switch branches (Δ, 2Δ, 4Δ, 8Δ, 16Δ, 32Δ, 64Δ) */}
        {WEIGHTS.map((w, i) => {
          const cx = colX[i];
          const bitOn = bits[i] === 1;
          const upperActive = bitOn && isPositive;
          const lowerActive = bitOn && !isPositive;
          const swNum = 7 - i;
          return (
            <g key={`br-${w}`}>
              {/* Upper branch: rail -> resistor -> Кл(n) -> bus */}
              <line x1={cx} y1="216" x2={cx} y2="228" stroke={upperActive ? RYOKU : INK} strokeWidth={upperActive ? 2 : 1.1} />
              <rect
                x={cx - 7}
                y="228"
                width="14"
                height="32"
                fill={upperActive ? '#DCFCE7' : '#FFFFFF'}
                stroke={upperActive ? RYOKU : INK}
                strokeWidth={upperActive ? 1.8 : 1.2}
              />
              {/* Upper switch */}
              <line x1={cx} y1="260" x2={cx} y2="268" stroke={upperActive ? RYOKU : INK} strokeWidth="1.2" />
              <line
                x1={cx}
                y1="286"
                x2={upperActive ? cx : cx - 9}
                y2={upperActive ? 268 : 272}
                stroke={upperActive ? RYOKU : INK}
                strokeWidth={upperActive ? 2.2 : 1.3}
              />
              <line x1={cx} y1="286" x2={cx} y2="292" stroke={upperActive ? RYOKU : INK} strokeWidth={upperActive ? 2 : 1.1} />
              <text x={cx - 10} y="271" textAnchor="end" fontSize="9.5" fontWeight={upperActive ? 700 : 400} fill={upperActive ? RYOKU : INK_MUTED}>
                {w === 1 ? 'Δ' : `${w}Δ`}
              </text>
              <text x={cx - 10} y="283" textAnchor="end" fontSize="9" fill={INK_MUTED}>Кл{swNum}</text>

              {/* Lower branch: bus -> Кл'(n) -> resistor -> −E rail */}
              <line x1={cx} y1="292" x2={cx} y2="300" stroke={lowerActive ? RED : INK} strokeWidth={lowerActive ? 2 : 1.1} />
              <line
                x1={cx}
                y1="318"
                x2={lowerActive ? cx : cx - 9}
                y2={lowerActive ? 300 : 304}
                stroke={lowerActive ? RED : INK}
                strokeWidth={lowerActive ? 2.2 : 1.3}
              />
              <line x1={cx} y1="318" x2={cx} y2="326" stroke={lowerActive ? RED : INK} strokeWidth="1.2" />
              <rect
                x={cx - 7}
                y="326"
                width="14"
                height="32"
                fill={lowerActive ? '#FEE2E2' : '#FFFFFF'}
                stroke={lowerActive ? RED : INK}
                strokeWidth={lowerActive ? 1.8 : 1.2}
              />
              <line x1={cx} y1="358" x2={cx} y2="366" stroke={lowerActive ? RED : INK} strokeWidth={lowerActive ? 2 : 1.1} />
              <text x={cx - 10} y="308" textAnchor="end" fontSize="9.5" fontWeight={lowerActive ? 700 : 400} fill={lowerActive ? RED : INK_MUTED}>
                −{w === 1 ? 'Δ' : `${w}Δ`}
              </text>
              <text x={cx - 10} y="320" textAnchor="end" fontSize="9" fill={INK_MUTED}>Кл'{swNum}</text>
            </g>
          );
        })}

        {layers.showLabels && (
          <text x="370" y="416" textAnchor="middle" fontSize="11.5" fontStyle="italic" fill={INK_MUTED}>
            Рис. 11. Структурная схема линейного декодера (активная сумма: {bits.slice(0, 7).map((b, i) => (b ? `${WEIGHTS[i]}Δ` : null)).filter(Boolean).join(' + ') || '0'})
          </text>
        )}
      </svg>
    </div>
  );
}
