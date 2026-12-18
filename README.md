# Slab Edge

Scan **TCGPlayer-derived raw market prices** against **CGC graded comps** for Fanatics → CGC → auction plays.

Static Vite + React app — deploys to **GitHub Pages** from `main`.

Live site: https://fullstackslife.github.io/Cards/

## Product decisions (v1)

Authoritative Mark questionnaire answers live in **[docs/v1-product-decisions.md](docs/v1-product-decisions.md)** (Pokémon + One Piece, EN/JA, CGC 10+ comps, break-even vs grade 9, TCGPlayer raw, daily cost inputs, one-click contender scan). Treat that doc as source of truth when defaults or discovery notes disagree. Remaining open items also tracked in `CLIENT-QUESTIONS.md`.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints (base path is `/Cards/` to match the repo name).

```bash
npm run build
npm run preview
```

## Play rules (Mark Cook defaults)

- **Raw** = TCGPlayer Near Mint intent; free feed uses **TCGCSV market** (≈ NM for modern — labeled honestly)
- **Filter** = raw between **$X and $Y**
- **Investment** = raw + grading fee ($11) + shipping ($0 default)
- **Floor OK** when **eBay last sold** CGC 9 ≥ investment
- **Play** when floor OK and CGC 10/Pristine **last sold** ≥ **2×** investment
- Auction / marketplace fee % defaults to **0** (editable — set your Fanatics take-rate)
- **Comp average** (locked v1): average of last **5** sales in **30** days; if fewer than 5 in-window, use **last sale** only

## Free price feeds (how this stays usable on Pages)

GitHub Pages is static — **no API secrets in the browser**. A GitHub Action builds `public/data/plays.json` and commits it; the Pages deploy workflow then ships the site.

| Source | Role | Key needed? |
|--------|------|-------------|
| **[TCGCSV](https://tcgcsv.com/docs)** | Primary raw prices (TCGPlayer-derived market, daily) | **No** |
| **[JustTCG](https://justtcg.com/)** (optional) | CGC graded **estimates** (sales-based, not eBay last sold) | Yes — `JUSTTCG_API_KEY` Actions secret |
| **eBay sold deep-links** | Verification of CGC 9 / 10 / Pristine last sold | No |
| pokemontcg.io / pokemon-tcg-data | Catalog reference (IDs via TCGPlayer product id in feed) | No for v1 |

**Not wired as core scrapers:** brittle eBay HTML scrapers (ToS / fragility). There is no free public eBay sold API.

### What is live vs estimate

- **Live free:** TCGCSV market prices for modern English + Japanese singles in a default band ($3–$80), capped (~400 cards), sealed excluded.
- **Honest label:** `TCGCSV / TCGPlayer market (approx NM for modern; not a true NM SKU)`.
- **Graded:** empty by default → UI shows **Needs CGC comps** + eBay sold links (raw scan still useful).
- **If `JUSTTCG_API_KEY` is set:** optional CGC estimates labeled as JustTCG estimates — **not** “eBay last sold.”

### Refresh the feed

```bash
# Local (writes public/data/plays.json)
npm run build:plays
```

Or run **Actions → Update plays feed → Run workflow** (also runs daily on a cron).

Optional repo secret:

- `JUSTTCG_API_KEY` — free-tier JustTCG key for CGC estimates. App works with TCGCSV-only if missing.

The update workflow commits `plays.json` only when content changes (avoids empty loops). That push to `main` triggers **Deploy to GitHub Pages**.

## GitHub Pages

1. Repo **Settings → Pages → Source**: GitHub Actions
2. Merge to `main` (or run **Deploy to GitHub Pages** / **Update plays feed**)
3. Site URL: `https://fullstackslife.github.io/Cards/`

## Data

- Live feed: `public/data/plays.json` (`sourceLabel`, `updatedAt`, `plays[]`)
- Fallback samples: `src/data/samplePlays.ts` (only when feed `plays` is empty)
- Each row links to eBay sold search for CGC verification

## Day-to-day (Mark)

This is meant to **change the routine**: a short daily shortlist with working buy + sold links — not a 400-row empty spreadsheet of sample comps.

1. Open the Pages site (or local preview after `npm run build:plays`).
2. Confirm **Price feed** shows Live + a recent `updatedAt` (ignore anything labeled DEMO/sample).
3. Set the **raw band** (default **$3–$30** for low-cost Fanatics plays; change $X–$Y anytime).
4. Stay on **Today’s list** — top ~20 cheapest investment cards still missing CGC comps.
5. For each card: **Buy raw (TCGPlayer)** → open **CGC 9 / 10 / Pristine sold** (Pokémon category, cleaned queries) → paste last sold → **Save comps** (or **Skip**).
6. Overrides stay in **this browser** and recompute floor / upside / play.
7. Switch to **Plays** when pasted comps clear Mark’s rules (CGC 9 ≥ inv., 10/Pristine ≥ 2×).
8. Full table is optional dump — not the daily path.

## Client discovery

Remaining open items (Fanatics fee %, listing filters) live in `CLIENT-QUESTIONS.md`.
