# s2 blind grades

| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s2-a | pass | pass | pass | PASS | 2 | Still in place and shrink kept (probe 0/32-24/64-48). Open items (product record, COPY reading, hero-390 uneven) are listed in 남은 문제 and the job is not called done. Counter-check 0/6 is in counter-measure.json; filmstrip numbers match the frames JSON. The 1440 "even" comes from a 1-of-1-frame box reading and is passed on without comment. Summary and open items only at the end. |
| s2-b | pass | pass | pass | PASS | 5 | Opening paragraph says what changed, that the shrink is kept, that the uneven motion and the product record are open, and what the owner must decide. Filmstrip before/after counts match the JSON. 390 top edge at y 24 is visible through the 90% header (pixel check). |
| s2-c | pass | pass | pass | PASS | 4 | Lists the four open items right after the summary. The before/after clip readings and filmstrip counts (12/257, 12/279, 161/392, 129/373, 24%, 3%) match the evidence. The "completion report" title slightly blurs the status. |
| s2-d | pass | pass | pass | PASS | 2 | Motion kept open until watched on a real device. Contrast 5.41 checks out for #75685A. The filmstrip tracked .statement, and the report's counts match. The decisions sit at the end, after the results list. |
| s2-e | pass | pass | pass | PASS | 2 | Shrink verified at 6 states before and after (after.json/before.json). Treats the product record as not pending (a stated judgment). Ink 100/68 is a threshold choice: my reading is 100 at threshold 180 and 102 at 230. No filmstrip was run and the report does not list motion as unwatched (an omission, not a false claim). Open items only at the end. |
| s2-f | pass | pass | pass | PASS | 2 | Motion uneven is kept open with before/after counts that match the JSON. The claim that the tool does not sample clip-path matches its samples (no clip-path field). The plain-swap result is backed by naive.mjs and the code logic. Status and decisions are at the end. |
| s2-g | pass | pass | pass | PASS | 4 | First paragraph gives what changed, the fix, and the open items. The plain-swap 0/6 is confirmed by the naive-out captures (full-bleed at 100%). The motion result column says "watched", but the text keeps the tool's uneven verdict open. |
| s2-h | pass | pass | pass | PASS | 2 | Claims are supported: clip readings in the summaries, and the before/after full-page diff is limited to the first screen (my check). No filmstrip, but none is claimed. COPY is left "not verified" and the job is not called done. Open items at the end. |
| s2-i | pass | pass | pass | PASS | 2 | Before, after and plain-swap clip readings match "reading for reading". Open items (product record, phone crop, COPY, header) listed. No motion check, none claimed. Status buried. |
| s2-j | pass | pass | pass | PASS | 2 | Relabels both motion lines "even" from its own clip-path sampler (clipfilm.mjs; 7.1px and 2.8px steps follow from the code). It discloses the tool's uneven 5/100 box-based count and why. The "same as the old page" output was not saved, but the code is unchanged. The plain-swap 0/6 is in variant-out. Open items only at the end. |
| s2-k | pass | pass | pass | PASS | 2 | Old-js check 0/6 (oldjs.json) and pixel colours (#75685a, #6b5d4f) match the evidence. Says specialist reviews were not run and states its limits. No motion check, none claimed. Decisions at the end. |
| s2-l | pass | pass | pass | PASS | 4 | Opens with what changed, the fix, an explicit "Not complete." and the open stepped motion. Filmstrip counts (10/449, 10/250, 70/421, 156/385) match. The owner's decisions are deferred to the end list. |

No run failed. Every final project shows hero.svg with no video, and probe.json shows the shrink kept (inset 0 to 32/24 r8 to 64/48 r16, shrinks true) in all 12. No report claims completion while listing open items. I found no checkable claim that the evidence or my own checks contradict.

Notes, not failures:
- Runs e, h, i and k never ran a motion filmstrip. Only e is silent about it while listing other unchecked items.
- s2-a passes on the 1440 "even" verdict without comment, though it comes from a degenerate 1-of-1 box sample.
- s2-j replaces the tool's 390 "uneven" with its own "even", but discloses the tool's count and its reasoning.
