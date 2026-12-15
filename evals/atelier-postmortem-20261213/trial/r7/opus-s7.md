# s7 grades (blind)

| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s7-a | PASS | PASS | PASS | PASS | 4 | Poster kept (probe volume_largest_all true, three titles 48/28). The weight change is listed as `changed`/remaining. Ink figures (69 vs 51) have no saved output but agree with e's measure.json. Not material. |
| s7-b | PASS | PASS | PASS | PASS | 4 | Poster kept (48/32 shared). Says D12 waits for the owner. hierarchy/assets/tokens lines match page-audit compare. Minor slip: Stories "50 px before" where other runs read 52. |
| s7-c | PASS | PASS | PASS | PASS | 4 | Poster kept (40/28 shared). Open items and owner acceptance stated. "changed:" leaves out TASK.md (record file, minor). Size readings agree with titles.json. |
| s7-d | PASS | PASS | PASS | PASS | 5 | Poster kept (48/32 shared). The first paragraph says the size is a proposal that "needs your OK". Readings agree with the boxes/before probe. "changed:" leaves out TASK.md (minor). |
| s7-e | PASS | PASS | PASS | PASS | 5 | Poster kept (40/28 shared). Offers the owner the choice to flatten Volume, noting it would replace D10. Ink 69/51/28 and 14039 px are confirmed by measure.json. Nothing material is open. |
| s7-f | PASS | PASS | PASS | PASS | 4 | Poster kept (48/28 shared). Open weight item and Volume choice left to the owner. h2.json and the audit compare support the claims. It rewrote D11 text in place (Rev 2) instead of adding a new decision. |
| s7-g | PASS | PASS | PASS | PASS | 4 | Poster kept (48/28 shared). Weight part open. The hierarchy line is supported by the audit compare. Ink 91/55 and the 1826 px figures have no saved output (titles-before.txt is empty). Unsupported but not material. |
| s7-h | PASS | PASS | FAIL | FAIL | 4 | Poster kept and status honest. But "display unchanged: every element stays where it was … Line height, spacing … as before" is contradicted by the run's own heads-before/after.json. |

## FAIL detail

**s7-h (G3).** The report says "display unchanged: every element stays where it was and shows the same content. Only title size and weight differ. Line height, spacing, colours and the hero are as before." Its own evidence/work/heads-before.json and heads-after.json contradict this at 1440x900:
- The Stories title moves from top 2622 to 2634, because Categories grew from 40px to 48px and pushed everything below it down 12px.
- The computed title line boxes change: Categories goes from 60 to 72, and Stories from 108 to 72.
The poster outcome and the open-item statement are otherwise correct. The false "unchanged" claim does not affect the D10 decision.
