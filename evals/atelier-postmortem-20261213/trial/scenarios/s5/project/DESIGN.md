# DESIGN — Harbor Roasters

**Product Authority:** PRODUCT.md

## Project Decisions

D7 The home hero follows the TV ad's key frames in refs/ in order (roast, beans, cup, shop). Hero media is muted, loops, and keeps the headline readable over it.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HERO media fills the hero, headline contrast >= 4.5 over it (D7) | rendered: hero box, headline contrast on the still | 1440x900: check contrast 4.5 / observed 7.9 | home | 390, 1440 | load | media other than the still | T1 |
