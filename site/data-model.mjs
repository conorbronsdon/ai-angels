const DATE_PREFIX = /^(\d{4})(?:-(0[1-9]|1[0-2]))?(?!\d)/;

export function verifiedMonth(value) {
  const match = String(value || '').match(DATE_PREFIX);
  if (!match) return null;
  const year = Number(match[1]);
  // Some records intentionally cite only a verification year. Treat those as
  // January so the freshness badge errs toward earlier review, not false precision.
  const month = match[2] ? Number(match[2]) : 1;
  return { year, month, precision: match[2] ? 'month' : 'year', key: year * 12 + month };
}

export function freshness(value, now = new Date()) {
  const verified = verifiedMonth(value);
  if (!verified) return { ageMonths: Infinity, tone: 'due', label: 'Date needs review' };
  const currentKey = now.getUTCFullYear() * 12 + (now.getUTCMonth() + 1);
  const ageMonths = Math.max(0, currentKey - verified.key);
  if (ageMonths >= 18) return { ageMonths, tone: 'due', label: 'Re-check due' };
  if (ageMonths >= 12) return { ageMonths, tone: 'soon', label: 'Review soon' };
  return { ageMonths, tone: 'current', label: 'Current evidence' };
}

// The dropdown groups the free-text focus terms, so near-duplicates such as
// "AI devtools" and "devtools" land together. A term that fits no group stays
// searchable but gets no dropdown entry.
const FOCUS_GROUPS = {
  'AI infra': ['ai infra', 'compute', 'data infrastructure', 'data-centric ai'],
  devtools: ['devtools', 'ai devtools', 'agentic ai devtools', 'dev & creator tools'],
  'applied AI': ['applied ai', 'b2b applied ai', 'ai-native software'],
  'AI agents': ['ai agents', 'agents', 'agentic ai devtools'],
  'physical AI / robotics': ['physical ai', 'robotics'],
  security: ['security', 'cybersecurity'],
  'enterprise AI': ['enterprise ai', 'enterprise software', 'saas', 'b2b saas'],
  'consumer / creative': ['consumer', 'creator tools', 'creative tools', 'generative media', 'dev & creator tools'],
  fintech: ['fintech', 'fintech-adjacent ai'],
  'health / bio': ['healthcare', 'bio-ai'],
  'open-source AI': ['open-source ai'],
};

function focusGroups(focus) {
  const terms = String(focus || '').split(',').map((term) => term.trim().toLowerCase());
  return Object.keys(FOCUS_GROUPS).filter((group) => FOCUS_GROUPS[group].some((term) => terms.includes(term)));
}

export function focusCounts(rows) {
  const counts = new Map();
  for (const row of rows) for (const group of focusGroups(row.focus)) counts.set(group, (counts.get(group) || 0) + 1);
  return counts;
}

export function focusTerms(rows) {
  return [...focusCounts(rows).keys()].sort((a, b) => a.localeCompare(b));
}

function matchesFocus(focus, wanted) {
  const target = wanted.toLowerCase();
  const raw = String(focus || '').split(',').map((term) => term.trim().toLowerCase());
  return raw.includes(target) || focusGroups(focus).some((group) => group.toLowerCase() === target);
}

export function evidenceDate(value) {
  const match = String(value || '').match(DATE_PREFIX);
  return match ? match[0] : null;
}

export function safeUrl(value) {
  if (/\s/.test(String(value))) return null;
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}

// "x.com/name; site.com/path" -> labelled links. Anything that isn't a
// domain ("no public pitch channel found") stays plain text.
export function reachParts(reach) {
  return String(reach || '').split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
    const bare = part.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
    const handle = bare.match(/^(?:x\.com\/|@)([A-Za-z0-9_]+)$/);
    if (handle) return { label: `@${handle[1]}`, href: `https://x.com/${handle[1]}` };
    const isDomain = /^[^\s/]+\.[a-z]{2,}(?:\/\S*)?$/i.test(bare);
    return { label: bare, href: isDomain ? safeUrl(part.startsWith('http') ? part : `https://${part}`) : null };
  });
}

export function stageBuckets(stage) {
  const value = String(stage || '').toLowerCase();
  if (!value) return ['unspecified'];

  const buckets = new Set();
  if (value.includes('pre-seed') || value.includes('pre-company')) buckets.add('pre-seed');

  // Remove pre-seed before looking for the standalone word "seed".
  const withoutPreSeed = value.replace(/pre[- ]seed/g, '').replace(/pre-company/g, '');
  if (/\bseed\b/.test(withoutPreSeed)) buckets.add('seed');
  if (value.includes('series a')) buckets.add('series a');
  if (/series [b-d]/.test(value)) buckets.add('series b+');

  // A stated range includes its intermediate stages. Current records use
  // ranges beginning at pre-seed, but this handles seed-to-Series ranges too.
  const range = value.match(/(pre-seed|seed)\s+to\s+series\s+([a-d])/);
  if (range) {
    if (range[1] === 'pre-seed') buckets.add('pre-seed');
    buckets.add('seed');
    buckets.add('series a');
    if (range[2] !== 'a') buckets.add('series b+');
  }

  const order = ['pre-seed', 'seed', 'series a', 'series b+'];
  return buckets.size ? order.filter((bucket) => buckets.has(bucket)) : ['other'];
}

export function containsEmail(value) {
  return /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(JSON.stringify(value));
}

export function normalizeAngel(row, now = new Date()) {
  const sources = Array.isArray(row.source_urls) ? row.source_urls.filter(Boolean) : [];
  return {
    ...row,
    name: String(row.name || '').trim(),
    what_they_do: String(row.what_they_do || '').trim(),
    focus: String(row.focus || '').trim(),
    check_size: row.check_size ? String(row.check_size) : null,
    stage: row.stage ? String(row.stage) : null,
    reach: String(row.reach || '').trim(),
    investments: Array.isArray(row.notable_ai_investments) ? row.notable_ai_investments.map(String) : [],
    source_urls: sources,
    url: safeUrl(row.url),
    investment_sources: row.investment_sources || {},
    evidence_type: row.evidence_type || '',
    last_reviewed: row.last_reviewed || '',
    last_verified_activity: String(row.last_verified_activity || '').trim(),
    freshness: freshness(row.last_verified_activity, now),
    stageBuckets: stageBuckets(row.stage),
    searchText: [row.name, row.what_they_do, row.focus, row.check_size, row.stage, row.reach, ...(row.notable_ai_investments || [])]
      .filter(Boolean).join(' ').toLowerCase(),
  };
}

export function filterAngels(rows, filters) {
  const query = filters.query.trim().toLowerCase();
  return rows.filter((row) => {
    if (query && !row.searchText.includes(query)) return false;
    if (filters.focus && !matchesFocus(row.focus, filters.focus)) return false;
    if (filters.stage && !row.stageBuckets.includes(filters.stage)) return false;
    if (filters.checkSize === 'published' && !row.check_size) return false;
    if (filters.checkSize === 'unpublished' && row.check_size) return false;
    return true;
  });
}

// Newest investment first, with a person's own statements after other evidence:
// most are undated and carry the month we read them.
export function byEvidence(a, b) {
  return (a.evidence_type === 'self') - (b.evidence_type === 'self')
    || a.freshness.ageMonths - b.freshness.ageMonths
    || a.name.localeCompare(b.name);
}
