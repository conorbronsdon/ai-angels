#!/usr/bin/env node
// Generate everything derived from data/angels.json, so the README, the CSV and
// the explorer can't disagree with the data.
//
//   node scripts/build.mjs           rewrite README.md blocks and data/angels.csv
//   node scripts/build.mjs --check   exit 1 if either is out of date (CI runs this)

import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { evidenceDate, focusCounts, reachParts } from '../site/data-model.mjs';

const root = new URL('../', import.meta.url);
const EXPLORER = 'https://conorbronsdon.github.io/ai-angels/';
const UTM = 'utm_source=github&utm_medium=referral&utm_campaign=repo-readme&utm_content=ai-angels';
const README_FOCUS = ['AI infra', 'devtools', 'applied AI', 'AI agents', 'physical AI / robotics', 'security', 'enterprise AI'];

const cell = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();
const byName = (a, b) => a.name.localeCompare(b.name, 'en');

// A Markdown-safe link. The maintainer's own site is the only one that gets campaign tags.
export function link(value) {
  const url = new URL(value);
  let href = value;
  if (url.hostname === 'conorbronsdon.com' || url.hostname.endsWith('.conorbronsdon.com')) {
    url.search = url.search ? `${url.search}&${UTM}` : UTM;
    href = url.href;
  }
  return href.replace(/[|()\s]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

export function readmeRow(row) {
  const name = row.url ? `[${cell(row.name)}](${link(row.url)})` : cell(row.name);
  const reach = reachParts(row.reach)
    .map(({ label, href }) => (href ? `[${cell(label)}](${link(href)})` : cell(label))).join(' · ');
  const investments = (row.notable_ai_investments || []).map((company) => {
    const source = row.investment_sources?.[company];
    return source ? `[${cell(company)}](${link(source)})` : cell(company);
  }).join(', ');
  const evidence = `${evidenceDate(row.last_verified_activity)} ([${row.evidence_type}](${link(row.source_urls[0])}))`;
  return `| ${[name, cell(row.focus), cell(row.check_size) || '—', cell(row.stage) || '—', investments || '—', evidence, reach || '—'].join(' | ')} |`;
}

export function listBlock(rows) {
  return [
    '| Name | Focus | Check size | Stage | AI investments | Latest evidence | Reach |',
    '|------|-------|------------|-------|----------------|-----------------|-------|',
    ...[...rows].sort(byName).map(readmeRow),
  ].join('\n');
}

export function dormantBlock(rows) {
  return [...rows].sort(byName)
    .map((row) => `- **${cell(row.name)}**: ${cell(row.reason)} ([last evidence](${link(row.source_url)}), ${row.last_evidence})`)
    .join('\n');
}

export function summaryBlock(rows) {
  const reviewed = rows.map((row) => row.last_reviewed).sort();
  const linked = rows.reduce((n, row) => n + Object.keys(row.investment_sources || {}).length, 0);
  return `**${rows.length} angels · ${linked} investments linked to a source · every row reviewed since ${reviewed[0]}**`;
}

export function focusBlock(rows) {
  const counts = focusCounts(rows);
  return README_FOCUS.filter((term) => counts.get(term) >= 3)
    .map((term) => `[${term}](${EXPLORER}?focus=${encodeURIComponent(term)}) (${counts.get(term)})`).join(' · ');
}

// Lists become "a; b", and investment sources "Company: link; Company: link".
function csvValue(value) {
  if (Array.isArray(value)) return value.join('; ');
  if (value && typeof value === 'object') return Object.entries(value).map(([key, item]) => `${key}: ${item}`).join('; ');
  return value;
}

export function csv(rows) {
  // Spreadsheets run a cell that starts with one of these as a formula, even when quoted.
  const text = (value) => String(value ?? '').replace(/^(?=[=+\-@\t\r])/, "'");
  const quote = (value) => `"${text(value).replace(/"/g, '""')}"`;
  const columns = ['name', 'url', 'what_they_do', 'focus', 'check_size', 'stage', 'reach', 'notable_ai_investments', 'investment_sources',
    'last_verified_activity', 'evidence_type', 'last_reviewed', 'source_urls'];
  const lines = [...rows].sort(byName).map((row) => columns
    .map((key) => quote(csvValue(row[key]))).join(','));
  return `${[columns.join(','), ...lines].join('\n')}\n`;
}

export function replaceBlock(text, name, content) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const from = text.indexOf(start);
  const to = text.indexOf(end);
  if (from < 0 || to < from) throw new Error(`README.md is missing the ${name} markers`);
  return `${text.slice(0, from + start.length)}\n${content}\n${text.slice(to)}`;
}

function main() {
  const read = (path) => readFileSync(new URL(path, root), 'utf8');
  const rows = JSON.parse(read('data/angels.json'));
  const dormant = JSON.parse(read('data/dormant.json'));
  let readme = read('README.md');
  readme = replaceBlock(readme, 'summary', summaryBlock(rows));
  readme = replaceBlock(readme, 'focus', focusBlock(rows));
  readme = replaceBlock(readme, 'list', listBlock(rows));
  readme = replaceBlock(readme, 'dormant', dormantBlock(dormant));
  const outputs = { 'README.md': readme, 'data/angels.csv': csv(rows) };

  const check = process.argv.includes('--check');
  const stale = Object.entries(outputs).filter(([path, text]) => {
    let current = null;
    try { current = read(path); } catch { /* first build */ }
    return current !== text;
  });
  if (check && stale.length) {
    console.error(`Out of date: ${stale.map(([path]) => path).join(', ')}. Run: node scripts/build.mjs`);
    process.exit(1);
  }
  if (!check) for (const [path, text] of stale) writeFileSync(new URL(path, root), text);
  console.log(check ? '✓ README.md and data/angels.csv match the data.' : `✓ Updated ${stale.length} file(s).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
