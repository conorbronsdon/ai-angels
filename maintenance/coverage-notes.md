# Coverage Notes — AI Angel Investors Seed Dataset

Compiled 2026-07-07. 39 entries in `angels.json` / `angels.md`. Discovery leads pulled (names only, per the
legal constraint) from `swyxio/devtools-angels` (41 names, ~2020-21 vintage devtools list) and
`Nutlope/aiangels` (a Next.js/Prisma app with no static data file in the repo — its angel data lived in a
database, not git, so it yielded zero names). All other candidates came from independent web research
(2025-2026 press, aggregator profiles, personal sites/blogs, X). Every included entry has a dated,
public, ~18-month-recent activity signal and at least one source URL that is not the predecessor repos.

## 2026-12-30: full re-verification pass

Every row was re-checked against public pages, with the page opened and the sentence naming the person
read. Before this pass, 10 of 51 rows rested on evidence from June 2025 or earlier, and 13 cited only
investor databases or SEO listicles.

**Nobody was removed.** The maintainer decided on 2026-12-30 to keep everyone. The three people below now
work at investment firms and no personal check from July 2025 on was confirmed, so they are listed as
dormant:

- **Kenneth Auchenberg**: partner at Innovation Endeavors since May 2026. His own vehicle's site,
  developers.vc, says it is no longer making new investments.
- **Aditya Agarwal**: general partner at South Park Commons. The old row's only source, a Tracxn
  profile, was about a different person with the same name. SiliconANGLE names him as an angel in Bauplan
  (April 2025). Deep Cogito thanks him and South Park Commons for early backing in a mid-2025 post; a source
  showing that was his own check would make him active again.
- **Anjney Midha**: his Anthropic angel check is real but older, and Mistral AI and Black Forest Labs were
  a16z investments. He now runs AMP, an investment firm that raised a reported $1.3B first fund.

**Also moved to dormant (4).** Real angel investments, but none found from July 2025 on: Steven Tey, Jordan
Singer, Karri Saarinen, Sahil Lavingia. For Lavingia, investor databases list him as a backer of
Monumental Labs, which raised a round in July 2025, but none says he joined that round and one dates his
check to June 2022. A source tying him to the 2025 round, or to any later one, would make him active again.

**Errors the pass corrected**, so they don't come back:

- Zach Perret's X handle was wrong. It is @zachperret.
- Immad Akhund's "Zed" is a Philippine neobank, not the AI code editor.
- Non-AI companies had been listed as AI investments (Stripe, OpenSea, Notion, Airtable, Resend, Polar,
  Linear, Vercel, Supabase, Arcadia Medicine and others). The column now holds AI companies only.
- Check sizes labeled "his own stated range" for Dylan Field, Kyle Vogt, Jason Calacanis, Scott Belsky
  and Gokul Rajaram came from databases or had no source. They are now blank. Logan Kilpatrick's site
  states $100K-$300K, and Todd & Rahul Capital's now states $250K-$750K.
- Exits had been used as evidence of investing (Tobi Lütke, Promptfoo).
- Nick Cobb's public evidence field held internal review notes. The validator now caps that field's length.

**Judgment calls to revisit:**

- **Elad Gil, Lachy Groom, Josh Buckley, Rahul Vohra and Immad Akhund** run or have raised funds. They stay
  because they run the fund themselves and sources name them, not only the fund. A stricter reading of
  criterion 1 would remove them.
- **Nick Cobb**: his sites name manufacturing and defense, not AI. Kept on the maintainer's earlier
  decision; a public line from him about AI would settle it.
- **Alexander Nevedovsky and Jared Palmer** qualify on their own current statements. No AI investment was
  confirmed for either.
- **Zach Perret, Jason Calacanis, Paul Klein IV and Bilawal Sidhu** each have one confirmed personal AI
  investment in the row.
- **Nat Friedman and Daniel Gross** were named in new rounds in November 2026 while working at Meta. The
  earlier doubt about whether they still invest is resolved; whether the money is personal or NFDG's is not.
- **Nikitha Suryadevara and Pawan Deshpande**: check sizes come from the contributors themselves in PRs
  #24 and #7.

**Added (20)**, each named as an individual investor on a page dated July 2025 or later, with at least two
AI investments (Jason Liu qualifies on his own current site instead of a dated deal). Sources are linked
in the data. To re-check first: Claire Hughes Johnson (two press-sourced deals, no stated AI focus),
Assaf Rappaport (helping set up a fund) and Jeff Dean (new company).

**Looked at and not added:** Yann LeCun (joined a VC firm that invests exclusively through its fund),
Merav Bahat (setting up a fund), Allie K. Miller (states she angel invests, names no company) and Soumith
Chintala (names companies on his site, none dated). One confirmed AI deal each so far: Cristina Cordova,
Jason Warner, Paige Bailey, Caitlin Colgrove, Mathilde Collin, Kunal Shah. The Cordova and Warner deals
(General Translation and Meticulous, both 2026) supersede the older "no evidence" notes further down.

**Leads for the next pass**, each seen in at least two 2026 announcements but not written up: Ali Ghodsi,
Brendan Foody, Paul Graham, Patrick Collison, Tristan Handy, Cal Henderson, Alex Bouaziz, Arthur Mensch,
Adam D'Angelo, François Chollet, Ivan Zhang, Taro Fukuyama, Aravind Srinivas.

## Every accepted addition ships with an announcement tweet

Convention set 2026-07-31. When an angel is added to the list, draft a tweet from @ConorBronsdon before
the change is announced anywhere else:

- **Tag the angel** by their X handle (the same one in the entry's Reach column). If they have no X
  handle, name them and link the site from the Reach column instead — don't invent a tag.
- **Name two or three of their investments**, drawn from the entry's Notable AI investments column so
  the tweet and the row can't drift apart.
- **Say what makes them worth following**, in one line — the thing that made them clear the bar.
- **Link the repo.**
- **End with the contribution invite**: "know an AI angel who belongs here? add them (or yourself)" —
  every announcement rides the list's only working growth loop, so each one should also open the door.
- **Credit the contributor** when the row came from an external PR: tag their handle in the same
  tweet. Public credit is the incentive that brings second PRs; never make a tweet a merge condition.

Draft the tweet at the same time as the row, not after. Two reasons: the tweet is the growth loop for
the list (a tagged angel is the most likely person to repost it), and writing the "why they're worth
following" line is a last check on whether the entry actually clears the inclusion bar — if that line
is hard to write from the sources, the entry is probably thin.

Post only after the entry is merged, so the link resolves to a row that exists. The Announce Draft
workflow writes a draft for each new row to its run summary; paste it into Typefully for review.

## Why only ~39, not the full 55

Time/effort was spent verifying each candidate individually rather than bulk-importing names from
aggregator "top AI angel" listicles (most of those blend VC fund partners, estimated check sizes, and
stale portfolios without dates — exactly the noise this dataset is trying to avoid). 39 solid, individually
verified entries beat a padded 55 with soft evidence. A future maintenance pass has a long list of
candidates below that are one good search away from being upgradeable.

## Excluded candidates and why

**Now VC fund partners, not personal angels** (their checks run through institutional LP capital, which
fails the inclusion bar unless they explicitly frame it as a personal syndicate):
- ~~**Elad Gil**~~ — UPDATE 2026-07-07: added to the list after a follow-up verification pass found he
  still writes personal angel checks that precede fund involvement (e.g., Frame Security, a $50M round he
  first backed personally before Gil Capital followed on, May 2026). Originally excluded here in the seed
  pass as a VC fund partner (Gil Ventures IV, ~$3B institutional vehicle formalized mid-2025) — both things
  are true; he clears the bar via the personal-check side of his activity. See `data/angels.json`.
- **Alessio Fanelli** — Partner/CTO-in-Residence at Decibel Ventures; his recent seed leads (Smol.ai,
  Brightwave) are attributed to the firm, not personal capital. Co-hosts Latent Space with swyx (who *is*
  included).
- **Jack Altman** — ran Alt Capital as a personal-style early-stage fund through 2025, but became a
  General Partner at Benchmark in February 2026 and wound down new Alt Capital investments.
- **Katie Jacobs Stanton** — Moxxie Ventures raised a $95M institutional third fund in 2024; strong AI
  healthcare/robotics activity but it's fund capital, not personal checks.
- **Kanjun Qiu** — GP at Outset Capital; her personal angel portfolio (2 investments) is thin and dated
  (last Oct 2024).
- **Elizabeth Yin** — Hustle Fund GP; writes checks through the fund, not personally.
- **Tikhon Bernstam** — cycling between GP roles (stepped down from Acrew Capital, now Managing Partner
  at Uncommon Capital); no dated personal-capital AI angel evidence found in the ~18-month window.
- **Aditya Agarwal** — included, but flagged: he's a Managing Partner at South Park Commons, and it's
  ambiguous from public sources how much of his activity is fund capital vs. personal allocation. Kept in
  because his own investment listings are described as blending both.

**Founders/execs with no evidence they personally write angel checks:**
- **Ivan Burazin** (Daytona CEO) — every source found is about Daytona *raising* money, not Burazin
  investing in others. Likely a mistaken inclusion in some aggregator lists that confuse "raised funding"
  with "invests."
- **Jason Warner** (Poolside CEO) — same pattern; no personal angel evidence found.
- **Shinji Kim** (Select Star CEO) — described only as an advisor to early-stage startups, not a check-writer.

**Stale (no evidence inside ~18 months):**
- **Cassidy Williams** — last dated investment found was October 2023.
- **Julie Zhuo** — most recent dated event is a portfolio *exit* (Galileo AI, May 2025), not a new check;
  only ~9 companies in her portfolio total.
- **Julia Liuson** — only 2 investments on record, no dates found.
- **Hadi Partovi** — broad historical angel (Facebook, Dropbox, Uber-era), but no AI-specific recent
  activity found; his twin brother Ali Partovi runs Neo, which is AI-talent-focused but is a fund, not
  personal angel capital — worth a closer look in a future pass.

**Unclear / moved roles that complicate "active":**
- **Beyang Liu** (Sourcegraph CTO, Amp co-founder) — only 2 angel investments found, no clear recent
  dates; spending 2025-2026 building Amp rather than angel investing.
- **Max Stoiber** — well-documented historical devtools angel (ran devtoolangels.com), but is now a
  Member of Technical Staff at OpenAI and no specific 2025-2026 investment date was found. Flag for
  re-check — OpenAI employment may or may not restrict outside angel investing.
- **Nikita Bier** — moved into a Lightspeed Ventures partner-style role and product leadership at X;
  consumer-app focus, not core AI infra/devtools.
- **Turner Novak** (Banana Capital) — active investor generally, but no AI-specific dated investment
  evidence found in the window; Banana Capital's stated focus (consumer, fintech, gaming) doesn't clearly
  clear the AI/ML/devtools/AI-infra bar.
- **Packy McCormick** — Not Boring Capital has raised institutional capital and reads as a venture fund
  now rather than a personal angel vehicle, despite Packy's personal brand.
- **Christina Cordova** — no specific AI investment evidence found at all; dropped for lack of any
  verifiable signal, not just staleness.
- **Simon Last** (Notion co-founder) — the one dated AI angel investment found (Imbue, 2023) is outside
  the recency window and no newer activity surfaced.

## Flagged-but-included (read the caveat in the entry before using)

- **Nat Friedman** and **Daniel Gross** — the two most historically significant AI angels of the last
  decade via the informal NFDG partnership. Both joined Meta Superintelligence Labs as full-time operating
  executives in mid-2025 after Meta partially acquired NFDG's portfolio. Their most recent joint personal
  investment found (Composite, October 2025) is inside the 18-month window, but it predates the point
  where their Meta roles were fully spun up — it's genuinely unclear whether either is still writing new
  personal angel checks in 2026. Included because of historical significance and one still-recent data
  point, but this pair is the highest-priority re-verification item for the next maintenance pass.
- **Anjney Midha** — left a16z in October 2025 to launch AMP, his own compute-plus-capital vehicle. Very
  recent transition; AMP's capital structure (personal vs. LP-raised) wasn't confirmed in public sources.
- **Bilawal Sidhu** — a16z venture scout + TED AI curator; scouts typically deploy some personal capital
  alongside the firm's, but no single dated, named check was found — only a general, ongoing pattern of
  activity across 2025-2026.

## Gaps for a future maintenance pass

1. **Check sizes are mostly null.** Only entries where the person (or their own fund's website) stated a
   specific range were populated — aggregator "estimated annual budget" figures (common on Tracxn/Signal/
   PitchBook profile pages) were deliberately excluded as not being the person's own statement. A future
   pass could mine founder-thank-you tweets and term sheets for more of these.
2. **X handles were only included where seen directly in a search result or extremely high-confidence
   (e.g., @naval, @balajis, @amasad, @tobi) for widely known public figures.** A dedicated verification
   pass should click through and confirm every handle before this list goes live — a stale/wrong handle is
   worse than no handle.
3. **Geographic and gender skew.** The list leans US/SF Bay Area and male, reflecting both the source
   material (devtools-angels was largely SF-centric) and search result bias. Worth a deliberate pass
   searching non-US AI angel scenes (Europe — Des Traynor and Thomas Wolf are the only two non-US-based
   entries that made the cut; India, Southeast Asia, Latin America) and prominent women AI angels beyond
   Scott Belsky's and Aditya Agarwal's portfolios (e.g., re-examine Elizabeth Yin, Katie Jacobs Stanton,
   and Ali/Hadi Partovi's Neo network for a personal-capital angle that would clear the bar).
4. **Ali Partovi / Neo** — Neo is explicitly framed as backing early AI/technical talent; worth a dedicated
   look at whether any of Neo's named scouts or Ali personally write angel checks outside the fund.
5. **Sam Altman, Guillaume Verdon, and other mega-names were deliberately not chased** — given OpenAI's
   dominance of Altman's time and lack of any specific recent personal-check evidence surfacing in the
   searches run here, he was skipped rather than force-included on reputation alone. Worth one targeted
   search in a future pass.
6. **Devtools-angels names not re-verified**: of the 41 names in the predecessor list, most (David Yang,
   Moritz Plassnig, Brian Douglas, Brianne Kimmel, Ellen Chisa, Stephanie Friedman, Michael Rybintsev,
   Manuel Weiss, Dion Almaer, Brian Lovin, Eugene Yan, Sankalp Agarwal, Tracy Lee, Patrick Thompson, Kaelig
   Deloumeau-Prigent, Chang Xu, Ilya Lyamkin, Thomas Schranz, Shinji Kim, Jack McCloy, Charlie Marsh,
   Alfonso Subiotto, Luke Michael Byrne, Ekene Eze, Desigan Chinniah, Bukky Adebayo, Kareem Kouddous, Gyan
   Kapur, Thomas Cuvelier) were not individually re-researched in this pass — the list was already a
   2020-21-era snapshot skewed toward general devtools rather than AI specifically, and time was
   prioritized on higher-probability AI-focused candidates instead. A future pass could triage these
   quickly (most likely to still be relevant: Charlie Marsh given his Astral/Ruff/uv profile, though he's
   now a founder himself and may not have personal angel evidence either).

## 2026-07-07 addendum: Luke Tucker added

Added Luke Tucker (Director of Marketing, Cisco/Outshift; Hustle Fund Angel Squad member since Oct 2023)
on Conor's direct request, verified against his self-published post
(https://luketucker.com/angel-investing-and-angel-squad/, dated 2025-11-10 — well inside the ~18-month
window) plus a corroborating search for continued 2026 activity. **Judgment call, flagged rather than
silently decided:** his stated focus is cybersecurity-primary with "agentic development companies" as a
named secondary category, not an AI-first thesis. He clears the bar here because several of his named
investments are squarely AI (CoreWeave — AI infra/GPU cloud; Kilo Code — AI coding agent; Detections.ai,
AgentSystems.ai — agentic/AI security), so his activity plausibly covers AI even though it isn't his sole
focus. A future pass could re-examine whether "AI angels" wants a stricter AI-primary bar, which would
argue for removing him.

## 2026-08-03 addendum: Nick Cobb — second criterion-2 judgment call

Cobb (@loyaltyarm) publicly offered to be listed. Criteria 1, 3 and 4 clear cleanly: Loyalty Ventures is
a syndicate he runs solo (the criterion's second clause, not a fund deploying outside capital), cobbler.ws
carries a current first-person investing statement, and every field is sourced to his own pages.

**Judgment call, flagged rather than silently decided — the same shape as the Luke Tucker addendum above,
and the second time criterion 2 has been the soft spot.** Loyalty Ventures' published thesis is
"pioneering entrepreneurs tackling early detection and prevention of rare cancers, alongside supporting
innovative American Dynamism companies"; the site's sectors are biotech, defense, aerospace, manufacturing,
logistics and healthcare. AI is named nowhere. Four AI companies (Copy.ai, fireflies.ai, Placer.ai,
Teleskope) appear inside 80+ holdings — demonstrated, but not a stated focus area.

Cobb then confirmed to Conor directly that he makes selective AI investments. **That confirmation was
private, and a private confirmation is not a citable source under criterion 4.** The row is therefore held
in a draft PR (#5) pending one public restatement from him — a PR comment, a reply on X, or a line on
cobbler.ws all work, with the site being the durable option. The focus field reads "American Dynamism,
healthcare, selective applied AI" rather than leading with AI, matching how Tucker's cybersecurity-primary
thesis is rendered.

**The pattern worth watching:** both criterion-2 judgment calls so far arrived through a warm channel —
Tucker on Conor's direct request, Cobb through a personal relationship and a public ask. Neither is wrong
on its own, but a bar that only ever bends for people we know is the failure mode this list exists to
avoid. If a third one lands, that is the signal to either tighten criterion 2 to AI-primary or to state
plainly in the README that selective AI investors are in scope.

## 2026-07-08 addendum: deferred-leads backlog pass (0 new adds)

Worked all 11 names in `maintenance/leads-backlog.md`. None cleared the bar this pass —
each entry now has a dated "Re-checked 2026-07-08" note recording what was fetched/searched
and why it still falls short, so a future pass doesn't repeat the same searches. Nitesh
Banta and Lee Robinson remain the two closest (Banta needs paywalled Crunchbase/PitchBook
access to find a fresher deal than Feb 2024; Robinson has a first-person "I do angel
investing" self-statement now but still no named/dated company).

Also spot-checked two follow-up leads named in this file:
- **Ali Partovi / Neo** — confirmed Neo is a VC firm (Wikipedia: "Neo (venture capital
  firm)"), $320M+ raised across funds, $1B+ AUM per Forbes/TechCrunch (Apr 2025, Feb 2026).
  Partovi's highest-profile 2026 activity (first check into Cursor/Anysphere, acquired by
  SpaceX for $60B all-stock, announced June 2026) is fund capital, not personal-check
  capital. Same exclusion reason as the seed pass — no personal-capital angle found. Not
  added.
- **Charlie Marsh** (devtools-angels re-check candidate) — Astral was acquired by OpenAI
  (Mar 20, 2026) and Marsh joined OpenAI's Codex team; Tracxn still shows only 2 historical
  angel investments with no dates. Thinner than most other deferred leads and now an
  OpenAI employee, which typically restricts outside angel activity. Not pursued further;
  removed from the "most likely to still be relevant" flag in the devtools-angels gap note
  above — deprioritize in future passes.

## 2026-07-08 freshness spot-check

Picked 3 existing `angels.json` / README entries at random and re-fetched their
`last_verified` source URLs to confirm no link rot:

| Entry | Source URL | Result |
|---|---|---|
| Daniel Gross | digidai.github.io/2025/11/28/daniel-gross-ai-pioneer-fund-jerusalem-to-meta-superintelligence-deep-analysis/ | HTTP 200 |
| Karri Saarinen | tracxn.com/d/people/karri-saarinen/__izf3sLU5YHX600NV3m8HKRyj0UfeColjifwytI2n2OY | HTTP 200 |
| Josh Buckley | vcsheet.com/who/josh-buckley | HTTP 200 |

All 3 resolved cleanly. No rot found; no entries need re-verification from this check alone.

## Legal/process note

No text, descriptions, categorizations, or ordering from `swyxio/devtools-angels` or `Nutlope/aiangels`
was copied. Names discovered there were treated purely as leads and independently re-verified through
2025-2026 primary and secondary sources before inclusion; several names from that list were in fact
excluded here for lack of current evidence (see above). `Nutlope/aiangels` contributed zero names since
its actual angel data lived in a Prisma-backed database not present in the git repository.
