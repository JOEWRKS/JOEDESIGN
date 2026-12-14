# DESIGN — Tidewater Kayaks

**Product Authority:** PRODUCT.md

## Project Decisions

D6 The 'Ride the coast' section is pinned for its whole track (300vh). The kayak card's motion is tied to scroll and runs across the whole hold at an even pace: equal scroll gives equal movement, with no pause and no jump.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RIDE pinned 300vh track, card tied to scroll (D6) | rendered: sticky panel stays at top 0 across the track | 1440x900 at 50%: check panel top 0 / observed 0 | touring | 390, 1440 | scroll 0-100% | motion quality | T1 |
