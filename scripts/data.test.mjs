import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { csv, link, readmeRow, replaceBlock } from './build.mjs';
import { checkAngel, checkDormant } from './validate-explorer.mjs';
import { focusCounts, reachParts } from '../site/data-model.mjs';

const good = {
  name: 'Jane Doe', url: 'https://jane.example/', what_they_do: 'Runs a startup.', focus: 'AI devtools, robotics',
  check_size: null, stage: 'seed', reach: 'x.com/jane; jane.example/invest',
  notable_ai_investments: ['Acme'], investment_sources: { Acme: 'https://acme.example/seed' },
  last_verified_activity: "2026-07 — Named angel in Acme's seed", evidence_type: 'primary',
  last_reviewed: '2026-12-30', source_urls: ['https://acme.example/seed'],
};

test('a complete record passes', () => checkAngel(good));

test('each broken rule is caught', () => {
  const broken = {
    'evidence too old at review': [{ last_verified_activity: '2025-06 — Named angel' }, /18 months old/],
    'year-only date': [{ last_verified_activity: '2026 — active' }, /YYYY-MM/],
    'future evidence': [{ last_verified_activity: '2027-01 — Named angel' }, /after the review/],
    'reviewer notes in public text': [{ last_verified_activity: `2026-07 — ${'note '.repeat(40)}` }, /short clause/],
    'unsourced investment': [{ notable_ai_investments: ['Acme', 'Beta'] }, /investment_sources/],
    'unknown evidence type': [{ evidence_type: 'rumor' }, /evidence_type/],
    'impossible review date': [{ last_reviewed: '2026-11-31' }, /not a real date/],
    'future review date': [{ last_reviewed: '2027-02-01' }, /in the future/],
    email: [{ reach: 'jane@jane.example' }, /email/],
    'space in a link': [{ source_urls: [' https://acme.example/seed'] }, /bad source URL/],
    'unsafe link': [{ url: 'javascript:alert(1)' }, /HTTP/],
  };
  for (const [name, [change, message]] of Object.entries(broken)) {
    assert.throws(() => checkAngel({ ...good, ...change }, new Date('2026-12-30T12:00:00Z')), message, name);
  }
});

test('dormant records need a valid review date too', () => {
  const row = {
    name: 'Jane Doe', reason: 'No personal investment found since 2025.', last_evidence: '2024-05 — Named angel',
    source_url: 'https://acme.example/seed', last_reviewed: '2026-12-30',
  };
  const now = new Date('2026-12-30T12:00:00Z');
  checkDormant(row, now);
  assert.throws(() => checkDormant({ ...row, last_evidence: '2026-13' }, now), /incomplete/);
  assert.throws(() => checkDormant({ ...row, last_reviewed: undefined }, now), /YYYY-MM-DD/);
  assert.throws(() => checkDormant({ ...row, last_reviewed: '2026-02-31' }, now), /not a real date/);
  assert.throws(() => checkDormant({ ...row, last_reviewed: '2027-02-01' }, now), /in the future/);
});

test('evidence 17 months old at review still counts', () => {
  checkAngel({ ...good, last_verified_activity: '2025-07 — Named angel' });
});

test('README rows link the name, each investment, the evidence and the reach', () => {
  assert.equal(readmeRow(good), "| [Jane Doe](https://jane.example/) | AI devtools, robotics | — | seed | [Acme](https://acme.example/seed) | 2026-07 ([primary](https://acme.example/seed)) | [@jane](https://x.com/jane) · [jane.example/invest](https://jane.example/invest) |");
});

test('table cells escape pipes, and CSV cells escape quotes', () => {
  assert.match(readmeRow({ ...good, focus: 'a | b' }), /a \\\| b/);
  assert.match(csv([{ ...good, what_they_do: 'Says "hi", often' }]), /"Says ""hi"", often"/);
  assert.match(csv([{ ...good, what_they_do: '=HYPERLINK("x")' }]), /"'=HYPERLINK\(""x""\)"/);
  assert.match(csv([good]), /,"Acme: https:\/\/acme\.example\/seed",/);
});

test('missing README markers fail instead of writing a partial file', () => {
  assert.throws(() => replaceBlock('no markers', 'list', 'x'), /missing the list markers/);
});

test('plain-text reach stays text', () => {
  assert.deepEqual(reachParts('no public pitch channel found'), [{ label: 'no public pitch channel found', href: null }]);
});

test('near-duplicate focus terms are counted once per person', () => {
  const counts = focusCounts([good, { focus: 'devtools, AI devtools' }]);
  assert.equal(counts.get('devtools'), 2);
  assert.equal(counts.get('physical AI / robotics'), 1);
});

test('links stay valid in a table, and only the maintainer site gets campaign tags', () => {
  assert.equal(link('https://acme.example/a|b_(c)'), 'https://acme.example/a%7Cb_%28c%29');
  assert.match(link('https://conorbronsdon.com/x?a=1'), /x\?a=1&utm_source=github/);
  assert.match(link('https://www.conorbronsdon.com/x'), /x\?utm_source=github/);
  assert.equal(link('https://notconorbronsdon.com/x'), 'https://notconorbronsdon.com/x');
});

test('announcement drafts name a contact only when there is a link', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-angels-'));
  const draft = (reach) => {
    writeFileSync(join(dir, 'rows.json'), JSON.stringify([{ ...good, reach }]));
    const script = fileURLToPath(new URL('./announce-draft.mjs', import.meta.url));
    return JSON.parse(execFileSync(process.execPath, [script, '--name', 'Jane Doe', join(dir, 'rows.json')], { encoding: 'utf8' }))[0].body;
  };
  try {
    assert.match(draft('no public pitch channel found'), /list: Jane Doe\.\n/);
    assert.match(draft('jane.example/invest'), /list: Jane Doe \(jane\.example\/invest\)\./);
    assert.match(draft('jane.example; x.com/jane'), /list: Jane Doe \(@jane\)\./);
  } finally { rmSync(dir, { recursive: true }); }
});
