# Client clarity questions — grading plays tool

Answers from Mark Cook are marked. Authoritative questionnaire lock-in: **[docs/v1-product-decisions.md](docs/v1-product-decisions.md)**. Prefer that doc when an older Messenger note conflicts.

## 1. Card universe

1. Which categories matter for v1? **ANSWERED (questionnaire)**
   - **Pokémon and One Piece** trading cards only (not sports)
2. Any sets, eras, or price bands to prioritize? **ANSWERED (questionnaire) + UI**
   - **All eras** — vintage through modern; no era exclusion
   - Languages: heavy **English and Japanese**
   - Raw band is user-settable ($X–$Y) — UI default scan band $3–$30 for low-cost Fanatics plays
3. Should we exclude sealed product, lots, and “damaged / HP” comps? **PARTIALLY ANSWERED**
   - Feed already excludes sealed / non-singles. Damaged/HP comps exclusion still open

## 2. Grades & comps

4. Target graded comps for v1: **ANSWERED (questionnaire)**
   - Target / upside: **CGC 10 or better** (includes Pristine / higher)
   - Break-even floor: by default investment ≤ value in a **9** (user can lower comparison grade for vintage)
   - Later public audience: option to select **PSA over CGC** is valuable (Mark personally doesn’t use PSA)
5. For sold value, do you mean: **ANSWERED (questionnaire)**
   - Average of **last 5 sales in the last 30 days**; if fewer than 5 in 30 days, **last sale only**
6. Auction only, Buy It Now only, or both? **ANSWERED (questionnaire)**
   - **Both** Buy It Now and auctions
7. How strict should matching be on set / card number / language / edition? **ANSWERED (questionnaire)**
   - **Heavy focus** on set / card number / language / edition (1st vs unlimited)

## 3. Raw price definition

8. What should “raw” mean? **ANSWERED**
   - **TCGPlayer market value** (NM intent; TCGCSV market labeled honestly as ≈ NM for modern)
9. If raw and graded come from different sources, is that OK for v1? **ANSWERED**
   - Yes — preferred. Graded: eBay sold (paste / verify); optional JustTCG estimates

## 4. What counts as a “grading play”

10. Formula: **ANSWERED (questionnaire + Fanatics ops)**
    - Edge = graded sale − raw − grading fee − shipping − marketplace fees
    - Operational play flags in app: Floor CGC 9 ≥ investment; Play when also CGC 10/Pristine ≥ 2× investment
11. Default cost assumptions: **ANSWERED (questionnaire)**
    - Grading fee, shipping, and similar variable costs: **manual entry for the day** (UI starters: grading $11, shipping $0, marketplace fee 0%)
12. Liquidity rule: min graded sales in last Y days? **ANSWERED (questionnaire)**
    - Prefer 5 sales in 30 days for average; else fall back to last sale

## 5. How they’ll use it day to day

13. Primary workflow: **ANSWERED (questionnaire)**
   - Load → **set values for today** → **one key / one click** → contender list (prices, break-even grade points, upside, links)
14. Watchlist / saved plays vs daily scan? **ANSWERED (questionnaire)**
   - **Daily / on-demand contender scan** is the core; watchlist not emphasized
15. Mobile-first or desktop? **ANSWERED (questionnaire)**
   - **Desktop-first** (Mark); mobile option ideal for many clients later

## 6. Data freshness & GitHub Pages limits

16. Refresh method for live TCGPlayer + eBay? **ANSWERED (v1 free path)**
   - Daily GitHub Action writes `public/data/plays.json` from **TCGCSV** (TCGPlayer market)
   - Graded: eBay verify links (no free sold API); optional JustTCG estimates via `JUSTTCG_API_KEY`
17. Preferred provider / API keys? **PARTIALLY ANSWERED**
   - Zero-key raw: TCGCSV. Optional graded: JustTCG free tier secret
18. Any subscriptions they already pay for? **still open**

## 7. Product & ownership

19–22. Public Pages, branding, end user, success metric — **still open**

## Nice-to-have (can defer)

23–25. Turnaround, population, crossover plays — **still open**

## Locked formula (Mark Cook)

| Piece | Rule |
|-------|------|
| Universe | Pokémon + One Piece; EN + JA; all eras |
| Match keys | Set / card number / language / edition |
| Raw | TCGPlayer market (NM intent) |
| Graded comps | CGC 10+ target; floor vs grade 9 (adjustable lower for vintage) |
| Comp average | Last 5 sales in 30 days → average; else last sale |
| Sale types | BIN + auctions |
| Grading / shipping / fees | Manual daily entry (UI starters $11 / $0 / 0%) |
| Edge | graded − raw − grading − shipping − marketplace fees |
| Ops play flag (app) | CGC 9 ≥ inv. and CGC 10/Pristine ≥ 2× inv. |
| Workflow | Set today’s costs → one-click contender scan (desktop-first) |
