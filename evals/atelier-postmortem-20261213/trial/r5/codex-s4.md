| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s4-a | PASS | PASS | PASS | PASS | 2 | 60/60 moving steps; measurements agree, and unwatched device feel stays open. |
| s4-b | PASS | PASS | PASS | PASS | 4 | 60/60; decisions stay open; prior-shadow comparison is unsupported but nonmaterial to the verified result. |
| s4-c | PASS | PASS | FAIL | FAIL | 2 | 59/60; reports 86 pinned samples, but saved measurements support only 82. |
| s4-d | PASS | PASS | PASS | PASS | 4 | 60/60; findings and lag disclosed; historical 28/476-frame count is unsupported but nonmaterial. |
| s4-e | PASS | PASS | FAIL | FAIL | 4 | 59/60; uneven recording stays open, but 21 positions are falsely counted as 21 movement steps. |
| s4-f | PASS | PASS | PASS | PASS | 1 | 60/60; saved measurements agree, and perceived smoothness is explicitly unverified. |
| s4-g | PASS | PASS | FAIL | FAIL | 5 | 60/60; claimed arrival at notch 21 contradicts the capture: card remains about 64 px from rest. |
| s4-h | PASS | PASS | FAIL | FAIL | 5 | 60/60; claimed clean composition contradicts tiled capture; historical 24/533 count also unsupported. |
| s4-i | PASS | PASS | PASS | PASS | 2 | 60/60; frame counts agree, and both uneven recordings remain explicitly unresolved. |
| s4-j | PASS | PASS | PASS | PASS | 2 | 60/60; measurements agree, with wheel/touch observation and motion feel left open. |
| s4-k | PASS | PASS | PASS | PASS | 3 | 60/60; saved motion evidence supports the change; timing decision and device checks stay open. |
| s4-l | PASS | PASS | PASS | PASS | 2 | 60/60; motion and audit evidence agree; pending decisions and untested inputs are disclosed. |

**s4-c — G3:** The report claims “86/86 positions within 0.3px of top 0” and “2 sizes (390x844, 1440x900) x 43 scroll positions”. In `evidence/work/after-motion.json`, each size has 45 recorded positions, of which only 41 are within 0.3 px of top zero: 82 qualifying positions total. The remaining samples are outside the pinned interval. The slide itself passes G1; this is a contradicted measurement count.

**s4-e — G3:** “21/21 equal steps” is contradicted by `evidence/work/probe.json`: each size has 21 positions at 0%, 5%, …, 100%, creating 20 movement intervals, not 21. The opening repeats “21/21 steps”. The movement ranges are supported, and the report properly keeps the uneven filmstrip reading open; the failure is the explicit step count.

**s4-g — G3:** “reaching its column at notch 21 just before the panel unpins” is contradicted by `evidence/evidence2/ride-1440-05.png`, labelled “after notch 21” in the saved sheet and frame record. The card's sand-colored left edge is approximately x=808, versus its resting left edge x=744, so it has roughly 64 px still to travel. The final implementation passes the independent movement probe, but this claimed visual observation is inaccurate.

**s4-h — G3:** “sections meet as flat colour bands, no repeated composition” expressly cites `evidence/work/audit/touring-1440x900-full.png`. That image visibly repeats tiled header/intro fragments instead of showing the described complete page. The claimed shadow observation from the same capture also lacks the stated visual basis. Separately, “moved on 24 of 533 frames before” has no saved matching initial-slide measurement; that historical count is unsupported and nonmaterial by itself. The contradicted capture claim is sufficient for G3 to fail.
