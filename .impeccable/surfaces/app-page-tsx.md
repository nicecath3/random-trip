---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/components"]
---

# RandomTrip main surface (app/page.tsx)

Scope: the single app screen (map + 2-step roulette + result panel). Mode: Operate.
Audience: people who like spontaneous trips, deciding on a phone or laptop where to go this weekend.
Task: spin or pick a region, then read places/food/cafes and weather for it, copy a share link.
Constraints: free API tiers; keep d3-geo + GeoJSON maps, all features and data flow unchanged.

## Direction contract

THESIS: The drawn destination is hung as a road sign: one saturated national-road-blue panel with a thin inset keyline. Refuses the category default of a header, a hero and a grid of same-size white cards.

OWN-WORLD: Restrained road-sign system. One hue: national-road blue #1d4fa0 for the destination sign and map selection, deep navy #143876 for buttons, lane yellow #f5c84b only for the cell the roulette is passing. Cool grey ground #f3f4f7, white rail and panels with 1px lines. Pretendard, one family, weights 400 to 700, no italics. Signs carry a white pictogram square; no decorative arrows (nothing that looks clickable but is not).

STORY: The visitor sees the Korea map, a 3x3 province board and one navy spin button, spins, watches the yellow cell run across map and board while the sign's name flips, sees it settle, then picks a county the same way and reads weather and place lists under the blue sign, and copies the link.

FIRST VIEWPORT: Desktop: 360px white rail at left with wordmark, a labelled national map filling the rail height, and a secondary 전국에서 뽑기 button at the bottom. Right: a step marker (도 → 시·군 → 둘러보기), then the sign. Empty state is a white sign "어디로 떠날까요?" with the primary 전국에서 뽑기 button, plus the province board. Province draw and a chosen province use the white route sign (시·군 뽑기, 도 다시 고르기); at 1200px+ the county map and grouped chips sit side by side. Only the final county gets the blue destination sign (name 36-56px) with 다시 뽑기 / 직접 고르기 / 링크 복사, then the weather card (day pills), pill tabs with counts and a lined place list (2-3 columns by width). Mobile: rail on top (map in a grey frame), sign and content below.

FORM: Road-sign wayfinding, grounded candidate 4 of 7, refined after user feedback (brown, green, heavy keylines and arrows removed). seed:8897cd77557c727d. Signature move: the sign's name slot flips through candidate names during the roulette and settles once; the yellow cell steps one place at a time on map and board.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
