'use strict';

const el = id => document.getElementById(id);
const storageKey = 'vn-property-fee.language';
const stateKey = 'vn-property-fee.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  contractBil: 3.5,
  stateFloorBil: 0,
  splitMode: 'standard',
  pitExempt: false
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatVnd(amount) {
  return Math.round(amount).toLocaleString('en-US') + ' ₫';
}

function formatVndPlain(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function formatBil(bil, lang) {
  const num = Number(bil.toFixed(2));
  return lang === 'vi' ? `${num} tỷ` : `${num}B`;
}

function copyLocally(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.style.cssText = 'position:fixed;top:0;opacity:0';
  const previous = document.activeElement;
  (document.querySelector('dialog[open]') || document.body).append(area);
  try {
    area.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    previous?.focus({preventScroll: true});
  }
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'Đã đến hạn rà soát. Hãy kiểm tra thông báo chính thức mới nhất trước khi dùng kết quả.';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const more = el('moreApps');
  if (more && t.moreAppsAria) more.setAttribute('aria-label', t.moreAppsAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'vn-property-fee', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

const MIN_LOG_BIL = Math.log10(0.04);
const MAX_LOG_BIL = Math.log10(500);

function renderChart(result) {
  const svg = el('rateSvg');
  if (!svg) return;
  const W = 640;
  const H = 210;
  const pad = { top: 26, right: 20, bottom: 28, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxPct = result.config.pitExempt ? 1.0 : 3.0;
  const minPct = 0;

  const xOf = bil => {
    const clamped = Math.min(500, Math.max(0.04, bil));
    const ratio = (Math.log10(clamped) - MIN_LOG_BIL) / (MAX_LOG_BIL - MIN_LOG_BIL);
    return pad.left + ratio * plotW;
  };
  const yOf = pct => pad.top + (1 - (Math.min(maxPct, Math.max(minPct, pct)) - minPct) / (maxPct - minPct)) * plotH;

  const nodes = [];

  // Horizontal percentage gridlines
  const ySteps = result.config.pitExempt ? [0, 0.25, 0.5, 0.75, 1.0] : [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0];
  for (const val of ySteps) {
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2dfd4', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#58655e', 'font-size': 11
    }, val.toFixed(result.config.pitExempt ? 2 : 1) + '%'));
  }

  // Log-spaced X-axis valuation labels
  const xTicks = [
    { bil: 0.1, label: '0.1B' },
    { bil: 1, label: '1B' },
    { bil: 3, label: '3B' },
    { bil: 10, label: '10B' },
    { bil: 30, label: '30B' },
    { bil: 100, label: '100B' },
    { bil: 300, label: '300B' }
  ];
  for (const tk of xTicks) {
    const x = xOf(tk.bil);
    nodes.push(svgEl('line', {
      x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
      stroke: '#ece9df', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#58655e', 'font-size': 11
    }, tk.label));
  }

  // 100B VND Registration Fee Cap marker (500M VND ceiling)
  const capX = xOf(100);
  nodes.push(svgEl('line', {
    x1: capX, y1: pad.top, x2: capX, y2: H - pad.bottom,
    stroke: '#b86826', 'stroke-width': 1.6, 'stroke-dasharray': '4 3'
  }));
  nodes.push(svgEl('text', {
    x: capX - 4, y: 15,
    'text-anchor': 'end', fill: '#b86826', 'font-size': 10.5, 'font-weight': 700
  }, '500M Cap @ 100B'));

  // Effective fee % polyline
  const curve = buildEffectiveCurve(result.config.pitExempt);
  const pts = curve.map(p => `${xOf(p.bil).toFixed(1)},${yOf(p.effectivePct).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#24473c', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  // Active valuation marker
  const activeBil = result.taxBaseVnd / BILLION;
  const ax = xOf(activeBil);
  const ay = yOf(result.effectivePct);
  nodes.push(svgEl('line', {
    x1: ax, y1: pad.top, x2: ax, y2: H - pad.bottom,
    stroke: '#222d27', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ax, cy: ay, r: 6,
    fill: '#fffef9', stroke: '#24473c', 'stroke-width': 2.6
  }));

  svg.replaceChildren(...nodes);
}

function notaryRuleText(tierIndex, lang) {
  const formulasEn = {
    1: '50,000 VND flat (<50M)',
    2: '100,000 VND flat (50M–100M)',
    3: '0.1% of value (100M–1B)',
    4: '1M + 0.06% over 1B (1B–3B)',
    5: '2.2M + 0.05% over 3B (3B–5B)',
    6: '3.2M + 0.04% over 5B (5B–10B)',
    7: '5.2M + 0.03% over 10B (10B–100B)',
    8: '32.2M + 0.02% over 100B, cap 70M'
  };
  const formulasVi = {
    1: '50.000 đ cố định (<50tr)',
    2: '100.000 đ cố định (50tr–100tr)',
    3: '0,1% giá trị (100tr–1 tỷ)',
    4: '1tr + 0,06% phần vượt 1 tỷ',
    5: '2,2tr + 0,05% phần vượt 3 tỷ',
    6: '3,2tr + 0,04% phần vượt 5 tỷ',
    7: '5,2tr + 0,03% phần vượt 10 tỷ',
    8: '32,2tr + 0,02% vượt 100 tỷ (trần 70tr)'
  };
  return (lang === 'vi' ? formulasVi : formulasEn)[tierIndex] || '';
}

function renderTierTable(activeTier, lang) {
  const tbody = el('tierTableBody');
  if (!tbody) return;
  const rows = [];
  for (const tier of NOTARY_TIERS) {
    const tr = document.createElement('tr');
    if (tier.id === activeTier) tr.className = 'active-tier';
    const tdRange = document.createElement('td');
    tdRange.textContent = (lang === 'vi' ? 'Bậc ' : 'Tier ') + tier.id + ' · ' + tier.label;
    const tdFormula = document.createElement('td');
    tdFormula.textContent = notaryRuleText(tier.id, lang);
    tr.append(tdRange, tdFormula);
    rows.push(tr);
  }
  tbody.replaceChildren(...rows);
}

function validateAmounts() {
  const bad = document.querySelector('input[type=number]:invalid');
  const error = el('entryError');
  error.hidden = !bad;
  document.querySelector('.hero-card').hidden = !!bad;
  document.querySelector('.breakdown-card').hidden = !!bad;
  el('shareBtn').disabled = !!bad;
  el('floorError').hidden = el('stateFloorBil').validity.valid;
  if (bad) {
    const label = document.querySelector('label[for="' + bad.id + '"]');
    error.textContent = (label?.textContent || bad.id) + ' · ' + bad.min + '–' + bad.max;
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluateTransfer(state);
  state = result.config;

  // Status pill
  const pill = el('statusPill');
  if (result.config.pitExempt && result.config.splitMode === 'standard') {
    pill.dataset.mode = 'exempt';
    pill.textContent = t.pillExempt;
  } else if (result.config.splitMode === 'buyerAll') {
    pill.dataset.mode = 'buyerAll';
    pill.textContent = t.pillBuyerAll;
  } else if (result.config.splitMode === 'buyerRegNotary') {
    pill.dataset.mode = 'standard';
    pill.textContent = t.pillBuyerRegNotary;
  } else {
    pill.dataset.mode = 'standard';
    pill.textContent = t.pillStandard;
  }

  // Hero metrics
  el('totalFeeValue').textContent = formatVnd(result.totalFee);
  el('effectiveRateValue').textContent = t.effectiveRate.replace('{pct}', result.effectivePct.toFixed(2));
  el('buyerBar').style.width = result.buyerPct.toFixed(1) + '%';
  el('sellerBar').style.width = result.sellerPct.toFixed(1) + '%';
  el('buyerTotalValue').textContent = formatVnd(result.buyerTotal);
  el('sellerTotalValue').textContent = formatVnd(result.sellerTotal);
  el('taxBaseValue').textContent = formatVndPlain(result.taxBaseVnd) + ' VND';
  el('stateFloorBadge').hidden = !result.usedStateFloor;

  // Inputs sync
  const priceInput = el('priceBil');
  if (document.activeElement !== priceInput) priceInput.value = String(state.contractBil);
  const slider = el('priceRange');
  const bounds = sliderBounds(state.contractBil);
  slider.min = String(bounds.min < 0.04 ? Number((bounds.min + 0.1).toFixed(3)) : bounds.min);
  slider.max = String(Math.max(Number(slider.max), bounds.max));
  slider.value = String(state.contractBil);
  el('priceEquiv').textContent = t.priceEquiv.replace('{vnd}', formatVndPlain(result.contractVnd));

  const floorInput = el('stateFloorBil');
  if (floorInput && document.activeElement !== floorInput) {
    floorInput.value = String(state.stateFloorBil);
  }

  // Active button states
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(Math.abs(Number(btn.dataset.preset) - state.contractBil) < 0.001));
  }
  for (const btn of document.querySelectorAll('[data-split]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.split === state.splitMode));
  }
  for (const btn of document.querySelectorAll('[data-pit]')) {
    const isExemptBtn = btn.dataset.pit === 'exempt';
    btn.setAttribute('aria-pressed', String(isExemptBtn === state.pitExempt));
  }

  // Itemized breakdown
  el('regFeeVal').textContent = formatVnd(result.reg.fee);
  el('regCapBadge').hidden = !result.reg.capped;

  el('pitFeeVal').textContent = formatVnd(result.pit.fee);
  el('pitRuleText').textContent = result.pit.exempt ? t.pitFeeRuleExempt : t.pitFeeRuleStd;

  el('notaryFeeVal').textContent = formatVnd(result.notary.fee);
  el('notaryCapBadge').hidden = !result.notary.capped;
  el('notaryTierRule').textContent = t.notaryTierTag
    .replace('{t}', String(result.notary.tierIndex))
    .replace('{rule}', notaryRuleText(result.notary.tierIndex, code));

  renderTierTable(result.notary.tierIndex, code);
  renderChart(result);
  validateAmounts();
}

// Event wiring
function updatePriceBil(nextBil) {
  state = normalizeConfig({ ...state, contractBil: nextBil });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => updatePriceBil(Number(btn.dataset.preset));
}

el('priceDown').onclick = () => updatePriceBil(Math.max(0.04, state.contractBil - 0.5));
el('priceUp').onclick = () => updatePriceBil(Math.min(500, state.contractBil + 0.5));
el('priceBil').oninput = () => {
  if (!el('priceBil').validity.valid) return validateAmounts();
  const v = Number(el('priceBil').value);
  if (Number.isFinite(v) && v >= 0.04) updatePriceBil(v);
};
el('priceRange').oninput = () => updatePriceBil(Number(el('priceRange').value));

function updateFloorBil(nextFloor) {
  state = normalizeConfig({ ...state, stateFloorBil: Math.max(0, nextFloor) });
  saveState();
  render();
}

el('floorDown').onclick = () => updateFloorBil(Math.max(0, state.stateFloorBil - 0.5));
el('floorUp').onclick = () => updateFloorBil(Math.min(500, state.stateFloorBil + 0.5));
el('stateFloorBil').oninput = () => {
  if (!el('stateFloorBil').validity.valid) return validateAmounts();
  const v = Number(el('stateFloorBil').value);
  if (Number.isFinite(v) && v >= 0) updateFloorBil(v);
};

for (const btn of document.querySelectorAll('[data-split]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, splitMode: btn.dataset.split });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-pit]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, pitExempt: btn.dataset.pit === 'exempt' });
    saveState();
    render();
  };
}

function scrubSvg(clientX) {
  const svg = el('rateSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 48) / (640 - 48 - 20)));
  const logVal = MIN_LOG_BIL + ratio * (MAX_LOG_BIL - MIN_LOG_BIL);
  const bil = Math.round(Math.pow(10, logVal) * 10) / 10;
  updatePriceBil(bil);
}

el('rateSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateTransfer(state);
  const modeMap = {
    standard: t.splitStandard,
    buyerAll: t.splitBuyerAll,
    buyerRegNotary: t.splitBuyerRegNotary
  };
  return t.summaryTemplate
    .replace('{mode}', modeMap[state.splitMode])
    .replace('{price}', formatBil(res.taxBaseVnd / BILLION, code))
    .replace('{vnd}', formatVndPlain(res.taxBaseVnd))
    .replace('{total}', formatVndPlain(res.totalFee))
    .replace('{pct}', res.effectivePct.toFixed(2))
    .replace('{reg}', formatVndPlain(res.reg.fee))
    .replace('{pit}', formatVndPlain(res.pit.fee))
    .replace('{tier}', String(res.notary.tierIndex))
    .replace('{notary}', formatVndPlain(res.notary.fee))
    .replace('{buyer}', formatVndPlain(res.buyerTotal))
    .replace('{seller}', formatVndPlain(res.sellerTotal));
}

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.summaryTitle, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.shareCopied);
    } else {
      showToast(copyLocally(text) ? t.shareCopied : t.shareFailed);
    }
  } catch {
    showToast(copyLocally(text) ? t.shareCopied : t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const t = messages[currentLang()];
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(u);
        showToast(t.shareAppCopied);
        return;
      }
    } catch {}
    showToast(copyLocally(u) ? t.shareAppCopied : t.shareAppFailed);
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
