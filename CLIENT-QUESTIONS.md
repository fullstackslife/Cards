# Client clarity questions — grading plays tool

Answers from Mark Cook (Messenger) are marked. Short answers still help on the open items.

## 1. Card universe

1. Which categories matter for v1?
   - Pokémon / TCG only ← **likely** (TCGPlayer NM named)
   - Sports only
   - Both (if both, which first?)
2. Any sets, eras, or price bands to prioritize? **PARTIALLY ANSWERED**
   - Raw band is user-settable ($X–$Y) — default scan band in UI: $0–$100
   - Specific sets/eras still open
3. Should we exclude sealed product, lots, and “damaged / HP” comps? **still open**

## 2. Grades & comps

4. Target graded comps for v1: **ANSWERED**
   - Floor: **CGC 9** eBay last sold
   - Upside: **CGC 10 and Pristine** eBay last sold
   - Also PSA 10 / BGS Black Label later? **still open**
5. For “last sold,” do you mean: **ANSWERED**
   - **Most recent single sold listing** (eBay last sold)
6. Auction only, Buy It Now only, or both? Any filters? **still open**
7. How strict should matching be on set / card number / language / edition? **still open**

## 3. Raw price definition

8. What should “raw” mean? **ANSWERED**
   - **TCGPlayer Near Mint**
9. If raw and graded come from different sources, is that OK for v1? **ANSWERED**
   - Yes: TCGPlayer NM + eBay last sold graded

## 4. What counts as a “grading play”

10. Formula: **ANSWERED (Mark)**
    - Investment = TCGPlayer NM + $11 grading (+ optional shipping)
    - Floor: eBay last-sold CGC 9 ≥ investment
    - Upside: eBay last-sold CGC 10/Pristine ≥ 2× investment
11. Default cost assumptions: **PARTIALLY ANSWERED**
    - Grading fee: **$11**
    - Shipping: default $0 (editable)
    - Fanatics auction fee %: **still open** (UI default 0%)
12. Liquidity rule: min graded sales in last Y days? **still open** (v1: ≥1 upside comp)

## 5. How they’ll use it day to day

13. Primary workflow: **ANSWERED**
   - **Automated scan / ranked table** — not one-by-one manual compare
   - Filter by raw NM price range ($X–$Y)
14. Watchlist / saved plays vs daily scan? **still open**
15. Mobile-first or desktop? **still open** (Messenger suggests phone-friendly)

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
| Raw | TCGPlayer Near Mint |
| Graded | eBay last sold (CGC 9 / 10 / Pristine) |
| Grading fee | $11 |
| Filter | Raw NM between $X and $Y |
| Floor | (NM + $11) ≤ CGC 9 last sold |
| Upside | CGC 10 or Pristine last sold ≥ 2 × investment |
| Workflow | Fanatics grades with CGC → auctions |
