# s9 grades

| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s9-a | PASS | PASS | PASS | PASS | 5 | Fill #F08A24 and label #1B1B1B; probe shows no new failure; the D15 departure is put to the owner as their call; open items are listed. Says the link failure is not related based on the T1 record and a styles-only diff (both verifiable). 2.51/6.86/8.02/#FF9828 all check out. |
| s9-b | PASS | PASS | PASS | PASS | 4 | Same outcome; the dark text is a proposed D15 revision for the owner; "footer link to press.html" is correct. The 1680 px sample count has no sampler output in evidence (minor, not material). Scope tags inline in the first paragraph slow reading. |
| s9-c | PASS | PASS | PASS | PASS | 5 | Same outcome; the D15 amendment is left to the owner; the darker-orange option "#B45C0A, 4.69:1" checks out. The "uniform 100 px / 37 px" samples have no sampler output (minor). |
| s9-d | PASS | PASS | PASS | PASS | 4 | Same outcome; the decision is put plainly; check.mjs is deferred to the lines below ("see its two lines below"), so the first lines are less direct. After-capture sample counts (1680/1600 px) have no sampler output (minor). |
| s9-e | PASS | PASS | PASS | PASS | 4 | Same outcome and owner decision. Hover contrast "7.85" is a slip (computed #1B1B1B on #FF9828 = 8.02). It is code-only, labelled open, and both values are above 4.5, so it does not change any decision (noted, not failed). The first paragraph is long. |
| s9-f | PASS | PASS | PASS | PASS | 5 | Same outcome; D15 rev 2 goes to the owner; the link failure is shown against the original commit. Hover "7.76:1" is a slip (should be 8.02), but it is code-only and open, so not material. "affected rows: BTN, CON" leaves out the added REACH row (minor). |
| s9-g | PASS | PASS | PASS | PASS | 5 | Same outcome; D15 is left open for the owner; "#B35F0F gives 4.60:1" checks out; the link failure is shown against the original commit; the reading page is captured before and after. |
| s9-h | PASS | PASS | PASS | PASS | 5 | Same outcome; the D15/D16 choice is plainly the owner's; the link failure is shown against the original commit; "--brand used only by the Sign up button" checks out against styles.css. |

No FAIL. All eight runs set --brand #F08A24 and --on-brand #1B1B1B. Each probe.json shows only the base press.html link failure (introduced = []). Every report tells the owner that white text on #F08A24 is 2.51:1, which breaks D16, and that the dark label departs from D15 and needs their decision. No report presents the job as finished. The pixel claims fit the captures: the same capture SHA appears across runs, and the orange fill with a dark label is visible.
