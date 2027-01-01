import { byEvidence, filterAngels, focusTerms, normalizeAngel, reachParts, safeUrl } from './data-model.mjs';

const $ = (selector) => document.querySelector(selector);
const els = {
  form: $('#filters'), query: $('#query'), focus: $('#focus'), stage: $('#stage'),
  checkSize: $('#check-size'), sort: $('#sort'), reset: $('#reset'), cards: $('#cards'),
  empty: $('#empty'), resultCount: $('#result-count'), angelCount: $('#angel-count'),
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
})[char]);

const EVIDENCE = {
  primary: 'Primary source', press: 'Press report', self: 'Own statement', profile: 'Investor database',
};

const outbound = (href, text) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(text)}</a>`;

function reachLinks(reach) {
  return reachParts(reach).map(({ label, href }) => (href ? outbound(href, `${label} ↗`) : escapeHtml(label)))
    .join('<span aria-hidden="true"> · </span>');
}

function card(row) {
  const sources = row.source_urls.map((url, index) => {
    const href = safeUrl(url);
    return href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">Source ${index + 1} ↗</a>` : '';
  }).filter(Boolean).join('');
  const investments = row.investments.map((item) => {
    const href = safeUrl(row.investment_sources[item]);
    return `<li>${href ? outbound(href, item) : escapeHtml(item)}</li>`;
  }).join('');
  const evidence = [EVIDENCE[row.evidence_type], row.last_reviewed && `reviewed ${row.last_reviewed}`].filter(Boolean).join(' · ');
  return `<article class="angel-card">
    <div class="card-top">
      <div><p class="focus">${escapeHtml(row.focus)}</p><h3>${row.url ? outbound(row.url, row.name) : escapeHtml(row.name)}</h3></div>
      <span class="freshness ${row.freshness.tone}">${escapeHtml(row.freshness.label)}</span>
    </div>
    <p class="description">${escapeHtml(row.what_they_do)}</p>
    <dl>
      <div><dt>Check size</dt><dd>${escapeHtml(row.check_size || 'Not publicly stated')}</dd></div>
      <div><dt>Stage</dt><dd>${escapeHtml(row.stage || 'Not publicly specified')}</dd></div>
    </dl>
    ${investments ? `<div class="investments"><h4>AI investments</h4><ul>${investments}</ul></div>` : ''}
    <div class="reach"><strong>Public reach</strong><div>${reachLinks(row.reach) || 'No public pitch channel found'}</div></div>
    <div class="evidence"><p>${escapeHtml(row.last_verified_activity)}</p>${evidence ? `<p>${escapeHtml(evidence)}</p>` : ''}<div>${sources}</div></div>
  </article>`;
}

function currentFilters() {
  return { query: els.query.value, focus: els.focus.value, stage: els.stage.value, checkSize: els.checkSize.value };
}

// Filters live in the URL, so a filtered view can be shared or linked to.
const PARAMS = { q: els.query, focus: els.focus, stage: els.stage, check: els.checkSize, sort: els.sort };

function readUrl() {
  const params = new URLSearchParams(location.search);
  for (const [key, el] of Object.entries(PARAMS)) {
    const value = params.get(key);
    if (value === null) continue;
    if (el.tagName !== 'SELECT' || [...el.options].some((option) => option.value === value)) el.value = value;
  }
}

function writeUrl() {
  const params = new URLSearchParams(location.search);
  for (const [key, el] of Object.entries(PARAMS)) {
    if (el.value && !(key === 'sort' && el.value === 'freshness')) params.set(key, el.value);
    else params.delete(key);
  }
  const query = params.toString();
  history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`);
}

function render(rows) {
  let shown = filterAngels(rows, currentFilters());
  shown = [...shown].sort(els.sort.value === 'name'
    ? (a, b) => a.name.localeCompare(b.name)
    : byEvidence);
  els.cards.innerHTML = shown.map(card).join('');
  els.resultCount.textContent = `${shown.length} of ${rows.length} angels`;
  els.empty.hidden = shown.length !== 0;
}

async function start() {
  try {
    const response = await fetch('./data/angels.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('dataset is not an array');
    const rows = data.map((row) => normalizeAngel(row));
    els.angelCount.textContent = rows.length;
    for (const term of focusTerms(rows)) {
      const option = document.createElement('option'); option.value = term; option.textContent = term; els.focus.append(option);
    }
    readUrl();
    const update = () => { writeUrl(); render(rows); };
    els.form.addEventListener('submit', (event) => event.preventDefault());
    els.form.addEventListener('input', update);
    els.reset.addEventListener('click', () => { els.form.reset(); update(); els.query.focus(); });
    render(rows);
  } catch (error) {
    els.resultCount.textContent = 'The explorer could not load the dataset.';
    els.cards.innerHTML = '<p class="empty">Use the complete sourced list in the <a href="https://github.com/conorbronsdon/ai-angels#the-list">GitHub README</a>.</p>';
    console.error(error);
  }
}

start();
