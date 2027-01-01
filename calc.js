'use strict';

// Adapter wrapping the compiled self-contained calculator-kit engine (R236 single-repo).
// All statutory formulas live declaratively in tools/calculator-kit/descriptor.json
// and are compiled into calc-descriptor.js + calc-kit.js.
const _calcKit = (typeof globalThis !== 'undefined' && globalThis.CalculatorKit)
  ? globalThis.CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _calcDescriptor = (typeof globalThis !== 'undefined' && globalThis.CalculatorDescriptor)
  ? globalThis.CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_calcKit || !_calcDescriptor) {
  throw new Error('Missing CalculatorKit runtime or CalculatorDescriptor payload.');
}

const _engine = _calcKit.createCalculatorEngine(_calcDescriptor);

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'VN',
  taxYear: 2026,
  effectiveFrom: '2022-03-01',
  reviewDue: '2026-12-31',
  timeZone: 'Asia/Ho_Chi_Minh',
  authority: "Chính phủ · 10/2022/NĐ-CP",
  officialUrl: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/8/33-vbhn-btc.pdf'
});

// Anchor the native step grid at the entered value, including off-grid amounts.
function sliderBounds(value) {
  const min = Number(((Math.round(value * 1000) % 100) / 1000).toFixed(3));
  const max = Math.min(500, Math.max(30, Math.ceil(value / 30) * 30));
  return { min, max };
}

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7 (Asia/Ho_Chi_Minh), including at the year boundary.
  return _calcKit.checkLawReviewDue(LAW_META, now).due;
}

const BILLION = 1_000_000_000;
const MILLION = 1_000_000;
const MAX_VND = 500_000_000_000n;

const REG_FEE_RATE = 0.005;
const REG_FEE_CAP = 500 * MILLION;
const PIT_RATE = 0.02;
const NOTARY_CAP = 70 * MILLION;

const VALID_SPLIT_MODES = Object.freeze(['standard', 'buyerAll', 'buyerRegNotary']);

const NOTARY_TIERS = Object.freeze([
  { id: 1, min: 0, max: 50 * MILLION, base: 50_000, rate: 0, excessOver: 0, label: '< 50M' },
  { id: 2, min: 50 * MILLION, max: 100 * MILLION, base: 100_000, rate: 0, excessOver: 0, label: '50M – 100M' },
  { id: 3, min: 100 * MILLION, max: 1 * BILLION, base: 0, rate: 0.001, excessOver: 0, label: '100M – 1B' },
  { id: 4, min: 1 * BILLION, max: 3 * BILLION, base: 1_000_000, rate: 0.0006, excessOver: 1 * BILLION, label: '1B – 3B' },
  { id: 5, min: 3 * BILLION, max: 5 * BILLION, base: 2_200_000, rate: 0.0005, excessOver: 3 * BILLION, label: '3B – 5B' },
  { id: 6, min: 5 * BILLION, max: 10 * BILLION, base: 3_200_000, rate: 0.0004, excessOver: 5 * BILLION, label: '5B – 10B' },
  { id: 7, min: 10 * BILLION, max: 100 * BILLION, base: 5_200_000, rate: 0.0003, excessOver: 10 * BILLION, label: '10B – 100B' },
  { id: 8, min: 100 * BILLION, max: Infinity, base: 32_200_000, rate: 0.0002, excessOver: 100 * BILLION, label: '> 100B' }
]);

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const contractBil = clampNumber(raw.contractBil, 0.04, 500, 3.5);
  const stateFloorBil = clampNumber(raw.stateFloorBil, 0, 500, 0);
  const splitMode = VALID_SPLIT_MODES.includes(raw.splitMode) ? raw.splitMode : 'standard';
  const pitExempt = Boolean(raw.pitExempt);
  return {
    contractBil: Math.round(contractBil * 1000) / 1000,
    stateFloorBil: Math.round(stateFloorBil * 1000) / 1000,
    splitMode,
    pitExempt
  };
}

function bilToVndBigInt(bil) {
  return BigInt(Math.round(bil * 1000)) * 1_000_000n;
}

function toClampedVndBigInt(val) {
  if (typeof val === 'bigint') {
    if (val < 0n) return 0n;
    return val > MAX_VND ? MAX_VND : val;
  }
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 0n;
  const rounded = BigInt(Math.round(num));
  return rounded > MAX_VND ? MAX_VND : rounded;
}

function evaluateRawVnd({ contractPriceVnd, officialTablePriceVnd = 0n, splitMode = 'standard', isSoleResidenceExempt = false }) {
  const cBig = toClampedVndBigInt(contractPriceVnd);
  const fBig = toClampedVndBigInt(officialTablePriceVnd);
  const mode = VALID_SPLIT_MODES.includes(splitMode) ? splitMode : 'standard';
  const exempt = Boolean(isSoleResidenceExempt);

  if (cBig === 0n && fBig === 0n) {
    return {
      taxBaseVnd: 0,
      usedStateFloor: false,
      reg: { fee: 0, rawFee: 0, capped: false },
      pit: { fee: 0, rate: exempt ? 0 : PIT_RATE, exempt },
      notary: { fee: 50_000, tierIndex: 1, ratePct: 0, base: 50_000, excessOver: 0, capped: false },
      totalFee: 50_000,
      effectivePct: 0,
      buyerTotal: mode === 'standard' ? 25_000 : 50_000,
      sellerTotal: mode === 'standard' ? 25_000 : 0,
      buyerPct: mode === 'standard' ? 50 : 100,
      sellerPct: mode === 'standard' ? 50 : 0
    };
  }

  const effectiveContract = cBig === 0n ? fBig : cBig;
  const res = _engine.evaluate({
    contractPriceVnd: effectiveContract.toString(),
    officialTablePriceVnd: fBig.toString(),
    isSoleResidenceExempt: exempt,
    splitMode: mode
  });

  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error(`CalculatorKit evaluation failed: ${res.reason || res.status}`);
  }

  const out = res.snapshot.outputs;
  const taxBaseVnd = Number(out.taxBaseVnd);
  const usedStateFloor = cBig === 0n ? fBig > 0n : Boolean(out.usedStateFloor);
  const regFee = Number(out.buyerRegFeeVnd);
  const regFeeRaw = Number(res.outputs.buyerRegFeeVnd && taxBaseVnd > 0 ? Math.round(taxBaseVnd * REG_FEE_RATE) : 0);
  const pitFee = Number(out.sellerPitVnd);
  const notaryFee = Number(out.notaryFeeVnd);
  const tierIndex = Number(out.notaryTierIndex);
  const tierMeta = NOTARY_TIERS[tierIndex - 1] || NOTARY_TIERS[0];
  const totalFee = Number(out.totalFeeVnd);
  const buyerTotal = Number(out.buyerTotalVnd);
  const sellerTotal = Number(out.sellerTotalVnd);
  const effectivePct = taxBaseVnd > 0 ? (totalFee / taxBaseVnd) * 100 : 0;
  const buyerPct = totalFee > 0 ? (buyerTotal / totalFee) * 100 : 0;
  const sellerPct = totalFee > 0 ? 100 - buyerPct : 0;

  return {
    taxBaseVnd,
    usedStateFloor,
    reg: { fee: regFee, rawFee: regFeeRaw, capped: Boolean(out.regFeeCapped) },
    pit: { fee: pitFee, rate: exempt ? 0 : PIT_RATE, exempt },
    notary: {
      fee: notaryFee,
      tierIndex,
      ratePct: Number((tierMeta.rate * 100).toFixed(4)),
      base: tierMeta.base,
      excessOver: tierMeta.excessOver,
      capped: Boolean(out.notaryFeeCapped)
    },
    totalFee,
    effectivePct,
    buyerTotal,
    sellerTotal,
    buyerPct,
    sellerPct
  };
}

function computeNotaryFee(taxBaseVnd) {
  return evaluateRawVnd({ contractPriceVnd: taxBaseVnd }).notary;
}

function computeRegistrationFee(taxBaseVnd) {
  return evaluateRawVnd({ contractPriceVnd: taxBaseVnd }).reg;
}

function computePit(taxBaseVnd, pitExempt = false) {
  return evaluateRawVnd({ contractPriceVnd: taxBaseVnd, isSoleResidenceExempt: pitExempt }).pit;
}

function evaluateTransfer(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const contractVndBig = bilToVndBigInt(config.contractBil);
  const stateFloorVndBig = bilToVndBigInt(config.stateFloorBil);
  const core = evaluateRawVnd({
    contractPriceVnd: contractVndBig,
    officialTablePriceVnd: stateFloorVndBig,
    splitMode: config.splitMode,
    isSoleResidenceExempt: config.pitExempt
  });
  return {
    config,
    contractVnd: Number(contractVndBig),
    stateFloorVnd: Number(stateFloorVndBig),
    ...core
  };
}

function buildEffectiveCurve(pitExempt = false) {
  const sampleBils = [
    0.1, 0.2, 0.5, 1, 1.5, 2, 3, 5, 7, 10, 15, 20, 30, 50, 75, 100, 120, 150, 200, 289, 350
  ];
  return sampleBils.map(bil => {
    const res = evaluateTransfer({ contractBil: bil, stateFloorBil: 0, splitMode: 'standard', pitExempt });
    return {
      bil,
      vnd: res.taxBaseVnd,
      totalFee: res.totalFee,
      effectivePct: res.effectivePct,
      regCapped: res.reg.capped,
      notaryCapped: res.notary.capped
    };
  });
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview, sliderBounds,
    BILLION,
    MILLION,
    REG_FEE_RATE,
    REG_FEE_CAP,
    PIT_RATE,
    NOTARY_CAP,
    NOTARY_TIERS,
    normalizeConfig,
    computeNotaryFee,
    computeRegistrationFee,
    computePit,
    evaluateTransfer,
    evaluateTransferVnd: evaluateRawVnd,
    buildEffectiveCurve
  };
}
