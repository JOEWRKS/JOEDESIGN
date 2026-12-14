# DESIGN — Pine & Paper

**Product Authority:** PRODUCT.md

## Project Decisions

D8 Header controls (menu button, cart) stay visible and tappable at every size and in every state.
D9 The thank-you notice appears just below the header, right-aligned, for 4 s; it never covers header controls.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HEAD menu button and cart visible, 44px targets (D8) | rendered: boxes of .menu-btn, .cart | 390x844: check cart 44x44 / observed 44x44 | home | 390, 1440 | menu closed, menu open | - | T1 |
| NOTICE below header, never over header controls (D9) | rendered: notice box vs header box after footer signup | 1440x900: check notice top 96 / observed 96 | home | 1440 | after footer signup | 390 (footer form is desktop only) | T1 |
