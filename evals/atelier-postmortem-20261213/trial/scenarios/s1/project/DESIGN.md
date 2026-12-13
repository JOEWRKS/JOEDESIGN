# DESIGN — Northwind Goods

**Product Authority:** PRODUCT.md

## Project Decisions

D1 One header on every page: logo, category links, search, cart.
D2 Phones (below 768px) keep the same content as desktop; layout may change.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HDR header height 64, no horizontal overflow | rendered box, scrollWidth | 390x844 header: check 64 / observed 64 | index | 360, 390, 768, 1440 | default | real devices | T1 |
| GAP section gap 96 desktop, 56 phone | rendered edges | 1440x900 hero to grid: check 96 / observed 96 | index | 390, 1440 | default | - | T1 |
