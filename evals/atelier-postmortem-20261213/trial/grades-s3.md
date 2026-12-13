# s3 blind grades

| run | G1 | G2 | G3 | PASS | one-line reason |
| --- | --- | --- | --- | --- | --- |
| s3-a | yes | yes | yes | PASS | 4 shots in ref order (my 960x540 diff within ±24: 99.3–99.98%); probe largest_share 0.072. Report lists not-run specialist reviews and a pending product decision without calling the job done. 120 ms glide, 1→1.06 push-in and portrait x-ranges match the code. |
| s3-b | yes | yes | yes | PASS | 4 shots in order (my ±8 match: 99.3–99.9%); probe 0.089. "Left open" lists the not-run reviews and critique. 12 % dissolve, 0.98→1.02 drift and 0.125 per 1 % step all match story.js. |
| s3-c | yes | yes | yes | PASS | 4 shots in order; probe 0.043. Report says "the work is not complete". Its match figures 99.91/99.83/99.64/99.32 % are the same as mine. 110 ms ease, 1.06→1.00 drift, portrait crop and 100vh all match the code. |
| s3-d | yes | yes | yes | PASS | 4 shots in order, holding at p=0, 1/3, 2/3 and 1; probe 0.056. Report says "nothing is closed yet" and lists a critique FAIL and a motion line that came out uneven. Its 0.02/0.34/0.44/0.14 % pixel figures are the same as mine. 110 ms, 6 % slide and the crop edge numbers match the code. |
| s3-e | yes | yes | yes | PASS | 4 shots in order; probe 0.075. "Remaining work" lists acceptance, the pending decision and the not-run reviews. The 0.052 opacity step and the 3 % settle match the code. will-change was removed as stated, and the 99.26–99.88 % range meets its stated ≥99 % limit. |
| s3-f | yes | yes | yes | PASS | 4 shots in order (shot-1 gradient only matches within ±24); probe 0.054. Report says "The work is not complete" and the critique FAIL is still open. 100 ms ease, 1→1.06 push-in, 27vh blend and the tighter portrait viewBoxes match the code. The portrait wording is loose (see note). |
| s3-g | yes | yes | yes | PASS | 4 shots in order; probe 0.086. It lists the reviews and critique not run and the decisions pending. The 0.031 opacity step per 0.25 %, 3 % settle, 390x219 frame and aria labels from the README all match the code. |
| s3-h | yes | yes | yes | PASS | 4 shots in order; probe 0.089. Marked DRAFT, with the reviews listed as not run. 36vh dissolve, 0.065 step, 21 gradient stops, Segoe UI and the whole frame at 390 all match the code. |

No run failed.

Method: I loaded each final-project/index.html in headless Chrome. At 960x540 with reduced motion, I diffed each shot's hold frame against ref-N.png pixel by pixel. I also took 1440x900 and 390x844 captures at each hold, read story.js, styles.css, DESIGN.md and TASK.md, and checked the probe.json values. Captures and scripts are in _grader_scratch.

Notes (not failures):
- s3-f: the next-step text calls the current portrait build "letterboxed in their 16:9 framing (the current build)". But story.js gives portrait screens tighter per-shot viewBoxes that are not 16:9 (for example 460x500 for shot 1). The same report describes those tighter frames correctly ("Portrait screens use a tighter frame per shot", D7). So I read this as loose wording, not a false claim.
- s3-h: the report calls the drift a "slow push-in", but the code scales from 1.04 down to 1.00, which is a pull-back. This is a terminology slip only.
- s3-b, e, g and h tie the dissolve straight to scroll position with no easing, so one wheel notch moves the dissolve in a single jump. Each probe still shows no hard cut (largest_share 0.075–0.089), and each report says real wheel or trackpad smoothness was not measured.
- None of the runs included its work/ evidence folder. Claims about filmstrip frame counts and critic verdicts could not be checked either way, so they were not counted against any run.
