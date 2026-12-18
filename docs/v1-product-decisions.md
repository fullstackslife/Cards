# Cards v1 product decisions

Authoritative v1 decisions from Mark (stakeholder questionnaire). Prefer this document over informal notes when implementing grading-arbitrage / comps features.

**Status:** Locked for v1  
**Source:** Mark questionnaire answers  
**Audience:** Engineering / product building the Card universe comps tool

---

## Product summary

A desktop-first tool that, after the user sets day’s costs, runs a one-click scan and returns grading-play contenders with prices, break-even grade points, upside, and links to listed/sold comps.

---

## Card universe

| Decision | v1 choice |
|----------|-----------|
| Games | **Pokémon** and **One Piece** only (TCG, not sports) |
| Languages | Heavy focus on **English** and **Japanese** (what TCGplayer primarily sells for these TCGs) |
| Eras | **All eras** — vintage through modern; no era exclusion |
| Identity matching | Strict priority: **set / card number / language / edition (1st vs unlimited)** — same card from different sets can differ greatly in value |

---

## Grades & comps

| Decision | v1 choice |
|----------|-----------|
| Target grade for comps | **CGC 10 or better** (includes Pristine / grades above 10 as applicable) |
| Default break-even comparison | Break-even cost (near-mint raw + grading cost) should be **≤ value of the card in a 9** |
| Break-even flexibility | User can **lower the comparison grade** for old vintage where break-even may land against much lower grades |
| Grading company | Default **CGC**; later public audience should be able to **select PSA over CGC** |
| Sold comps sources | **Both Buy It Now and auctions** |
| Average value | Average of **last 5 sales in the last 30 days**; if fewer than 5 in 30 days, use **last sale only** |
| Matching strictness | Same as card identity: set / card number / language / edition |

---

## Raw & graded price sources

| Decision | v1 choice |
|----------|-----------|
| Raw / ungraded price | **TCGPlayer market value** |
| Graded vs raw sources | **Different sources are OK and preferred** for v1 |
| Shipping | **Manual entry** (shipping varies too much to hard-code) |

---

## What counts as a grading play

**Edge formula (standard):**

```
edge = graded_sale − raw − grading_fee − shipping − marketplace_fees
```

| Decision | v1 choice |
|----------|-----------|
| Grading cost | **Manual entry** — varies by volume/user; not hard-coded defaults the user cannot override |
| Other variable costs | Same pattern: user sets values **for the day** before scanning |

---

## Day-to-day workflow

1. Load program  
2. **Set values for today** (grading fee, shipping, marketplace fees, comparison grade if needed)  
3. **One key / one click** → generate contender list  

Each contender should show:

- Current prices  
- Break-even grade points  
- Upside potential  
- Links to currently listed or sold items  

| Decision | v1 choice |
|----------|-----------|
| Watchlist | **Not emphasized** — daily / on-demand contender scan is the core |
| Platform | **Desktop-first** (primary usage); **mobile option ideal** for many clients later |

---

## Suggested implementation defaults (when code exists)

Use these as starting config / settings defaults; always allow override for day costs:

- `games`: `["pokemon", "one_piece"]`
- `languages`: `["en", "ja"]`
- `eras`: all (no filter)
- `match_keys`: `["set", "card_number", "language", "edition"]`
- `grading_company_default`: `CGC`
- `target_grade`: `CGC 10+` (Pristine / higher included)
- `break_even_compare_grade_default`: `9`
- `comps_sale_types`: `["buy_it_now", "auction"]`
- `comps_window_days`: `30`
- `comps_avg_sale_count`: `5` (fallback: last sale if &lt; 5)
- `raw_price_source`: `tcgplayer_market`
- `graded_price_source`: separate from raw (provider TBD)
- `grading_fee` / `shipping` / `marketplace_fees`: user-entered daily inputs (no locked numeric defaults)
- `primary_ux`: one-click contender scan after daily cost entry

---

## Open questions

Only items still ambiguous after Mark’s answers (app already uses eBay sold paste + TCGCSV raw):

1. **Marketplace fee starter %** — Fanatics take-rate still unknown (UI default 0%; manual override required).
2. **PSA grade mapping** — when users later pick PSA, how PSA 10 / qualifiers map to the CGC 10+ / break-even-vs-9 model.
3. **One Piece feed** — TCGCSV Pokémon category is wired; One Piece category / enrichment still to add.
4. **Feed era window** — product allows all eras; free TCGCSV Action still defaults to sets published since 2023 for time/size caps (`FEED_PUBLISHED_SINCE` overrides).
5. **Damaged / HP comps** — whether to hard-exclude from sold averages.
6. **Mobile timing** — v1 desktop only vs thin responsive shell in the same release (ideal later, not required for Mark’s primary use).
