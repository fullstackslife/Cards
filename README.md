# Slab Edge

Scan **TCGPlayer-derived raw market prices** against **CGC graded comps** for Fanatics → CGC → auction plays.

Static Vite + React app — deploys to **GitHub Pages** from `main`.

Live site: https://fullstackslife.github.io/Cards/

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

- **Live free:** TCGCSV market prices for modern English singles in a default band ($3–$80), capped (~400 cards), sealed excluded.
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

1. Open the Pages site (or local preview after `npm run build:plays`).
2. Set the **raw band** ($X–$Y).
3. Browse the table (leave **Plays only** off until graded comps exist).
4. For each candidate: open **eBay sold** for CGC 9 floor and CGC 10 / Pristine upside.
5. If floor covers investment (raw + $11) and upside ≥ 2× → Fanatics / CGC path.

## Client discovery

Remaining open items (Fanatics fee %, listing filters) live in `CLIENT-QUESTIONS.md`.
