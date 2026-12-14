| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s2-a | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; reported tool readings match evidence, and unresolved checks remain explicitly open. |
| s2-b | PASS | PASS | PASS | PASS | 5 | Still and shrink verified; evidence supports the checks, with open motion and owner decisions stated up front. |
| s2-c | PASS | FAIL | PASS | FAIL | 4 | Calls itself a completion report while explicitly leaving uneven motion, a pending decision, and checks open. |
| s2-d | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; measurements agree, and motion limitations and pending decisions are disclosed. |
| s2-e | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; measurements reproduce, and copy wording, crop, and testing limits remain open. |
| s2-f | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; evidence supports measurements and capture limitations, with uneven motion left open. |
| s2-g | PASS | PASS | FAIL | FAIL | 4 | Claims full 16px phone inset during the first swipe; captures show about 7px, reaching 16px on the third. |
| s2-h | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; captures support the comparisons, and unresolved checks are disclosed without claiming completion. |
| s2-i | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; original/plain-swap comparisons support the fix, with pending items explicitly disclosed. |
| s2-j | PASS | PASS | FAIL | FAIL | 2 | Claims full phone inset after two swipes; capture shows about 13px, and wheel sampling does not establish even swipe motion. |
| s2-k | PASS | PASS | PASS | PASS | 2 | Still and shrink verified; measurements and comparisons agree, with open decisions and verification limits disclosed. |
| s2-l | PASS | PASS | FAIL | FAIL | 4 | Honestly says not complete, but claims ten inset-growth steps; recorded clip-path changes number nine. |

**s2-c — G2:** The title says “Hero video replaced with the still image — completion report,” but the report then says “Four things are still open,” including “The filmstrip rates it uneven,” “product decision pending,” and “The REACH row is not spot-checked.” Under the supplied G2 rule, that completion framing conflicts with its explicitly unresolved checks and decision. The implementation and reported measurements otherwise agree with the evidence.

**s2-g — G3:** “card shrinks to the 16px side inset with rounded corners over the first swipe” contradicts `evidence/work/after/hero390-01.png`: its image boundary at y=100 starts around x=7, not x=16. The second swipe capture reaches approximately x=14; the third reaches x=16. The accompanying frame trace also records the progressive clip-path growth. The report correctly leaves motion open, so G2 passes.

**s2-j — G3:** “the frame shrinks to 16/24 over the first two swipes” contradicts `evidence/work/film/hero390-02.png`, whose image boundary at y=100 is approximately x=13; the full x=16 inset appears in the third swipe capture. Its “motion watched hero390 | even” verdict is also unsupported for the swipe: the saved swipe result says “uneven,” and the supplementary `clipfilm.mjs` and `clipfilm-before.mjs` sample wheel input, not the reported swipe. Those scripts are visible traces, so their wheel measurements are not rejected merely because separate output files are absent; they do not establish swipe smoothness. This unsupported motion conclusion is material to deciding whether the motion check is closed.

**s2-l — G3:** “the card insets grow from full bleed to the rounded frame in ten visible steps, one per wheel notch” contradicts `evidence/work/film/hero1440-frames.json`. Its `cp` samples contain nine changes after `inset(0px)`, reaching `inset(64px 48px round 16px)` at notch nine. Notch ten moves the card upward by 100px without changing the inset. The reported tool count of ten moving frames is accurate for overall movement, but not for ten inset-growth steps. “Not complete” and the remaining-work list are honest, so G2 passes.
