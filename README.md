# Slab Edge

Compare **raw card prices** to **CGC 10 / Pristine** eBay sold comps in one place to spot grading plays.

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

## GitHub Pages

1. Repo **Settings → Pages → Source**: GitHub Actions
2. Merge to `main` (or run the **Deploy to GitHub Pages** workflow)
3. Site URL: `https://<owner>.github.io/Cards/`

## Data

- Bundled sample comps live in `src/data/samplePlays.ts`
- Optional feed: `public/data/plays.json` (empty array falls back to samples)
- Each row links out to eBay sold search so you can verify before submitting to CGC

Live price APIs are not wired yet — see `CLIENT-QUESTIONS.md` for what to ask the client before connecting a feed.

## Client discovery

Send **`CLIENT-QUESTIONS.md`** before locking scope (category, grades, raw source, fees, refresh method).
