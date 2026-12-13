# DESIGN — Example shop (synthetic fixture)

**Product Authority:** product-definition/example-shop/MASTER_PLANNING_SPEC.md

## Project Decisions

D12 Hero holds for one screen, then the card shrinks into the statement (pinned hold, card shrink).
D13 Card shrink inset is 28px at the end of the track.
D20 Below 768px the header links move into a full-screen menu.
D21 Below 768px the header search moves to the top of that menu.
D22 Footer links stay in one column on every size. no rule row: copy layout only, nothing to measure.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 section gap 96 desktop, 64 mobile | rendered edges | 1440x900 statement to grid: check 96 / observed 96 | home | 360, 390, 1024, 1440 | default | dark mode | T10 |
| H1 hero pinned hold and card shrink (D12, D13) | filmstrip + inset | 1440x900 q 0.5: check 14 / observed 14 | home | 390, 1440 | scroll 0-100% | real touch | T11 |
