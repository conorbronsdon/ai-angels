# Contributing

## Suggest yourself or an angel

[Open the suggestion form](https://github.com/conorbronsdon/ai-angels/issues/new?template=suggest-an-angel.yml). It creates a public GitHub issue, so you will need a GitHub account. Share the name, AI focus, public pitch channel, and a source for recent investing activity. Notable investments are helpful if you know them. The maintainer reviews the evidence and adds approved entries.

Use public information only. Self-suggestions are welcome and follow the same inclusion criteria.

## Prefer a pull request?

One entry per PR. Edit `data/angels.json` only. The README table and `data/angels.csv` are generated from it, so don't edit those by hand. Then run (Node 22 or later, nothing to install):

```bash
node scripts/build.mjs              # regenerate the README table and CSV
node scripts/validate-explorer.mjs  # check the entry against the list's rules
```

If you can't run Node, open the PR with just the JSON change and say so. The maintainer will regenerate the rest.

Example record:

```json
{
  "name": "Jane Doe",
  "url": "https://janedoe.example/",
  "what_they_do": "Founder of Example Co; writes personal checks into developer tools.",
  "focus": "AI infra, devtools",
  "check_size": "$25K-$100K",
  "stage": "pre-seed, seed",
  "reach": "janedoe.example/invest; x.com/janedoe",
  "notable_ai_investments": ["Company A"],
  "investment_sources": { "Company A": "https://company-a.example/seed-announcement" },
  "last_verified_activity": "2026-11 — Named angel in Company A's seed announcement",
  "evidence_type": "primary",
  "last_reviewed": "2026-12-30",
  "source_urls": ["https://company-a.example/seed-announcement"]
}
```

Field notes:

- **url**: their personal site or the pitch channel they publish. Use `null` if there isn't one.
- **what_they_do**: one factual sentence. Name any venture firm they work for.
- **focus**: 2–4 short terms for what they actually invest in.
- **check_size**, **stage**: only if the person has stated them. Use `null` otherwise. Ranges on Signal, Tracxn or PitchBook profiles don't count unless the person confirms them.
- **reach**: channels the person publishes for pitches, separated by semicolons. No email addresses.
- **notable_ai_investments**: up to 5 AI companies. Each needs a link in `investment_sources` to a page that names the person as an investor.
- **last_verified_activity**: `YYYY-MM — ` and one short clause, from the last 18 months. For an undated page of their own, use the month you read it.
- **evidence_type**: `primary` (the company, its investors or its law firm), `press`, `self` (their own site) or `profile` (an investor database, as a last resort).
- **source_urls**: the first link must back `last_verified_activity`.

If you're adding yourself, say so in the PR description. Self-adds are welcome, and your own word is enough for your check size and stage.

## What gets declined

- Entries with no public evidence of investing in the last 18 months and no current statement on the person's own site that they invest or are open to angel pitches.
- Partners at institutional firms whose investments come from the firm's fund. A syndicate, rolling fund or other fund the person runs themselves is fine when sources name them and not only the fund.
- Contact channels the person didn't publish themselves.
- Descriptions copied from other directories.

## Removals and corrections

If you're listed and want off, open an issue (or email the maintainer) and the entry comes down without discussion. Corrections to any field: PR with a source.

## How entries expire

At 18 months without newer evidence, the explorer flags an entry for re-check. If the re-check finds nothing newer, the entry moves to `data/dormant.json` and the README's Dormant section until someone sends a recent source.
