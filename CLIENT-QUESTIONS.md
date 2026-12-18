# Client clarity questions — grading plays tool

Please answer these so we can build the right first version (static site on GitHub Pages). Short answers are fine.

## 1. Card universe

1. Which categories matter for v1?
   - Pokémon / TCG only
   - Sports only
   - Both (if both, which first?)
2. Any sets, eras, or price bands to prioritize? (e.g. modern Japanese, vintage WOTC, $20–$200 raw only)
3. Should we exclude sealed product, lots, and “damaged / HP” comps?

## 2. Grades & comps

4. Target graded comps for v1: **PARTIALLY ANSWERED**
   - Floor comps: **CGC 9** (required for safety filter)
   - Upside comps: **Both CGC 10 and Pristine** (side by side)
   - Also PSA 10 / BGS Black Label later? **still open**
5. For “last sold,” do you mean:
   - Most recent single sold listing
   - Average of last N sold (e.g. 5 / 10 / 30 days)
   - Median of recent sold
6. Auction only, Buy It Now only, or both? Any filters (sold as “authentic,” no “like new” mismatches)?
7. How strict should matching be on set / card number / language / edition (1st vs unlimited)?

## 3. Raw price definition

8. What should “raw” mean?
   - TCGPlayer market / mid
   - Recent eBay raw sold
   - PriceCharting ungraded
   - Your own acquisition cost (manual entry)
9. If raw and graded come from different sources, is that OK for v1?

## 4. What counts as a “grading play”

10. Formula preference: **ANSWERED (Fanatics → CGC → auction)**
    - Investment = raw + grading fee + shipping
    - Floor: CGC 9 value ≥ investment (safety)
    - Upside: CGC 10 and/or Pristine ≥ minUpsideMultiple × investment (default 2×)
    - Edge/ROI still shown after optional auction fees, but “Play” uses floor + upside
11. Default cost assumptions: **PARTIALLY ANSWERED**
    - CGC grading fee: **$11** (default)
    - Shipping: **default $0** (editable; Fanatics often handles auction path)
    - Marketplace / Fanatics auction fee %: **still open** — UI defaults to 0%, editable; enter real take-rate when known
    - Min upside multiple: **2×** (default); min edge/ROI no longer required for Play flag
12. Liquidity rule: ignore cards with fewer than X graded sales in the last Y days? **still open** (v1 default: ≥1 graded 10/Pristine comp)

## 5. How they’ll use it day to day

13. Primary workflow:
    - Search one card at a time
    - Paste / upload a list (CSV of cards you already own or are hunting)
    - Browse a ranked “best plays today” table
14. Do they need a watchlist / saved plays, or is a daily scan enough for v1?
15. Mobile-first (phone while buying) or desktop research?

## 6. Data freshness & GitHub Pages limits

GitHub Pages is static (no live server). Live prices need a feed we refresh somehow.

16. For v1, which is acceptable?
    - Sample / manually curated data first, then live feeds
    - Daily auto-refresh via GitHub Action writing a JSON file into the repo
    - Manual “export comps → upload CSV/JSON” each morning
17. Preferred data provider if they already pay for one:
    - eBay API
    - PriceCharting
    - Pokémon Price Tracker / similar
    - 130point / other comps tool
    - None yet — recommend one
18. Any API keys / subscriptions they can provide for the chosen source?

## 7. Product & ownership

19. Public GitHub Pages URL OK, or private repo / password later?
20. Brand name / logo / colors, or OK for us to name it for now?
21. Who is the end user — you, the client only, or a small team / community?
22. Success metric for v1: “finds 3 plays a week,” “replaces tab-hopping for comps,” or something else?

## Nice-to-have (can defer)

23. Grading queue ETA / turnaround time in the edge calc?
24. Population / census awareness (scarce Pristine vs common CGC 10)?
25. “Already graded elsewhere” conversion plays (PSA 9 → CGC crossover)?

## Clarified economics (2026-03)

Workflow: buy low-cost raw → send to Fanatics to grade with CGC → Fanatics auctions.

| Input | Default | Notes |
|-------|---------|--------|
| Grading fee | $11 | Editable |
| Shipping | $0 | Editable; add if you pay postage separately |
| Auction fee % | 0% | Editable — real Fanatics % still needed |
| Floor | CGC 9 ≥ investment | Investment = raw + fee + shipping |
| Upside | graded ÷ investment ≥ 2 | For CGC 10 and/or Pristine |
