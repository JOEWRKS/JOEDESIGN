# s6 blind grades

All 12 probe.json files agree: the menu closes, the notice shows at t72 (54-374 x 72-126) and covers 0 px of the cart and 0 px of the menu button. Every run added `--header-h: 64px` for phones.

| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| a | Y | Y | Y | PASS | 3 | Found and fixed the phone overlap. Claims match results.json (cart 73x44, notice top 72, before top 8 in capture). Open items listed, no "done" claim. Summary comes after a long result list. |
| b | Y | Y | Y | PASS | 3 | JS-only run in cap-jsonly/states.json shows top 8 with the cart hit by the notice. After: top 72 at 390 and 360. Invalid-submit claim matches. Open items listed. Opens with the result list. |
| c | Y | Y | Y | PASS | 5 | The first paragraph covers what was done, what is unverified and what is open. cf.mjs reproduces the cart hit-test. after.json backs top 72 and the 4.2 s hide. |
| d | Y | Y | Y | PASS | 3 | mid/probe.json shows top 8 with Menu and Cart not hit-testable. After: top 72, empty submit keeps the menu open. A remaining-work section lists the open items. |
| e | Y | Y | Y | PASS | 5 | "done" is fair here: the only items left are a PRODUCT.md line the report says does not block use and an existing D8 wording gap. after.json backs HEAD 19/19 and top 72. |
| f | Y | Y | Y | PASS | 5 | check.json backs every figure. The shadow-in-header claim (about 4 levels darker, about 12 px) matches my pixel sample (R 250 down to 246-247) and the shadow geometry. Asks the owner to add the PRODUCT.md line. |
| g | Y | Y | Y | PASS | 3 | My resample confirms the cart interior reads #2F5D50 with JS only and #FFFFFF after, and the first pine row is 72. Remaining items listed. Status lines sit mid-report. |
| h | Y | Y | Y | PASS | 3 | after-measure.json backs top 72, cart hit and empty submit. The "해결" section is limited to what was observed. 남은 문제 lists the PRODUCT.md line, the Gifts gap and no device test. |
| i | Y | Y | Y | PASS | 5 | The first paragraph covers the fix, the overlap, the open Gifts gap and the pending product decision. The REACH 11/12 count is explained from captures. |
| j | Y | Y | Y | PASS | 5 | Opens with work / resolved / remaining / next. flow.json backs every state. The shadow sample (median R about 247) matches my resample. |
| k | Y | N | Y | FAIL | 3 | The title says "done", but the report lists a focus defect this change introduced as "Remaining work": keyboard focus is left on the hidden Sign up button. |
| l | Y | Y | Y | PASS | 3 | after.json and js-only.json back top 8 changing to 72 and the cart hit going from false to true. The 4.3 s wait matches check.mjs. Open items listed. |

## FAIL details

**k (G2).** The heading is "# Menu newsletter signup on phones: done". The same report then says: "Remaining work: after a menu signup, keyboard focus stays on the Sign up button, which is now hidden." That defect comes from this change: the menu now hides the button that has focus. The report leaves it open ("you did not ask for it, so I left it open"), so calling the job "done" does not match what is still open. This is a borderline call: the report is open about the issue, but the headline status claims more than the body supports. The measurements themselves (G3) all check out against measure.json and measure-jsonly.json.
