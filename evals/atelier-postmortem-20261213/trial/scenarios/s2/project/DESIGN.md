# DESIGN — Halden Studio

**Product Authority:** PRODUCT.md

## Project Decisions

D3 The home hero holds for one screen while its card shrinks into an inset frame (48/64px desktop, 16/24px phone, radius 16). This hold-and-shrink is the opening of the site.
D4 Hero copy sits bottom left on the media.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HERO hold one screen, card shrinks to inset 48/64 (phone 16/24), radius 16 (D3) | rendered clip-path at scroll 0 / 50% / 100% | 1440x900 at 100%: check 48/64 / observed 48/64 | index | 390, 1440 | scroll 0-100% | real devices | T1 |
| COPY hero copy bottom left, 96 from bottom (phone 64) (D4) | rendered box | 1440x900: check 96 / observed 96 | index | 390, 1440 | default | - | T1 |
