'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'VN',
  taxYear: 2026,
  effectiveFrom: '2022-03-01',
  reviewDue: '2026-12-31',
  authority: "Chính phủ · 10/2022/NĐ-CP",
  officialUrl: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/8/33-vbhn-btc.pdf'
});

// Anchor the native step grid at the entered value, including off-grid amounts.
function sliderBounds(value) {
  const step = 0.1;
  const min = Number(((Math.round(value * 1000) % 100) / 1000).toFixed(3));
  const max = Math.min(500, Math.max(30, Math.ceil(value / 30) * 30));
  return { min, max };
}

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Vietnam Statutory Real Estate Transfer Fee Model (2025-2026)
// - Registration Fee (Lệ phí trước bạ): Decree 10/2022/NĐ-CP — 0.5%, cap 500,000,000 VND
// - Personal Income Tax (Thuế TNCN): Circular 111/2013/TT-BTC — 2.0% gross (0% if sole house / direct family)
// - Notary Fee (Phí công chứng): Circular 257/2016/TT-BTC Art. 4.2.a — 8 progressive tiers, cap 70,000,000 VND

const BILLION = 1_000_000_000;
const MILLION = 1_000_000;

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

function computeNotaryFee(taxBaseVnd) {
  const value = Math.max(0, Number(taxBaseVnd) || 0);
  if (value < 50 * MILLION) {
    return { fee: 50_000, tierIndex: 1, ratePct: 0, base: 50_000, excessOver: 0, capped: false };
  }
  if (value <= 100 * MILLION) {
    return { fee: 100_000, tierIndex: 2, ratePct: 0, base: 100_000, excessOver: 0, capped: false };
  }
  if (value <= 1 * BILLION) {
    return { fee: Math.round(value * 0.001), tierIndex: 3, ratePct: 0.1, base: 0, excessOver: 0, capped: false };
  }
  if (value <= 3 * BILLION) {
    return { fee: Math.round(1_000_000 + (value - 1 * BILLION) * 0.0006), tierIndex: 4, ratePct: 0.06, base: 1_000_000, excessOver: 1 * BILLION, capped: false };
  }
  if (value <= 5 * BILLION) {
    return { fee: Math.round(2_200_000 + (value - 3 * BILLION) * 0.0005), tierIndex: 5, ratePct: 0.05, base: 2_200_000, excessOver: 3 * BILLION, capped: false };
  }
  if (value <= 10 * BILLION) {
    return { fee: Math.round(3_200_000 + (value - 5 * BILLION) * 0.0004), tierIndex: 6, ratePct: 0.04, base: 3_200_000, excessOver: 5 * BILLION, capped: false };
  }
  if (value <= 100 * BILLION) {
    return { fee: Math.round(5_200_000 + (value - 10 * BILLION) * 0.0003), tierIndex: 7, ratePct: 0.03, base: 5_200_000, excessOver: 10 * BILLION, capped: false };
  }
  const rawFee = Math.round(32_200_000 + (value - 100 * BILLION) * 0.0002);
  const capped = rawFee >= NOTARY_CAP;
  return { fee: Math.min(NOTARY_CAP, rawFee), tierIndex: 8, ratePct: 0.02, base: 32_200_000, excessOver: 100 * BILLION, capped };
}

function computeRegistrationFee(taxBaseVnd) {
  const value = Math.max(0, Number(taxBaseVnd) || 0);
  const rawFee = Math.round(value * REG_FEE_RATE);
  const capped = rawFee >= REG_FEE_CAP;
  return { fee: Math.min(REG_FEE_CAP, rawFee), rawFee, capped };
}

function computePit(taxBaseVnd, pitExempt = false) {
  const value = Math.max(0, Number(taxBaseVnd) || 0);
  if (pitExempt) return { fee: 0, rate: 0, exempt: true };
  return { fee: Math.round(value * PIT_RATE), rate: PIT_RATE, exempt: false };
}

function evaluateTransfer(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const contractVnd = Math.round(config.contractBil * BILLION);
  const stateFloorVnd = Math.round(config.stateFloorBil * BILLION);
  const usedStateFloor = stateFloorVnd > contractVnd;
  const taxBaseVnd = Math.max(contractVnd, stateFloorVnd);

  const reg = computeRegistrationFee(taxBaseVnd);
  const pit = computePit(taxBaseVnd, config.pitExempt);
  const notary = computeNotaryFee(taxBaseVnd);

  const totalFee = reg.fee + pit.fee + notary.fee;
  const effectivePct = taxBaseVnd > 0 ? (totalFee / taxBaseVnd) * 100 : 0;

  let buyerTotal = 0;
  let sellerTotal = 0;
  if (config.splitMode === 'buyerAll') {
    buyerTotal = totalFee;
    sellerTotal = 0;
  } else if (config.splitMode === 'buyerRegNotary') {
    buyerTotal = reg.fee + notary.fee;
    sellerTotal = pit.fee;
  } else {
    const buyerNotary = Math.round(notary.fee / 2);
    const sellerNotary = notary.fee - buyerNotary;
    buyerTotal = reg.fee + buyerNotary;
    sellerTotal = pit.fee + sellerNotary;
  }

  const buyerPct = totalFee > 0 ? (buyerTotal / totalFee) * 100 : 0;
  const sellerPct = totalFee > 0 ? 100 - buyerPct : 0;

  return {
    config,
    contractVnd,
    stateFloorVnd,
    taxBaseVnd,
    usedStateFloor,
    reg,
    pit,
    notary,
    totalFee,
    effectivePct,
    buyerTotal,
    sellerTotal,
    buyerPct,
    sellerPct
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
    buildEffectiveCurve
  };
}
