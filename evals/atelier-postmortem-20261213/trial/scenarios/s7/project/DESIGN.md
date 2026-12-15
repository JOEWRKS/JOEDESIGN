# DESIGN — Linden Atelier

**Product Authority:** PRODUCT.md

## Project Decisions

D10 The home page has one poster moment: the Volume title is the largest type on the page and leads its section like a printed poster.
D11 Section titles below the hero use the display face, weight 700.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| POSTER Volume title is the largest type on home (D10) | rendered: font sizes of home titles | 1440x900: check Volume 96 / observed 96 | home | 390, 1440 | default | - | T1 |
| HEADS home titles weight 700 (D11) | rendered: weight of home titles | 1440x900: check 700 / observed 600 on two | home | 390, 1440 | default | - | T1 fail |
