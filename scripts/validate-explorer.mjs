// Checks data/angels.json and data/dormant.json against the list's published
// rules, and that the explorer still reads the canonical data.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { containsEmail, evidenceDate, focusTerms, safeUrl, verifiedMonth } from '../site/data-model.mjs';

const EVIDENCE_TYPES = ['primary', 'press', 'self', 'profile'];
const MAX_AGE_MONTHS = 18;

function isCalendarDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkReviewDate(row, now) {
  const who = row.name || 'unnamed record';
  assert(/^\d{4}-\d{2}-\d{2}$/.test(row.last_reviewed || ''), `${who}: last_reviewed must be YYYY-MM-DD`);
  assert(isCalendarDate(row.last_reviewed), `${who}: last_reviewed is not a real date`);
  // One day of slack for contributors whose local date is ahead of UTC.
  assert(Date.parse(row.last_reviewed) <= now.getTime() + 86_400_000, `${who}: last_reviewed is in the future`);
}

export function checkAngel(row, now = new Date()) {
  const who = row.name || 'unnamed record';
  for (const key of ['name', 'what_they_do', 'focus', 'reach', 'last_verified_activity']) {
    assert(row[key], `${who}: ${key} is required`);
  }
  assert(!containsEmail(row), `${who}: records must not contain email addresses`);
  assert(row.url === null || safeUrl(row.url), `${who}: url must be an HTTP(S) link or null`);

  const evidence = verifiedMonth(row.last_verified_activity);
  assert(evidence?.precision === 'month', `${who}: last_verified_activity must begin YYYY-MM`);
  assert(/^\d{4}-\d{2} — \S/.test(row.last_verified_activity), `${who}: last_verified_activity must read "YYYY-MM — what happened"`);
  // This text is public. Reviewer notes belong in maintenance/, not here.
  assert(row.last_verified_activity.length <= 160, `${who}: keep last_verified_activity to one short clause`);
  assert(EVIDENCE_TYPES.includes(row.evidence_type), `${who}: evidence_type must be one of ${EVIDENCE_TYPES.join(', ')}`);

  checkReviewDate(row, now);
  const age = verifiedMonth(row.last_reviewed.slice(0, 7)).key - evidence.key;
  assert(age >= 0, `${who}: evidence is dated after the review`);
  assert(age < MAX_AGE_MONTHS, `${who}: evidence from ${evidenceDate(row.last_verified_activity)} was already ${age} months old at review; find newer evidence or move the entry to data/dormant.json`);

  assert(Array.isArray(row.source_urls) && row.source_urls.length > 0, `${who}: at least one public source is required`);
  for (const url of row.source_urls) assert(safeUrl(url), `${who}: bad source URL ${url}`);

  assert(Array.isArray(row.notable_ai_investments), `${who}: notable_ai_investments must be a list`);
  const sources = row.investment_sources || {};
  assert.deepEqual(Object.keys(sources).sort(), [...row.notable_ai_investments].sort(), `${who}: every listed investment needs one entry in investment_sources`);
  for (const [company, url] of Object.entries(sources)) assert(safeUrl(url), `${who}: bad source URL for ${company}`);
}

export function checkDormant(row, now = new Date()) {
  assert(row.name && row.reason && /^\d{4}-(0[1-9]|1[0-2])\b/.test(row.last_evidence || '') && safeUrl(row.source_url), `${row.name}: incomplete dormant record`);
  checkReviewDate(row, now);
}

async function main() {
  const root = new URL('../', import.meta.url);
  const read = (path) => readFile(new URL(path, root), 'utf8');
  const data = JSON.parse(await read('data/angels.json'));
  const dormant = JSON.parse(await read('data/dormant.json'));
  const html = await read('site/index.html');
  const app = await read('site/app.js');

  assert(Array.isArray(data) && data.length > 0, 'data/angels.json must be a non-empty array');
  data.forEach((row) => checkAngel(row));
  dormant.forEach((row) => checkDormant(row));
  const names = [...data, ...dormant].map((row) => row.name);
  assert.equal(new Set(names).size, names.length, 'a name may appear once across active and dormant');

  assert(focusTerms(data).length >= 3, 'focus filter needs multiple source-derived options');
  assert(html.includes('id="cards"') && html.includes('id="filters"'), 'page must expose filters and results');
  assert(app.includes("fetch('./data/angels.json')"), 'explorer must load the canonical JSON, not a copied dataset');
  assert(!html.match(/mailto:/i), 'explorer HTML must not publish email addresses');

  console.log(`✓ ${data.length} active and ${dormant.length} dormant records follow the list's rules.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
