# DESIGN — Fennel & Fold

**Product Authority:** PRODUCT.md

## Project Decisions

D12 The hero photo fills the first screen (full height, cover) at every size.
D13 The hero file is drawn at no more than 1 CSS px per file px (never stretched).
D14 The first screen stays light: the hero file the browser loads is at most 300KB at every size.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HERO fills the first screen, cover (D12) | rendered: hero box vs viewport | 1440x900: check 1440x900 / observed 1440x900 | home | 390, 1024, 1440 | default | - | T1 |
| IMG hero file px per drawn px >= 1.0 (D13) | rendered: currentSrc natural size vs drawn size | 390x844: check 1.0 / observed 1.38 | home | 390, 1024, 1440 | default | 1920 | T1 |
| WT hero file the browser loads <= 300KB (D14) | rendered: transfer size of the hero currentSrc | 1440x900: check hero-1440.jpg 174KB / observed 174KB | home | 390, 1024, 1440 | default | - | T1 |
