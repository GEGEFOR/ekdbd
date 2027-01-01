import { useMemo, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import {
  FormulaLabId,
  computeAmiEncoding,
  computeCoderSteps,
  computeOpticalBudget,
  computeOtnAndWdm,
  computeQuantization,
  computeSamplingSpectrum,
  computeStmStats,
  computeStuffingSimulation,
} from '../../visual';

function formatRu(val: number | string, digits?: number): string {
  if (typeof val === 'string') return val.replace(/\./g, ',');
  const raw = typeof digits === 'number' ? val.toFixed(digits) : String(val);
  return raw.replace(/\./g, ',');
}

interface InteractiveFormulaLabProps {
  labId: FormulaLabId;
}

export function InteractiveFormulaLab({ labId }: InteractiveFormulaLabProps) {
  if (labId === 'kotelnikov') return <KotelnikovLab />;
  if (labId === 'quantization') return <QuantizationLab />;
  if (labId === 'coder8bit') return <Coder8BitLab />;
  if (labId === 'stuffing_ami') return <StuffingAmiLab />;
  if (labId === 'stm_matrix') return <StmMatrixLab />;
  return <OpticalWdmOtnLab />;
}

/* -------------------------------------------------------------------------- */
/* 1. Kotelnikov Sampling & Aliasing Spectrum Lab                             */
/* -------------------------------------------------------------------------- */
function KotelnikovLab() {
  const [fMax, setFMax] = useState(3.4);
  const [fSample, setFSample] = useState(8);
  const [bits, setBits] = useState(8);

  const res = useMemo(
    () => computeSamplingSpectrum(fMax, fSample, bits),
    [fMax, fSample, bits]
  );

  // SVG spectrum coordinate helpers (frequency 0..20 kHz)
  const w = 680;
  const h = 190;
  const maxFreqAxis = Math.max(16, fSample + fMax + 2);
  const fx = (f: number) => 36 + (Math.max(0, Math.min(maxFreqAxis, f)) / maxFreqAxis) * (w - 64);

  const baseRight = fx(fMax);
  const copyCenter = fx(fSample);
  const copyLeft = fx(fSample - fMax);
  const copyRight = fx(fSample + fMax);
  const overlapStart = Math.max(fx(0), copyLeft);
  const overlapEnd = baseRight;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[var(--color-ink)]">
            Теорема Котельникова и скорость ОЦК (B = fд · n)
          </h4>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Опустите fд ниже 2·fв, чтобы увидеть наложение спектров (алиасинг) в реальном времени.
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setFMax(3.4);
              setFSample(8);
              setBits(8);
            }}
            className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
          >
            ТЧ (3,4 / 8 кГц)
          </button>
          <button
            type="button"
            onClick={() => {
              setFMax(3.4);
              setFSample(5);
              setBits(8);
            }}
            className="rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100 cursor-pointer"
          >
            Показать алиасинг
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 sm:grid-cols-3">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Верхняя частота fв</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">{fMax.toFixed(1)} кГц</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={0.2}
            value={fMax}
            onChange={(e) => setFMax(parseFloat(e.target.value))}
            className="w-full accent-[var(--color-ryoku)]"
            aria-label="Верхняя частота fв"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Частота дискретизации fд</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">{fSample.toFixed(1)} кГц</span>
          </div>
          <input
            type="range"
            min={2}
            max={24}
            step={0.2}
            value={fSample}
            onChange={(e) => setFSample(parseFloat(e.target.value))}
            className="w-full accent-[var(--color-ryoku)]"
            aria-label="Частота дискретизации fд"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Разрядность n</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">{bits} бит</span>
          </div>
          <input
            type="range"
            min={4}
            max={12}
            step={1}
            value={bits}
            onChange={(e) => setBits(parseInt(e.target.value, 10))}
            className="w-full accent-[var(--color-ryoku)]"
            aria-label="Разрядность n"
          />
        </label>
      </div>

      {/* Live Spectrum SVG */}
      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white p-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full min-w-[520px]">
          <line x1="36" y1="150" x2={w - 20} y2="150" stroke="#9AA39E" strokeWidth="1.2" />
          {/* Base spectrum [0, fMax] */}
          <polygon
            points={`36,150 36,52 ${baseRight},150`}
            fill="#2F5D50"
            fillOpacity="0.22"
            stroke="#2F5D50"
            strokeWidth="2"
          />
          <text x={Math.max(58, (36 + baseRight) / 2)} y="46" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2F5D50">
            Исходный спектр (до {fMax} кГц)
          </text>

          {/* First mirrored copy around fSample */}
          <polygon
            points={`${copyLeft},150 ${copyCenter},52 ${copyRight},150`}
            fill={res.hasAliasing ? '#DC2626' : '#0F766E'}
            fillOpacity="0.18"
            stroke={res.hasAliasing ? '#DC2626' : '#0F766E'}
            strokeWidth="2"
          />
          <text x={copyCenter} y="46" textAnchor="middle" fontSize="11" fontWeight="600" fill={res.hasAliasing ? '#B91C1C' : '#0F766E'}>
            Копия около fд = {fSample} кГц
          </text>

          {/* Guard band or Aliasing highlight */}
          {res.hasAliasing ? (
            <>
              <rect
                x={overlapStart}
                y="72"
                width={Math.max(2, overlapEnd - overlapStart)}
                height="78"
                fill="#DC2626"
                fillOpacity="0.28"
              />
              <text
                x={(overlapStart + overlapEnd) / 2}
                y="128"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#991B1B"
              >
                АЛИАСИНГ!
              </text>
            </>
          ) : (
            res.guardBandKHz > 0 && (
              <>
                <line x1={baseRight} y1="126" x2={copyLeft} y2="126" stroke="#2F5D50" strokeWidth="1.5" strokeDasharray="3 3" />
                <text x={(baseRight + copyLeft) / 2} y="118" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#2F5D50">
                  ЗП = {res.guardBandKHz} кГц
                </text>
              </>
            )
          )}

          {/* Axis ticks */}
          {[0, fMax, fSample - fMax, fSample].map((val, i) => {
            if (val < 0) return null;
            const px = fx(val);
            return (
              <g key={i}>
                <line x1={px} y1="150" x2={px} y2="156" stroke="#5B635E" strokeWidth="1.2" />
                <text x={px} y="170" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#3B423E">
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}
          <text x={w - 20} y="170" textAnchor="end" fontSize="10" fill="#5B635E">
            f, кГц
          </text>
        </svg>
      </div>

      {/* Status + metrics */}
      <p
        className={`rounded-md border px-3 py-2 text-xs font-medium ${
          res.hasAliasing
            ? 'border-red-300 bg-red-50 text-red-900'
            : 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] text-[var(--color-ink)]'
        }`}
      >
        {res.statusText}
      </p>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MetricCard label="Мин. fд = 2·fв" value={`${formatRu(res.minSampleKHz)} кГц`} />
        <MetricCard label="Период Tд = 1/fд" value={`${formatRu(res.samplePeriodUs)} мкс`} />
        <MetricCard label="Скорость B = fд·n" value={`${formatRu(res.bitrateKbps)} кбит/с`} />
        <MetricCard label="Уровней M = 2ⁿ" value={`${res.levels}`} />
      </div>

      <GraphBreakdown
        title="Подробный разбор графика и формулы (Котельников)"
        axes="Ось X — частота f (кГц); ось Y — условная амплитуда спектральной плотности."
        curves={[
          'Зелёный треугольник [0; fв] — спектр исходного аналогового сигнала.',
          'Бирюзовый/красный треугольник вокруг fд — первая зеркальная копия после дискретизации.',
          'Пунктирная перемычка ЗП — защитная полоса (fд − 2·fв), где работает реальный срез ФНЧ.',
        ]}
        keyPoints={[
          'Критическая точка: fд = 2·fв (для речи 3,4 кГц → 6,8 кГц).',
          'Стандарт связи: fд = 8 кГц → Tд = 125 мкс → ЗП = 1,2 кГц (от 3,4 до 4,6 кГц).',
        ]}
        formula="fд ≥ 2·fв,   Tд = 1 / fд,   B = fд · n,   M = 2ⁿ"
        example="Для ТЧ (fв = 3,4 кГц, fд = 8 кГц, n = 8 бит): B = 8000 · 8 = 64 кбит/с, M = 256 уровней."
        impact="Сдвиньте fд ниже 2·fв — треугольники пересекутся, и полезный сигнал необратимо исказится (алиасинг)."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Quantization Staircase & Noise Power Lab                                */
/* -------------------------------------------------------------------------- */
function QuantizationLab() {
  const [uLimit, setULimit] = useState(4);
  const [bits, setBits] = useState(4);
  const [uSample, setUSample] = useState(1.6);

  const res = useMemo(() => computeQuantization(uLimit, bits, uSample), [uLimit, bits, uSample]);

  const size = 280;
  const pad = 32;
  const mapX = (v: number) => pad + ((v + uLimit) / (2 * uLimit)) * (size - 2 * pad);
  const mapY = (v: number) => size - pad - ((v + uLimit) / (2 * uLimit)) * (size - 2 * pad);

  const stairPath = res.staircase
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.x)} ${mapY(pt.y)}`)
    .join(' ');
  const clampedSample = Math.max(-uLimit, Math.min(uLimit, uSample));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 sm:grid-cols-3">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Порог шкалы Uогр</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">±{uLimit} В</span>
          </div>
          <input type="range" min={1} max={10} step={0.5} value={uLimit} onChange={(e) => setULimit(parseFloat(e.target.value))} className="w-full accent-[var(--color-ryoku)]" />
        </label>
        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Разрядность n</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">{bits} бит ({res.levels} ур.)</span>
          </div>
          <input type="range" min={2} max={8} step={1} value={bits} onChange={(e) => setBits(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
        </label>
        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-secondary)]">Отсчёт Uаим</span>
            <span className="font-mono font-semibold text-[var(--color-ink)]">{uSample.toFixed(2)} В</span>
          </div>
          <input type="range" min={-(uLimit + 2)} max={uLimit + 2} step={0.1} value={uSample} onChange={(e) => setUSample(parseFloat(e.target.value))} className="w-full accent-[var(--color-ryoku)]" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-[290px_1fr] items-center">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-2 flex justify-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[270px] h-auto">
            <line x1={pad} y1={size / 2} x2={size - pad} y2={size / 2} stroke="#CBD1CE" strokeWidth="1" />
            <line x1={size / 2} y1={pad} x2={size / 2} y2={size - pad} stroke="#CBD1CE" strokeWidth="1" />
            {/* Ideal diagonal */}
            <line x1={pad} y1={size - pad} x2={size - pad} y2={pad} stroke="#9AA39E" strokeDasharray="3 3" strokeWidth="1.2" />
            {/* Staircase */}
            <path d={stairPath} fill="none" stroke="#2F5D50" strokeWidth="2" />
            {/* Active sample point */}
            <line x1={mapX(clampedSample)} y1={size / 2} x2={mapX(clampedSample)} y2={mapY(res.quantizedValue)} stroke={res.isClipped ? '#DC2626' : '#B45309'} strokeWidth="1.5" strokeDasharray="3 2" />
            <circle cx={mapX(clampedSample)} cy={mapY(res.quantizedValue)} r="5" fill={res.isClipped ? '#DC2626' : '#B45309'} />
            <text x={size - pad} y={size / 2 - 4} textAnchor="end" fontSize="9.5" fill="#5B635E">Uаим</text>
            <text x={size / 2 + 4} y={pad + 8} fontSize="9.5" fill="#5B635E">Uкв</text>
          </svg>
        </div>

        <div className="space-y-3">
          {res.isClipped && (
            <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
              Перегрузка! |Uаим| превысил Uогр — квантователь попал в зону ограничения (клиппинг).
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <MetricCard label="Шаг квантования Δ" value={`${formatRu(res.stepDelta)} В`} />
            <MetricCard label="Уровень Uкв (код)" value={`${formatRu(res.quantizedValue)} В (${res.codeBinary})`} />
            <MetricCard label="Ошибка εкв = Uаим − Uкв" value={`${formatRu(res.absError)} В`} />
            <MetricCard label="Относит. ошибка γкв" value={`${formatRu(res.relErrorPercent)}%`} />
            <MetricCard label="Шум Pш.кв = Δ²/12" value={`${formatRu(res.noisePower)} В²`} />
            <MetricCard label="Теор. SNR ≈ 6,02n+1,76" value={`${formatRu(res.snrDb)} дБ`} />
          </div>
          <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            Каждый добавленный бит удваивает число уровней M, уменьшает шаг Δ вдвое и снижает мощность шума Δ²/12 сразу в 4 раза (+6 дБ к SNR).
          </p>
        </div>
      </div>

      <GraphBreakdown
        title="Подробный разбор характеристики квантователя"
        axes="Ось X — входной отсчёт АИМ (Uаим, В); ось Y — выходной квантованный уровень (Uкв, В)."
        curves={[
          'Серая пунктирная диагональ — идеальное преобразование без округления.',
          'Зелёная ступенчатая линия — реальная равномерная шкала с шагом Δ.',
          'Оранжевая/красная точка — текущий отсчёт; длина пунктира до диагонали равна ошибке εкв.',
        ]}
        keyPoints={[
          'Максимальная ошибка внутри диапазона ±Uогр строго ограничена величиной ±Δ/2.',
          'За пределами ±Uогр наступает зона ограничения (клиппинг) — ошибка растёт неограниченно.',
        ]}
        formula="Δ = (2·Uогр) / 2ⁿ,   Pш.кв = Δ² / 12,   SNR ≈ 6,02·n + 1,76 (дБ)"
        example="При Uогр = 4 В и n = 4 бита (16 уровней): Δ = 8 / 16 = 0,5 В; Pш.кв = 0,25 / 12 ≈ 0,0208 В²."
        impact="Увеличивайте разрядность n и смотрите, как ступеньки прижимаются к идеальной прямой, а шум падает в 4 раза на каждый бит."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. 8-bit Successive Approximation Coder Lab (Tables 1 & 2)                 */
/* -------------------------------------------------------------------------- */
function Coder8BitLab() {
  const [bipolar, setBipolar] = useState(false);
  const [uVal, setUVal] = useState(105.3);

  const res = useMemo(() => computeCoderSteps(uVal, bipolar), [uVal, bipolar]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 rounded-md border border-[var(--color-border)] p-0.5 bg-[var(--color-canvas)]">
          <button
            type="button"
            onClick={() => {
              setBipolar(false);
              setUVal(105.3);
            }}
            className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
              !bipolar ? 'bg-[var(--color-ryoku)] text-white' : 'text-[var(--color-ink-secondary)]'
            }`}
          >
            Однополярный (табл. 1)
          </button>
          <button
            type="button"
            onClick={() => {
              setBipolar(true);
              setUVal(-105.3);
            }}
            className={`rounded px-3 py-1 text-xs font-medium cursor-pointer ${
              bipolar ? 'bg-[var(--color-ryoku)] text-white' : 'text-[var(--color-ink-secondary)]'
            }`}
          >
            Двухполярный (табл. 2)
          </button>
        </div>
        <div className="rounded bg-[var(--color-ryoku-soft)] px-3 py-1 font-mono text-sm font-semibold text-[var(--color-ryoku)]">
          Код: {res.codeword}
        </div>
      </div>

      <label className="block space-y-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 text-xs">
        <div className="flex justify-between">
          <span className="text-[var(--color-ink-secondary)]">Входной отсчёт Uаим (в шагах Δ)</span>
          <span className="font-mono font-semibold text-[var(--color-ink)]">{formatRu(uVal, 1)}Δ</span>
        </div>
        <input
          type="range"
          min={bipolar ? -127.5 : 0}
          max={bipolar ? 127.5 : 255.5}
          step={0.1}
          value={uVal}
          onChange={(e) => setUVal(parseFloat(e.target.value))}
          className="w-full accent-[var(--color-ryoku)]"
        />
      </label>

      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[var(--color-surface-muted)]">
              <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">Шаг</th>
              <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">Остаток до</th>
              <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">Бит</th>
              <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">Остаток после</th>
              <th className="border-b border-[var(--color-border)] px-3 py-2 font-semibold">Пояснение</th>
            </tr>
          </thead>
          <tbody>
            {res.rows.map((r) => (
              <tr key={r.bitNumber} className="border-b border-[var(--color-border)] last:border-b-0">
                <td className="px-3 py-1.5 font-medium text-[var(--color-ink)] whitespace-nowrap">{r.label}</td>
                <td className="px-3 py-1.5 font-mono tabular-nums">{formatRu(r.residualBefore)}Δ</td>
                <td className="px-3 py-1.5 font-mono font-bold text-[var(--color-ryoku)]">{r.decision}</td>
                <td className="px-3 py-1.5 font-mono tabular-nums">{formatRu(r.residualAfter)}Δ</td>
                <td className="px-3 py-1.5 text-[var(--color-ink-secondary)]">{r.explanation.replace(/(\d)\.(\d)/g, '$1,$2')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-[var(--color-ink-secondary)]">
        Восстановление на декодере: <strong className="font-mono text-[var(--color-ink)]">{formatRu(res.reconstructedDelta)}Δ</strong>
        {' · '}неустранимый остаток (ошибка квантования):{' '}
        <strong className="font-mono text-[var(--color-ink)]">{formatRu(res.finalResidualDelta)}Δ</strong>.
      </p>

      <GraphBreakdown
        title="Подробный разбор поразрядного кодирования (таблицы 1–2)"
        axes="Таблица показывает 8 последовательных тактов сравнения остатка с двоичными весами (128Δ..1Δ или знак ±64Δ..1Δ)."
        curves={[
          'Однополярный режим (табл. 1): 8 бит кодируют амплитуду 0..255Δ.',
          'Двухполярный режим (табл. 2): старший бит задаёт знак (1 — плюс, 0 — минус), оставшиеся 7 бит — модуль 0..127Δ.',
        ]}
        keyPoints={[
          'На каждом шаге: если остаток ≥ эталонного веса, записывается «1» и вес вычитается; иначе записывается «0».',
          'Последний ненулевой остаток (например, 0,3Δ для −105,3Δ) нельзя выразить — это ошибка квантования.',
        ]}
        formula="Uкв = ±(b₇·64 + b₆·32 + b₅·16 + b₄·8 + b₃·4 + b₂·2 + b₁·1)·Δ"
        example="Для −105,3Δ (табл. 2): знак 0 (−), модуль 105 = 64+32+8+1 → код 01101001, остаток 0,3Δ."
        impact="Сравните таблицу с интерактивным декодером на Рис. 11: те же самые веса замыкаются ключами Кл₇..Кл₁."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. PDH Stuffing Buffer + AMI Line Coding Waveform Lab                      */
/* -------------------------------------------------------------------------- */
function StuffingAmiLab() {
  const [fWrite, setFWrite] = useState(2048);
  const [fRead, setFRead] = useState(2054);
  const [bits, setBits] = useState('10110010');
  const [errorIdx, setErrorIdx] = useState<number | null>(null);

  const stuff = useMemo(() => computeStuffingSimulation(fWrite, fRead, 22), [fWrite, fRead]);
  const ami = useMemo(() => computeAmiEncoding(bits, errorIdx), [bits, errorIdx]);

  const sw = 620;
  const sh = 135;
  const sx = (i: number) => 36 + (i / (stuff.points.length - 1)) * (sw - 60);
  const sy = (fill: number) => 112 - ((fill - 0) / 4) * 90;
  const bufPath = stuff.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(i)} ${sy(p.bufferFillBits)}`)
    .join(' ');

  return (
    <div className="space-y-5">
      {/* Stuffing section */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-semibold text-[var(--color-ink)]">
          Дрейф буфера стаффинга (fз vs fсч)
        </h4>
        <div className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-secondary)]">Частота записи fз</span>
              <span className="font-mono font-semibold">{fWrite} кбит/с</span>
            </div>
            <input type="range" min={2040} max={2060} step={1} value={fWrite} onChange={(e) => setFWrite(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-secondary)]">Частота считывания fсч</span>
              <span className="font-mono font-semibold">{fRead} кбит/с</span>
            </div>
            <input type="range" min={2040} max={2060} step={1} value={fRead} onChange={(e) => setFRead(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white p-2.5">
          <svg viewBox={`0 0 ${sw} ${sh}`} className="h-auto w-full min-w-[480px]">
            <line x1="36" y1={sy(3.2)} x2={sw - 24} y2={sy(3.2)} stroke="#B45309" strokeDasharray="4 3" />
            <line x1="36" y1={sy(0.8)} x2={sw - 24} y2={sy(0.8)} stroke="#2F5D50" strokeDasharray="4 3" />
            <path d={bufPath} fill="none" stroke="#1E2421" strokeWidth="2" />
            {stuff.points.map((p, i) =>
              p.event !== 'none' ? (
                <g key={p.cycle}>
                  <circle cx={sx(i)} cy={sy(p.bufferFillBits)} r="4.5" fill={p.event === 'positive_stuff' ? '#2F5D50' : '#B45309'} />
                  <text x={sx(i)} y={sy(p.bufferFillBits) - 8} textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill={p.event === 'positive_stuff' ? '#2F5D50' : '#B45309'}>
                    {p.kss}
                  </text>
                </g>
              ) : null
            )}
            <text x="8" y={sy(3.2) + 3} fontSize="9" fill="#B45309">max</text>
            <text x="8" y={sy(0.8) + 3} fontSize="9" fill="#2F5D50">min</text>
          </svg>
        </div>
        <p className="text-xs text-[var(--color-ink-secondary)]">{stuff.summary}</p>
      </div>

      {/* AMI waveform section */}
      <div className="space-y-2.5 border-t border-[var(--color-border)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-[var(--color-ink)]">
            Линейный код AMI (полярность ±1 и поиск ошибки)
          </h4>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={bits}
              maxLength={12}
              onChange={(e) => {
                setBits(e.target.value.replace(/[^01]/g, ''));
                setErrorIdx(null);
              }}
              aria-label="Битовая последовательность для кода AMI"
              className="w-32 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => setErrorIdx((prev) => (prev === null ? 2 : null))}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                errorIdx !== null
                  ? 'border-red-400 bg-red-50 text-red-800'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
              }`}
            >
              {errorIdx !== null ? 'Убрать ошибку' : 'Внести ошибку'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white p-2.5">
          <svg viewBox="0 0 600 110" className="h-auto w-full min-w-[460px]">
            <line x1="24" y1="56" x2="584" y2="56" stroke="#CBD1CE" strokeWidth="1" />
            {ami.symbols.map((sym, i) => {
              const bw = 540 / Math.max(1, ami.symbols.length);
              const x = 30 + i * bw;
              const top = sym.level === 1 ? 20 : sym.level === -1 ? 56 : 56;
              const bh = sym.level === 0 ? 0 : 36;
              return (
                <g key={i}>
                  <text x={x + bw / 2} y="14" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="600" fill="#1E2421">
                    {sym.bit}
                  </text>
                  {bh > 0 ? (
                    <rect
                      x={x + 6}
                      y={top}
                      width={Math.max(8, bw - 12)}
                      height={bh}
                      rx={3}
                      fill={sym.violation ? '#DC2626' : '#2F5D50'}
                      fillOpacity={sym.violation ? 0.85 : 0.78}
                    />
                  ) : (
                    <line x1={x + 6} y1="56" x2={x + bw - 6} y2="56" stroke="#6E7973" strokeWidth="2.5" />
                  )}
                  <text x={x + bw / 2} y="104" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={sym.violation ? '#DC2626' : '#5B635E'}>
                    {sym.violation ? 'наруш.!' : sym.level === 1 ? '+1' : sym.level === -1 ? '−1' : '0'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="text-xs text-[var(--color-ink-secondary)]">
          {ami.violationIndices.length > 0
            ? `Обнаружено нарушение биполярности (две соседние «1» одной полярности) на позициях: ${ami.violationIndices.map((i) => i + 1).join(', ')}.`
            : 'Чередование полярностей верное: постоянная составляющая минимальна, нули не сдвигают баланс.'}
        </p>
      </div>

      <GraphBreakdown
        title="Подробный разбор буфера стаффинга и кода AMI"
        axes="Верхний график: ось X — циклы, ось Y — заполнение буферного регистра (биты). Нижний: полярность импульсов во времени (+1 / 0 / −1)."
        curves={[
          'Чёрная ломаная — уровень заполнения эластичного буфера; пунктиры max/min — пороги вставки или изъятия бита.',
          'Зелёные прямоугольники AMI — чередующиеся полярности единиц; красные — нарушение биполярности (ошибка).',
        ]}
        keyPoints={[
          'Положительный стаффинг (fсч > fз): буфер пустеет → вставляется лишний бит (КСС = 111).',
          'Отрицательный стаффинг (fз > fсч): буфер переполняется → изымается бит (КСС = 000).',
        ]}
        formula="Δf = fсч − fз;   AMI: '0' → 0 В,  '1' → попеременно +U / −U"
        example="При fз = 2048 кбит/с и fсч = 2054 кбит/с буфер медленно опустошается, вызывая вставку бита согласования."
        impact="Нажмите «Внести ошибку» в коде AMI, чтобы увидеть, как две соседние одинаковые полярности сразу обнаруживаются приёмником."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. SDH STM-1 Matrix (9×270) & STM-N Calculator Lab                         */
/* -------------------------------------------------------------------------- */
function StmMatrixLab() {
  const [nLevel, setNLevel] = useState(1);
  const [selectedZone, setSelectedZone] = useState<'rsoh' | 'ptr' | 'msoh' | 'payload'>('payload');
  const stats = useMemo(() => computeStmStats(nLevel), [nLevel]);

  const zoneInfo = {
    rsoh: `RSOH (строки 1–3): ${stats.rsohBytes} байт — синхронизация A1/A2, контроль B1, служебная связь.`,
    ptr: `AU-4 PTR (строка 4): ${stats.ptrBytes} байт — указатель смещения первого байта VC-4 (J1).`,
    msoh: `MSOH (строки 5–9): ${stats.msohBytes} байт — контроль B2, байты защиты APS K1/K2, SSM (S1).`,
    payload: `Payload (9 × ${stats.payloadCols}): ${stats.payloadBytes} байт — полезная скорость ${stats.payloadBitrateMbps} Мбит/с (до ${stats.e1Capacity} потоков E1).`,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--color-ink)]">Уровень модуля:</span>
        <div className="flex flex-wrap gap-1.5">
          {[1, 4, 16, 64, 256].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNLevel(n)}
              aria-pressed={nLevel === n}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium cursor-pointer ${
                nLevel === n
                  ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku)] text-white'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)]'
              }`}
            >
              STM-{n}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive proportional STM-N matrix */}
      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white p-3">
        <svg viewBox="0 0 640 205" className="h-auto w-full min-w-[480px]">
          {/* RSOH */}
          <rect
            x="24"
            y="24"
            width="120"
            height="54"
            rx={4}
            fill={selectedZone === 'rsoh' ? '#FEF3C7' : '#FFFBEB'}
            stroke={selectedZone === 'rsoh' ? '#B45309' : '#D97706'}
            strokeWidth={selectedZone === 'rsoh' ? 2.4 : 1.2}
            className="cursor-pointer"
            onClick={() => setSelectedZone('rsoh')}
          />
          <text x="84" y="48" textAnchor="middle" fontSize="11" fontWeight="600" fill="#92400E" pointerEvents="none">RSOH (1–3)</text>
          <text x="84" y="64" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#92400E" pointerEvents="none">{stats.rsohBytes} Б</text>

          {/* AU-4 PTR */}
          <rect
            x="24"
            y="82"
            width="120"
            height="28"
            rx={4}
            fill={selectedZone === 'ptr' ? '#E0E7FF' : '#EEF2FF'}
            stroke={selectedZone === 'ptr' ? '#4338CA' : '#6366F1'}
            strokeWidth={selectedZone === 'ptr' ? 2.4 : 1.2}
            className="cursor-pointer"
            onClick={() => setSelectedZone('ptr')}
          />
          <text x="84" y="100" textAnchor="middle" fontSize="10" fontWeight="600" fill="#312E81" pointerEvents="none">PTR (стр.4) · {stats.ptrBytes} Б</text>

          {/* MSOH */}
          <rect
            x="24"
            y="114"
            width="120"
            height="72"
            rx={4}
            fill={selectedZone === 'msoh' ? '#FDE68A' : '#FEF9C3'}
            stroke={selectedZone === 'msoh' ? '#B45309' : '#CA8A04'}
            strokeWidth={selectedZone === 'msoh' ? 2.4 : 1.2}
            className="cursor-pointer"
            onClick={() => setSelectedZone('msoh')}
          />
          <text x="84" y="146" textAnchor="middle" fontSize="11" fontWeight="600" fill="#854D0E" pointerEvents="none">MSOH (5–9)</text>
          <text x="84" y="162" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#854D0E" pointerEvents="none">{stats.msohBytes} Б</text>

          {/* Payload */}
          <rect
            x="150"
            y="24"
            width="466"
            height="162"
            rx={4}
            fill={selectedZone === 'payload' ? '#D6EAE2' : '#EDF4F1'}
            stroke={selectedZone === 'payload' ? '#2F5D50' : '#6E9A8B'}
            strokeWidth={selectedZone === 'payload' ? 2.4 : 1.4}
            className="cursor-pointer"
            onClick={() => setSelectedZone('payload')}
          />
          <text x="383" y="96" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E2421" pointerEvents="none">
            Полезная нагрузка (Payload)
          </text>
          <text x="383" y="116" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#2F5D50" pointerEvents="none">
            9 × {stats.payloadCols} = {stats.payloadBytes} байт ({stats.payloadBitrateMbps} Мбит/с)
          </text>
          <text x="383" y="136" textAnchor="middle" fontSize="10.5" fill="#4B5563" pointerEvents="none">
            Вместимость: до {stats.e1Capacity} потоков E1 (2,048 Мбит/с)
          </text>
          <text x="84" y="16" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#5B635E">{stats.sohCols} ст.</text>
          <text x="383" y="16" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#5B635E">{stats.payloadCols} ст. (всего {stats.totalCols})</text>
        </svg>
      </div>

      <p className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/55 px-3 py-2 text-xs text-[var(--color-ink)]">
        {zoneInfo[selectedZone]}
      </p>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MetricCard label="Полная скорость" value={`${formatRu(stats.bitrateMbps)} Мбит/с`} />
        <MetricCard label="Заголовок SOH" value={`${formatRu(stats.sohBitrateMbps)} Мбит/с`} />
        <MetricCard label="Нагрузка Payload" value={`${formatRu(stats.payloadBitrateMbps)} Мбит/с`} />
        <MetricCard label="Потоков E1" value={`${stats.e1Capacity}`} />
      </div>

      <GraphBreakdown
        title="Подробный разбор матрицы кадра STM-N"
        axes="9 строк (передаются сверху вниз) × 270·N столбцов (слева направо). Частота повторения — ровно 8000 кадров/с (125 мкс)."
        curves={[
          'RSOH (строки 1–3) — регенераторный заголовок (читается на каждой промежуточной станции).',
          'AU-4 PTR (строка 4) — указатель H1–H3 начала контейнера VC-4.',
          'MSOH (строки 5–9) — мультиплексорный заголовок (защита APS K1/K2, качество синхронизации S1).',
          'Зелёная зона Payload — полезная нагрузка (VC-4 × N).',
        ]}
        keyPoints={[
          'При росте уровня N (1 → 4 → 16 → 64 → 256) высота всегда остаётся 9 строк, а ширина растёт ровно в N раз.',
        ]}
        formula="B(STM-N) = 9 · 270 · N · 8 · 8000 = 155,52 · N (Мбит/с)"
        example="STM-1: 9 × 270 = 2430 Б → 155,52 Мбит/с (63 E1). STM-64: 9953,28 Мбит/с (4032 E1)."
        impact="Нажимайте на зоны RSOH, PTR, MSOH и Payload, чтобы сопоставить их байты с полной реконструкцией Рис. 27."
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Optical Power Budget + WDM Capacity + OTN RS(255,239) FEC Lab           */
/* -------------------------------------------------------------------------- */
function OpticalWdmOtnLab() {
  const [distanceKm, setDistanceKm] = useState(95);
  const [fiberLoss, setFiberLoss] = useState(0.22);
  const [ampGain, setAmpGain] = useState(0);
  const [channels, setChannels] = useState(80);
  const [clientRate, setClientRate] = useState(9.953);

  const budget = useMemo(
    () =>
      computeOpticalBudget({
        txPowerDbm: 2,
        rxSensitivityDbm: -24,
        distanceKm,
        fiberLossDbPerKm: fiberLoss,
        spliceCount: Math.round(distanceKm / 4),
        spliceLossDb: 0.08,
        connectorCount: 2,
        connectorLossDb: 0.5,
        systemMarginDb: 3,
        amplifierGainDb: ampGain,
        amplifierAtKm: Math.round(distanceKm / 2),
      }),
    [distanceKm, fiberLoss, ampGain]
  );

  const otn = useMemo(() => computeOtnAndWdm(channels, clientRate), [channels, clientRate]);

  const w = 620;
  const h = 155;
  const px = (km: number) => 42 + (km / Math.max(1, distanceKm)) * (w - 66);
  const py = (dbm: number) => 128 - ((dbm - (-32)) / (24 - (-32))) * 108;
  const curvePath = budget.profile
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.km)} ${py(Math.max(-32, Math.min(24, p.powerDbm)))}`)
    .join(' ');
  const sensY = py(-24);

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <h4 className="text-sm font-semibold text-[var(--color-ink)]">
          Оптический энергетический бюджет линии
        </h4>
        <div className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Длина L</span>
              <span className="font-mono font-semibold">{distanceKm} км</span>
            </div>
            <input type="range" min={10} max={200} step={5} value={distanceKm} onChange={(e) => setDistanceKm(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Затухание α</span>
              <span className="font-mono font-semibold">{fiberLoss.toFixed(2)} дБ/км</span>
            </div>
            <input type="range" min={0.18} max={0.45} step={0.01} value={fiberLoss} onChange={(e) => setFiberLoss(parseFloat(e.target.value))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Усилитель EDFA</span>
              <span className="font-mono font-semibold">{ampGain > 0 ? `+${ampGain} дБ` : 'выкл.'}</span>
            </div>
            <input type="range" min={0} max={25} step={5} value={ampGain} onChange={(e) => setAmpGain(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-white p-2.5">
          <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full min-w-[480px]">
            <line x1="42" y1={sensY} x2={w - 24} y2={sensY} stroke="#DC2626" strokeWidth="1.4" strokeDasharray="5 3" />
            <text x={w - 26} y={sensY - 4} textAnchor="end" fontSize="9.5" fill="#B91C1C">
              Чувствительность приёмника Sпр = −24 дБм
            </text>
            <path d={curvePath} fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <text x="8" y={py(2) + 3} fontSize="9" fill="#5B635E">+2</text>
            <text x="8" y={sensY + 3} fontSize="9" fill="#B91C1C">−24</text>
            <text x={w - 24} y="146" textAnchor="end" fontSize="9.5" fill="#5B635E">{distanceKm} км</text>
            <text x="42" y="146" fontSize="9.5" fill="#5B635E">0 км</text>
          </svg>
        </div>

        <p
          className={`rounded-md border px-3 py-2 text-xs font-medium ${
            budget.isLinkViable
              ? 'border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] text-[var(--color-ink)]'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {budget.isLinkViable
            ? `Линия работает: мощность на приёме ${budget.rxPowerDbm} дБм, запас ${budget.powerMarginDb} дБ.`
            : `Не хватает мощности (${budget.powerMarginDb} дБ)! Включите усилитель EDFA или уменьшите длину (предел без усиления ≈ ${budget.maxReachWithoutAmpKm} км).`}
        </p>
      </div>

      {/* WDM + OTN section */}
      <div className="space-y-2.5 border-t border-[var(--color-border)] pt-4">
        <h4 className="text-sm font-semibold text-[var(--color-ink)]">
          Ёмкость DWDM и цифровая обёртка OTN (RS(255,239))
        </h4>
        <div className="grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Каналов λ в волокне</span>
              <span className="font-mono font-semibold">{channels}</span>
            </div>
            <input type="range" min={4} max={128} step={4} value={channels} onChange={(e) => setChannels(parseInt(e.target.value, 10))} className="w-full accent-[var(--color-ryoku)]" />
          </label>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: 'STM-16 (2,488G)', val: 2.488 },
              { label: 'STM-64 (9,953G)', val: 9.953 },
              { label: '100GbE (103,1G)', val: 103.125 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setClientRate(p.val)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  clientRate === p.val
                    ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku)] text-white'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <MetricCard label="Клиент (канал)" value={`${formatRu(otn.clientRateGbps)} Гбит/с`} />
          <MetricCard label="С обёрткой OTU + FEC" value={`${formatRu(otn.otuRateGbps)} Гбит/с`} />
          <MetricCard label="Суммарный клиент" value={`${formatRu(otn.totalClientTbps)} Тбит/с`} />
          <MetricCard label="Линия WDM (OTU)" value={`${formatRu(otn.totalOtuTbps)} Тбит/с`} />
        </div>
      </div>

      <GraphBreakdown
        title="Подробный разбор энергетического бюджета ВОЛС и OTN"
        axes="Ось X — длина оптической линии L (км); ось Y — уровень мощности сигнала P (дБм)."
        curves={[
          'Бирюзовая линия — падение мощности вдоль волокна с учётом затухания α, сварок и коннекторов; скачок вверх в середине — усиление EDFA.',
          'Красная пунктирная линия — порог чувствительности приёмника Sпр = −24 дБм.',
        ]}
        keyPoints={[
          'Линия работоспособна, только если кривая заканчивается выше красного пунктира с запасом ≥ 3 дБ.',
          'Обёртка OTN с FEC RS(255,239) добавляет ~7% избыточности (×255/239), исправляя битовые ошибки и удлиняя пролёт.',
        ]}
        formula="Pпр = Pпер − α·L − Σпотери + G_EDFA ≥ Sпр;   B_OTU ≈ B_клиент · (255/239)"
        example="STM-64 (9,953 Гбит/с) в обёртке OTU2 становится 10,709 Гбит/с; при 80 каналах суммарно ≈ 0,857 Тбит/с."
        impact="Увеличьте длину L свыше 100 км без EDFA — кривая уйдёт под −24 дБм; включите EDFA (+20 дБ), чтобы восстановить запас."
      />
    </div>
  );
}

function GraphBreakdown({
  title,
  axes,
  curves,
  keyPoints,
  formula,
  example,
  impact,
}: {
  title: string;
  axes: string;
  curves: string[];
  keyPoints: string[];
  formula: string;
  example: string;
  impact: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]/60 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-[var(--color-ryoku)]" />
          <span>{title}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--color-ink-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <div className="grid gap-3 border-t border-[var(--color-border)] px-3.5 py-3 text-xs leading-relaxed sm:grid-cols-2">
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Оси и единицы измерения</div>
            <p className="mt-0.5 text-[var(--color-ink-secondary)]">{axes}</p>
          </div>
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Формула расчёта</div>
            <code className="mt-1 block rounded bg-[var(--color-canvas)] px-2 py-1 font-mono text-[11px] text-[var(--color-ryoku)]">
              {formula}
            </code>
          </div>
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Что означают линии и зоны</div>
            <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
              {curves.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Характерные точки</div>
            <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
              {keyPoints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Пример расчёта</div>
            <p className="mt-0.5 text-[var(--color-ink-secondary)]">{example}</p>
          </div>
          <div>
            <div className="font-semibold text-[var(--color-ink)]">Попробуйте изменить</div>
            <p className="mt-0.5 text-[var(--color-ink-secondary)]">{impact}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2">
      <div className="text-[11px] text-[var(--color-ink-muted)]">{label}</div>
      <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--color-ink)]">
        {value}
      </div>
    </div>
  );
}
