# Slab Edge

Scan **TCGPlayer Near Mint** raw against **eBay last-sold** CGC comps for Fanatics → CGC → auction plays.

Static Vite + React app — deploys to **GitHub Pages** from `main`.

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

- **Raw** = TCGPlayer Near Mint; filter band **$X–$Y**
- **Investment** = NM + grading fee ($11) + shipping ($0 default)
- **Floor OK** when eBay **last sold** CGC 9 ≥ investment
- **Play** when floor OK and CGC 10/Pristine **last sold** ≥ **2×** investment
- Auction / marketplace fee % defaults to **0** (editable — set your Fanatics take-rate)

## GitHub Pages

1. Repo **Settings → Pages → Source**: GitHub Actions
2. Merge to `main` (or run the **Deploy to GitHub Pages** workflow)
3. Site URL: `https://<owner>.github.io/Cards/`

## Data

- Bundled sample comps live in `src/data/samplePlays.ts` (includes CGC 9 / 10 / Pristine)
- Optional feed: `public/data/plays.json` (empty array falls back to samples)
- Each row links out to eBay sold search so you can verify before submitting

Live price APIs are not wired yet — see `CLIENT-QUESTIONS.md` for remaining open items before connecting a feed.

## Client discovery

Send **`CLIENT-QUESTIONS.md`** before locking remaining scope (category, raw source, Fanatics fee %, refresh method).
