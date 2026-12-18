# Cards / Slab Edge — v1 product decisions

Authoritative v1 decisions from Mark (stakeholder questionnaire). Prefer this document over informal Messenger notes when implementing or changing defaults.

**Status:** Locked for v1  
**Product in repo:** **Slab Edge** — Vite + React grading-plays scanner (GitHub Pages)  
**Live site:** https://fullstackslife.github.io/Cards/  
**Audience:** Engineering / product working on `fullstackslife/Cards`

> This repo is **not** empty. `main` holds the full Slab Edge app (merged from PRs #1–#5). Feature branches under `cursor-stack/*` are the incremental history of that product.

---

## Product summary

Desktop-first tool: set day’s costs → scan / work a contender shortlist → verify CGC comps (eBay sold links + paste) → flag Fanatics → CGC → auction plays when floor and upside rules clear.

---

## Where the product lives (branches)

| Branch | Role | Notes |
|--------|------|-------|
| **`main`** | **Shipped product** | Full app after merges of PRs #1–#5. Deploy source for Pages. |
| `cursor-stack/slab-edge-grading-plays-1806` | PR #1 (merged) | Initial Slab Edge static scanner + CGC floor / 2× upside |
| `cursor-stack/mark-tcgplayer-ebay-filters-1806` | PR #2 (merged) | TCGPlayer NM intent + eBay last-sold framing |
| `cursor-stack/free-price-feeds-1806` | PR #3 (merged) | TCGCSV → `public/data/plays.json` + Actions |
| `cursor-stack/comp-capture-improvements-1806` | PR #4 (merged) | Comp paste + “Check on eBay” candidate queue |
| `cursor-stack/mark-routine-useful-c793` | PR #5 (merged) | Daily shortlist / Mark workflow UX |
| `cursor-stack/mark-v1-product-decisions-c92d` | PR #7 (this) | Decisions doc + alignment of code defaults to Mark lock-in |

---

## Locked decisions (Mark)

### Card universe

| Decision | v1 choice |
|----------|-----------|
| Games | **Pokémon** and **One Piece** only (TCG, not sports) |
| Languages | Heavy focus on **English** and **Japanese** |
| Eras | **All eras** — vintage through modern; no era exclusion |
| Identity matching | Strict: **set / card number / language / edition (1st vs unlimited)** |

### Grades & comps

| Decision | v1 choice |
|----------|-----------|
| Target grade for comps | **CGC 10 or better** (includes Pristine / higher) |
| Default break-even | Investment (raw + grading + shipping) **≤ value in a 9** |
| Break-even flexibility | User can **lower** comparison grade for vintage |
| Grading company | Default **CGC**; later public option to select **PSA** |
| Sold comps | **Both Buy It Now and auctions** |
| Average value | Avg of **last 5 sales in last 30 days**; if fewer than 5 in-window → **last sale only** |
| Matching strictness | Same as identity keys above |

### Prices & costs

| Decision | v1 choice |
|----------|-----------|
| Raw / ungraded | **TCGPlayer market value** |
| Graded vs raw | **Different sources OK / preferred** |
| Shipping / grading / variable costs | **Manual daily entry** (not locked numbers the user cannot change) |

### Workflow / UX

| Decision | v1 choice |
|----------|-----------|
| Primary flow | Set today’s costs → **one-click / shortlist contender scan** |
| Watchlist | **Not required** for v1 |
| Platform | **Desktop-first**; mobile later |

**Edge (informational):**

```
edge = graded_sale − raw − grading_fee − shipping − marketplace_fees
```

**Ops play flag already in the app (Fanatics path):** floor CGC 9 ≥ investment **and** CGC 10/Pristine ≥ **2×** investment (`minUpsideMultiple`).

---

## Code map (actual modules on `main` / this PR)

| Concern | Path | Current behavior |
|---------|------|------------------|
| App shell / raw band / views | `src/App.tsx` | Default raw band **$3–$30**; views: Today’s list / Plays / Full table |
| Cost inputs UI | `src/components/Assumptions.tsx` | Editable grading / shipping / fee % / min upside / min comps |
| Cost defaults | `src/lib/calculate.ts` → `DEFAULT_COSTS` | `gradingFee: 11`, `shipping: 0`, `marketplaceFeePct: 0`, `minUpsideMultiple: 2`, `minGradedSales: 1` |
| Comp average (5 / 30d) | `src/lib/calculate.ts` → `compValue`, `COMPS_WINDOW_DAYS`, `COMPS_AVG_SALE_COUNT` | Avg last 5 in 30 days, else last sale |
| Floor / upside / play | `src/lib/calculate.ts` → `metricsFor`, `buildPlayboard` | Floor vs CGC 9; upside CGC 10 / Pristine |
| Card types | `src/data/types.ts` | `game`: pokemon \| one_piece \| …; `language`: EN \| JP \| Other |
| Candidate queue | `src/components/CandidateQueue.tsx` | Daily shortlist missing CGC comps |
| Comp paste | `src/components/CompCapture.tsx` | Manual single-price paste per grade → localStorage |
| eBay sold links | `src/lib/ebaySearch.ts` | Sold+completed search; Pokémon category; One Piece query bit |
| Buy raw links | `src/lib/cardIdentity.ts` | TCGPlayer product URL helpers |
| Identity cleanup | `src/lib/cardIdentity.ts` | Name/number dedupe for searches (not full edition key yet) |
| Feed loader | `src/data/loadPlays.ts` | `public/data/plays.json` else samples |
| Sample fallback | `src/data/samplePlays.ts` | Only when feed empty |
| Free raw feed build | `scripts/build-plays-feed.mjs` | TCGCSV Pokémon category; EN+JA; sealed skipped. Product policy = all eras; Action default `FEED_PUBLISHED_SINCE=2023-01-01` for size/time caps (override env for vintage) |
| Feed Actions | `.github/workflows/update-plays-feed.yml` | Cron / manual rebuild of `plays.json` |
| Pages deploy | `.github/workflows/pages.yml` | Static Vite build → GitHub Pages |
| Discovery backlog | `CLIENT-QUESTIONS.md` | Open items; points here as authority |

---

## Alignment vs Mark (honest gap list)

| Mark decision | In code today? | Notes / files |
|---------------|----------------|---------------|
| Pokémon + One Piece | **Partial** | Types + eBay query support One Piece (`types.ts`, `ebaySearch.ts`). Feed builder is **Pokémon TCGCSV category only** — One Piece enrichment still TODO. |
| EN + JA | **Yes (this PR)** | Feed no longer skips Japanese groups; tags `language` EN/JP in `build-plays-feed.mjs`. |
| All eras | **Policy yes / feed partial** | Product allows all eras. Feed builder defaults to groups published since **2023-01-01** so the GitHub Action stays within size/time caps; set `FEED_PUBLISHED_SINCE=1900-01-01` (or similar) for vintage-inclusive rebuilds. |
| Strict set / # / language / edition | **Partial** | Set + number used in UI/search; language displayed; **edition (1st vs unlimited) not modeled** on `CardPlay`. |
| CGC 10+ comps | **Yes** | Upside grades `CGC 10` / `CGC Pristine` in App + calculate. |
| Break-even vs grade 9 | **Yes (fixed to 9)** | Floor always CGC 9. **No UI yet to lower compare grade for vintage.** |
| Avg last 5 in 30d else last sale | **Partial** | Logic in `compValue()`. Manual paste path still stores **one** price per grade (`CompCapture` / overrides), so queue workflow remains last-sale until multi-sale capture or feed comps exist. |
| BIN + auctions | **Implicit** | eBay sold deep-links (`LH_Sold` + `LH_Complete`) include both; no separate BIN-only filter. |
| Raw = TCGPlayer market | **Yes** | TCGCSV market labeled as ≈ NM for modern. |
| Graded from different source | **Yes** | eBay paste / links; optional JustTCG estimates via secret. |
| Manual daily costs | **Yes** | Assumptions panel; starters $11 / $0 / 0% are editable, not hard locks. |
| One-click contender scan | **Mostly** | Default view **Today’s list** on live feed; costs panel toggled. |
| Watchlist not required | **Yes** | No watchlist feature in v1 UI. |
| Desktop-first | **Yes** | Layout tuned for desktop; no mobile-first shell. |
| PSA company option later | **Not built** | CGC-only labels/grades today. |

---

## Suggested config constants (canonical names)

These match Mark’s lock-in; prefer exporting from `calculate.ts` / feed script rather than inventing a second settings file:

- `games`: `["pokemon", "one_piece"]`
- `languages`: `["EN", "JP"]`
- `eras`: all (product); feed default `FEED_PUBLISHED_SINCE=2023-01-01` (override for vintage)
- `match_keys`: `["set", "card_number", "language", "edition"]` ← edition still to implement
- `grading_company_default`: `CGC`
- `target_grades`: `["CGC 10", "CGC Pristine"]`
- `break_even_compare_grade_default`: `9` (adjustable lower — UI TBD)
- `comps_sale_types`: BIN + auction (eBay sold search)
- `COMPS_WINDOW_DAYS`: `30`
- `COMPS_AVG_SALE_COUNT`: `5`
- `raw_price_source`: TCGCSV / TCGPlayer market
- `graded_price_source`: eBay sold (paste) ± optional JustTCG
- Daily inputs: `gradingFee`, `shipping`, `marketplaceFeePct` via `Assumptions`
- Ops filter: `minUpsideMultiple` default `2` (Fanatics path; editable)

---

## Open questions

1. **Marketplace fee starter %** — Fanatics take-rate still unknown (UI default 0%).
2. **PSA grade mapping** — when public users pick PSA, how PSA 10 / qualifiers map to CGC 10+ / break-even-vs-9.
3. **One Piece feed** — wire TCGCSV (or other) One Piece category into `build-plays-feed.mjs`.
4. **Damaged / HP comps** — hard-exclude from sold averages?
5. **Multi-sale paste / capture** — so 5-in-30 averages work in the daily queue, not only when feed arrays are populated.
6. **Edition field** — add 1st vs unlimited (and matching) on `CardPlay` + feed.
7. **Adjustable floor grade** — UI to lower break-even compare grade for vintage.
8. **Mobile timing** — thin responsive shell later; not required for Mark’s primary use.
