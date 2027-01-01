/**
 * Pure deterministic calculation and simulation engines for the Ryoku Visual Learning System.
 * Zero React dependencies — directly unit-tested with node:test.
 */

export interface SamplingSpectrumResult {
  fMaxKHz: number;
  fSampleKHz: number;
  bitsPerSample: number;
  minSampleKHz: number;
  samplePeriodUs: number;
  bitrateKbps: number;
  levels: number;
  /** Guard band width (f_s - 2*f_max) in kHz; negative indicates aliasing overlap */
  guardBandKHz: number;
  hasAliasing: boolean;
  /** Folded-back frequency when aliasing occurs (|f_s - f_max|) */
  foldbackKHz: number | null;
  statusText: string;
}

export function computeSamplingSpectrum(
  fMaxKHz: number,
  fSampleKHz: number,
  bitsPerSample: number
): SamplingSpectrumResult {
  const safeMax = Math.max(0.5, fMaxKHz);
  const safeFs = Math.max(1, fSampleKHz);
  const safeBits = Math.max(1, Math.min(16, Math.round(bitsPerSample)));

  const minSampleKHz = +(2 * safeMax).toFixed(2);
  const samplePeriodUs = +(1000 / safeFs).toFixed(2);
  const bitrateKbps = +(safeFs * safeBits).toFixed(2);
  const levels = Math.pow(2, safeBits);
  const guardBandKHz = +(safeFs - 2 * safeMax).toFixed(2);
  const hasAliasing = guardBandKHz < 0;
  const foldbackKHz = hasAliasing ? +Math.abs(safeFs - safeMax).toFixed(2) : null;

  let statusText: string;
  if (guardBandKHz > 0) {
    statusText = `Условие Котельникова выполнено: между спектрами есть защитная полоса ${guardBandKHz} кГц.`;
  } else if (guardBandKHz === 0) {
    statusText = 'Граничный режим (fд = 2·fв): спектры касаются вплотную, для реального ФНЧ нужен запас.';
  } else {
    statusText = `Наложение спектров (алиасинг): перекрытие ${Math.abs(guardBandKHz)} кГц, верхняя частота отражается в ${foldbackKHz} кГц.`;
  }

  return {
    fMaxKHz: safeMax,
    fSampleKHz: safeFs,
    bitsPerSample: safeBits,
    minSampleKHz,
    samplePeriodUs,
    bitrateKbps,
    levels,
    guardBandKHz,
    hasAliasing,
    foldbackKHz,
    statusText,
  };
}

export interface QuantizationResult {
  uLimit: number;
  bits: number;
  levels: number;
  stepDelta: number;
  uSample: number;
  isClipped: boolean;
  levelIndex: number;
  quantizedValue: number;
  absError: number;
  relErrorPercent: number;
  noisePower: number;
  snrDb: number;
  codeBinary: string;
  staircase: Array<{ x: number; y: number }>;
}

export function computeQuantization(
  uLimit: number,
  bits: number,
  uSample: number
): QuantizationResult {
  const safeLimit = Math.max(0.5, uLimit);
  const safeBits = Math.max(2, Math.min(8, Math.round(bits)));
  const levels = Math.pow(2, safeBits);
  const stepDelta = +((2 * safeLimit) / levels).toFixed(4);

  const clamped = Math.max(-safeLimit, Math.min(safeLimit, uSample));
  const isClipped = Math.abs(uSample) > safeLimit;

  const rawIndex = Math.floor((clamped + safeLimit) / stepDelta);
  const levelIndex = Math.max(0, Math.min(levels - 1, rawIndex));
  const quantizedValue = +(-safeLimit + (levelIndex + 0.5) * stepDelta).toFixed(4);
  const absError = +(uSample - quantizedValue).toFixed(4);
  const relErrorPercent =
    Math.abs(uSample) > 0.0001
      ? +((Math.abs(absError) / Math.abs(uSample)) * 100).toFixed(2)
      : 0;

  const noisePower = +((stepDelta * stepDelta) / 12).toFixed(6);
  // Theoretical uniform quantizer SNR ≈ 6.02·n + 1.76 dB
  const snrDb = +(6.02 * safeBits + 1.76).toFixed(2);
  const codeBinary = levelIndex.toString(2).padStart(safeBits, '0');

  // Build compact staircase points (capped to <= 64 visual steps for crisp SVG rendering)
  const drawSteps = Math.min(levels, 32);
  const drawStepVal = (2 * safeLimit) / drawSteps;
  const staircase: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < drawSteps; i++) {
    const x0 = -safeLimit + i * drawStepVal;
    const x1 = x0 + drawStepVal;
    const yMid = x0 + drawStepVal / 2;
    staircase.push({ x: +x0.toFixed(3), y: +yMid.toFixed(3) });
    staircase.push({ x: +x1.toFixed(3), y: +yMid.toFixed(3) });
  }

  return {
    uLimit: safeLimit,
    bits: safeBits,
    levels,
    stepDelta,
    uSample,
    isClipped,
    levelIndex,
    quantizedValue,
    absError,
    relErrorPercent,
    noisePower,
    snrDb,
    codeBinary,
    staircase,
  };
}

export interface CoderStepRow {
  bitNumber: number;
  label: string;
  weightDelta: number;
  referenceDelta: number;
  residualBefore: number;
  decision: '0' | '1';
  residualAfter: number;
  explanation: string;
}

export interface CoderResult {
  uInUnits: number;
  bipolar: boolean;
  codeword: string;
  signBit: '0' | '1' | null;
  magnitudeBits: string;
  reconstructedDelta: number;
  finalResidualDelta: number;
  rows: CoderStepRow[];
}

/**
 * Exact 8-bit successive-approximation coder matching textbook Tables 1 & 2.
 * Unipolar range: [0, 255Δ] (weights 128, 64, 32, 16, 8, 4, 2, 1).
 * Bipolar range: [-127Δ, +127Δ] (bit 1 = sign: '1' for '+', '0' for '-'; bits 2..8 = weights 64..1? Wait:
 * let's match textbook Table 2 where U = -105.3Δ -> sign '0' + 7 magnitude bits 1101001 = 105Δ!).
 */
export function computeCoderSteps(uInUnits: number, bipolar: boolean): CoderResult {
  const rows: CoderStepRow[] = [];

  if (!bipolar) {
    const clamped = Math.max(0, Math.min(255.9, uInUnits));
    let remaining = +clamped.toFixed(3);
    let reconstructed = 0;
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    const bits: Array<'0' | '1'> = [];

    weights.forEach((w, idx) => {
      const bitNum = idx + 1;
      const before = +remaining.toFixed(3);
      const isOne = before >= w;
      const bit: '0' | '1' = isOne ? '1' : '0';
      bits.push(bit);
      if (isOne) {
        remaining = +(remaining - w).toFixed(3);
        reconstructed += w;
      }
      rows.push({
        bitNumber: bitNum,
        label: `Разряд ${bitNum} (вес ${w}Δ)`,
        weightDelta: w,
        referenceDelta: w,
        residualBefore: before,
        decision: bit,
        residualAfter: +remaining.toFixed(3),
        explanation: isOne
          ? `${before}Δ ≥ ${w}Δ → записываем «1», вычитаем ${w}Δ.`
          : `${before}Δ < ${w}Δ → записываем «0», остаток сохраняется.`,
      });
    });

    const codeword = bits.join('');
    return {
      uInUnits: +clamped.toFixed(3),
      bipolar: false,
      codeword,
      signBit: null,
      magnitudeBits: codeword,
      reconstructedDelta: reconstructed,
      finalResidualDelta: +remaining.toFixed(3),
      rows,
    };
  }

  // Bipolar (Table 2 style): sign bit ('1' = positive, '0' = negative) + 7 magnitude bits (64..1)
  const clamped = Math.max(-127.9, Math.min(127.9, uInUnits));
  const isPositive = clamped >= 0;
  const signBit: '0' | '1' = isPositive ? '1' : '0';
  let remaining = +Math.abs(clamped).toFixed(3);
  let magnitudeSum = 0;

  rows.push({
    bitNumber: 1,
    label: 'Разряд 1 (знаковый)',
    weightDelta: 0,
    referenceDelta: 0,
    residualBefore: +clamped.toFixed(3),
    decision: signBit,
    residualAfter: remaining,
    explanation: isPositive
      ? `Uаим ≥ 0 → полярность положительная, знаковый бит «1». Далее кодируем модуль ${remaining}Δ.`
      : `Uаим < 0 → полярность отрицательная, знаковый бит «0». Далее кодируем модуль ${remaining}Δ.`,
  });

  const weights = [64, 32, 16, 8, 4, 2, 1];
  const magBits: Array<'0' | '1'> = [];

  weights.forEach((w, idx) => {
    const bitNum = idx + 2;
    const before = +remaining.toFixed(3);
    const isOne = before >= w;
    const bit: '0' | '1' = isOne ? '1' : '0';
    magBits.push(bit);
    if (isOne) {
      remaining = +(remaining - w).toFixed(3);
      magnitudeSum += w;
    }
    rows.push({
      bitNumber: bitNum,
      label: `Разряд ${bitNum} (вес ${w}Δ)`,
      weightDelta: w,
      referenceDelta: w,
      residualBefore: before,
      decision: bit,
      residualAfter: +remaining.toFixed(3),
      explanation: isOne
        ? `|остаток| ${before}Δ ≥ ${w}Δ → «1», вычитаем ${w}Δ.`
        : `|остаток| ${before}Δ < ${w}Δ → «0», переходим к меньшему эталону.`,
    });
  });

  const magnitudeBits = magBits.join('');
  return {
    uInUnits: +clamped.toFixed(3),
    bipolar: true,
    codeword: signBit + magnitudeBits,
    signBit,
    magnitudeBits,
    reconstructedDelta: isPositive ? magnitudeSum : -magnitudeSum,
    finalResidualDelta: +remaining.toFixed(3),
    rows,
  };
}

export interface StuffingStepPoint {
  cycle: number;
  bufferFillBits: number;
  phaseDriftMs: number;
  event: 'none' | 'positive_stuff' | 'negative_stuff';
  kss: '000' | '111' | '—';
}

export interface StuffingResult {
  fWriteKbps: number;
  fReadKbps: number;
  deltaFreqHz: number;
  stuffingType: 'positive' | 'negative' | 'synchronized';
  periodCycles: number | null;
  points: StuffingStepPoint[];
  summary: string;
}

export function computeStuffingSimulation(
  fWriteKbps: number,
  fReadKbps: number,
  cycles = 24
): StuffingResult {
  const safeWrite = Math.max(100, fWriteKbps);
  const safeRead = Math.max(100, fReadKbps);
  const deltaKbps = safeRead - safeWrite; // positive => read faster than write => positive stuffing
  const deltaFreqHz = Math.round(deltaKbps * 1000);
  const stuffingType: 'positive' | 'negative' | 'synchronized' =
    Math.abs(deltaKbps) < 0.005 ? 'synchronized' : deltaKbps > 0 ? 'positive' : 'negative';

  // Simplified pedagogical frame duration of 0.125 ms (8000 frames/s) for clear buffer drift visualization
  const stepDrainBits = deltaKbps * 0.125;
  let bufferFill = 2.0; // center level in bits
  const points: StuffingStepPoint[] = [];
  let stuffEvents = 0;

  for (let c = 0; c < cycles; c++) {
    bufferFill = +(bufferFill - stepDrainBits).toFixed(3);
    let event: StuffingStepPoint['event'] = 'none';
    let kss: StuffingStepPoint['kss'] = '—';

    if (bufferFill <= 0.8) {
      event = 'positive_stuff';
      kss = '111';
      bufferFill = +(bufferFill + 1.0).toFixed(3);
      stuffEvents++;
    } else if (bufferFill >= 3.2) {
      event = 'negative_stuff';
      kss = '000';
      bufferFill = +(bufferFill - 1.0).toFixed(3);
      stuffEvents++;
    }

    const phaseDriftMs = +((bufferFill - 2.0) / safeRead).toFixed(5);
    points.push({
      cycle: c + 1,
      bufferFillBits: bufferFill,
      phaseDriftMs,
      event,
      kss,
    });
  }

  const periodCycles =
    stuffEvents > 0 && Math.abs(stepDrainBits) > 0.0001
      ? +(1 / Math.abs(stepDrainBits)).toFixed(2)
      : null;

  let summary: string;
  if (stuffingType === 'synchronized') {
    summary = 'Частоты записи и считывания совпадают — уровень буферной памяти стабилен, стаффинг не требуется.';
  } else if (stuffingType === 'positive') {
    summary = `Положительное выравнивание: fсч > fз на ${Math.abs(deltaKbps).toFixed(2)} кбит/с. При опустошении буфера вставляется лишний бит (КСС «111»).`;
  } else {
    summary = `Отрицательное выравнивание: fз > fсч на ${Math.abs(deltaKbps).toFixed(2)} кбит/с. При переполнении буфера бит переносится в служебную позицию (КСС «000»).`;
  }

  return {
    fWriteKbps: safeWrite,
    fReadKbps: safeRead,
    deltaFreqHz,
    stuffingType,
    periodCycles,
    points,
    summary,
  };
}

export interface StmStats {
  level: number;
  name: string;
  rows: number;
  totalCols: number;
  sohCols: number;
  payloadCols: number;
  totalBytes: number;
  rsohBytes: number;
  ptrBytes: number;
  msohBytes: number;
  sohBytes: number;
  payloadBytes: number;
  bitrateMbps: number;
  sohBitrateMbps: number;
  payloadBitrateMbps: number;
  e1Capacity: number;
}

export function computeStmStats(nLevel: number): StmStats {
  const safeN = Math.max(1, Math.round(nLevel));
  const rows = 9;
  const sohCols = 9 * safeN;
  const payloadCols = 261 * safeN;
  const totalCols = 270 * safeN;
  const rsohBytes = 3 * 9 * safeN;
  const ptrBytes = 1 * 9 * safeN;
  const msohBytes = 5 * 9 * safeN;
  const sohBytes = rsohBytes + ptrBytes + msohBytes; // 81 * N
  const payloadBytes = rows * payloadCols; // 2349 * N
  const totalBytes = rows * totalCols; // 2430 * N

  const frameRateHz = 8000;
  const bitrateMbps = +((totalBytes * 8 * frameRateHz) / 1_000_000).toFixed(3);
  const sohBitrateMbps = +((sohBytes * 8 * frameRateHz) / 1_000_000).toFixed(3);
  const payloadBitrateMbps = +((payloadBytes * 8 * frameRateHz) / 1_000_000).toFixed(3);

  return {
    level: safeN,
    name: `STM-${safeN}`,
    rows,
    totalCols,
    sohCols,
    payloadCols,
    totalBytes,
    rsohBytes,
    ptrBytes,
    msohBytes,
    sohBytes,
    payloadBytes,
    bitrateMbps,
    sohBitrateMbps,
    payloadBitrateMbps,
    e1Capacity: 63 * safeN,
  };
}

export interface OpticalBudgetParams {
  txPowerDbm: number;
  rxSensitivityDbm: number;
  distanceKm: number;
  fiberLossDbPerKm: number;
  spliceCount: number;
  spliceLossDb: number;
  connectorCount: number;
  connectorLossDb: number;
  systemMarginDb: number;
  amplifierGainDb: number;
  amplifierAtKm: number;
}

export interface OpticalBudgetResult {
  totalLossDb: number;
  rxPowerDbm: number;
  powerMarginDb: number;
  isLinkViable: boolean;
  maxReachWithoutAmpKm: number;
  profile: Array<{ km: number; powerDbm: number; note?: string }>;
}

export function computeOpticalBudget(params: OpticalBudgetParams): OpticalBudgetResult {
  const safeDist = Math.max(1, params.distanceKm);
  const safeAtten = Math.max(0.05, params.fiberLossDbPerKm);
  const passiveLoss =
    params.spliceCount * params.spliceLossDb +
    params.connectorCount * params.connectorLossDb +
    params.systemMarginDb;
  const totalLossDb = +(safeDist * safeAtten + passiveLoss).toFixed(2);
  const rxPowerDbm = +(params.txPowerDbm + params.amplifierGainDb - totalLossDb).toFixed(2);
  const powerMarginDb = +(rxPowerDbm - params.rxSensitivityDbm).toFixed(2);
  const maxBudget = params.txPowerDbm - params.rxSensitivityDbm - passiveLoss;
  const maxReachWithoutAmpKm = Math.max(0, +(maxBudget / safeAtten).toFixed(1));

  // Build distance profile with optional optical amplifier jump
  const steps = 10;
  const ampPos = Math.min(safeDist - 1, Math.max(1, params.amplifierAtKm));
  const profile: OpticalBudgetResult['profile'] = [];
  const fixedEntryLoss = (params.connectorCount * params.connectorLossDb) / 2;
  const fixedExitLoss = params.connectorCount * params.connectorLossDb - fixedEntryLoss + params.systemMarginDb;
  const spliceLossTotal = params.spliceCount * params.spliceLossDb;

  let ampApplied = false;
  for (let i = 0; i <= steps; i++) {
    const km = +((safeDist * i) / steps).toFixed(1);
    let p =
      params.txPowerDbm -
      fixedEntryLoss -
      km * safeAtten -
      (spliceLossTotal * km) / safeDist;
    if (params.amplifierGainDb > 0 && km >= ampPos) {
      if (!ampApplied) {
        profile.push({ km: ampPos, powerDbm: +(p).toFixed(2), note: 'Вход усилителя' });
        p += params.amplifierGainDb;
        profile.push({ km: ampPos, powerDbm: +p.toFixed(2), note: `Усиление +${params.amplifierGainDb} дБ` });
        ampApplied = true;
      } else {
        p += params.amplifierGainDb;
      }
    }
    if (i === steps) {
      p -= fixedExitLoss;
      profile.push({ km, powerDbm: +p.toFixed(2), note: 'Вход приёмника' });
    } else {
      profile.push({ km, powerDbm: +p.toFixed(2) });
    }
  }

  return {
    totalLossDb,
    rxPowerDbm,
    powerMarginDb,
    isLinkViable: powerMarginDb >= 0,
    maxReachWithoutAmpKm,
    profile,
  };
}

export interface OtnWdmResult {
  channels: number;
  clientRateGbps: number;
  totalClientTbps: number;
  otuRateGbps: number;
  totalOtuTbps: number;
  fecOverheadPercent: number;
  fecFactorLabel: string;
}

/**
 * Exact ITU-T G.709 OTN digital wrapper overhead: RS(255,239) = 255/239 (~6.7% FEC + ~0.4% OH ≈ 255/238).
 * For STM-64 (9.953 Гбит/с): 9.953 * (255/237) = 10.709 Гбит/с (OTU2)!
 */
export function computeOtnAndWdm(channels: number, clientRateGbps: number): OtnWdmResult {
  const safeCh = Math.max(1, Math.round(channels));
  const safeRate = Math.max(0.1, clientRateGbps);
  // G.709 standard ratio for OTU2 (STM-64 -> 10.709) is 255/237
  const g709Factor = 255 / 237;
  const otuRateGbps = +(safeRate * g709Factor).toFixed(3);
  const fecOverheadPercent = +((g709Factor - 1) * 100).toFixed(2);

  return {
    channels: safeCh,
    clientRateGbps: safeRate,
    totalClientTbps: +((safeCh * safeRate) / 1000).toFixed(3),
    otuRateGbps,
    totalOtuTbps: +((safeCh * otuRateGbps) / 1000).toFixed(3),
    fecOverheadPercent,
    fecFactorLabel: 'RS(255,239) + служебный заголовок (×255/237)',
  };
}

export interface AmiSymbol {
  index: number;
  bit: '0' | '1';
  level: -1 | 0 | 1;
  isErrorInjected: boolean;
  violation: boolean;
}

export function computeAmiEncoding(bitString: string, errorIndex: number | null = null): {
  symbols: AmiSymbol[];
  violationIndices: number[];
  dcBalance: number;
} {
  const clean = bitString.replace(/[^01]/g, '').slice(0, 16) || '10110010';
  const symbols: AmiSymbol[] = [];
  let nextPolarity: 1 | -1 = 1;
  let lastNonZeroLevel: 1 | -1 | null = null;
  const violationIndices: number[] = [];
  let dcBalance = 0;

  for (let i = 0; i < clean.length; i++) {
    const bit = clean[i] as '0' | '1';
    let level: -1 | 0 | 1 = 0;
    if (bit === '1') {
      level = nextPolarity;
      nextPolarity = nextPolarity === 1 ? -1 : 1;
    }

    const isErrorInjected = errorIndex === i;
    if (isErrorInjected) {
      // Simulate channel polarity flip on a '1' or spurious pulse on a '0'
      if (bit === '1') {
        level = (level * -1) as -1 | 1;
      } else {
        level = lastNonZeroLevel ?? 1;
      }
    }

    let violation = false;
    if (level !== 0) {
      if (lastNonZeroLevel !== null && level === lastNonZeroLevel) {
        violation = true;
        violationIndices.push(i);
      }
      lastNonZeroLevel = level;
    }
    dcBalance += level;

    symbols.push({ index: i, bit, level, isErrorInjected, violation });
  }

  return { symbols, violationIndices, dcBalance };
}
