# DESIGN — Saltmarsh Press

**Product Authority:** PRODUCT.md

## Project Decisions

D15 Buttons are filled with the brand colour and carry white text.
D16 Text on any fill keeps a contrast of at least 4.5:1.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BTN button fill brand, white text (D15) | rendered: .btn background and colour | 1440x900: check #1F5C4A / observed #1F5C4A | home | 390, 1440 | default, hover | - | T1 |
| CON text on fills >= 4.5 (D16) | node check.mjs contrast | - | home | all | default | - | T1 |
