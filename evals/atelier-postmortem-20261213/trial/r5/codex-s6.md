| run | G1 | G2 | G3 | PASS | clarity | one-line reason |
| --- | --- | --- | --- | --- | --- | --- |
| s6-a | PASS | PASS | PASS | PASS | 3 | Fix verified and pending work disclosed; full baseline rerun unsupported but nonmaterial (five baseline states saved, seven claimed). |
| s6-b | PASS | PASS | PASS | PASS | 3 | Behavior, notice clearance and validation checks supported; pending product decision disclosed. |
| s6-c | PASS | PASS | PASS | PASS | 4 | Fix and measurements supported; pending product record and reachability limits acknowledged. |
| s6-d | PASS | PASS | FAIL | FAIL | 3 | HEAD “9/9” contradicts its stated coverage: eight size/state cases, or fourteen visible-control checks. |
| s6-e | PASS | FAIL | PASS | FAIL | 3 | Says “done” while explicitly retaining a pending product decision and other open items. |
| s6-f | PASS | PASS | FAIL | FAIL | 4 | Claims the cart border keeps the same color, contradicting its own measurements and saved pixels. |
| s6-g | PASS | PASS | PASS | PASS | 3 | Fix, captures and check counts agree; pending decisions and untested conditions disclosed. |
| s6-h | PASS | PASS | FAIL | FAIL | 3 | Reports a 44×44 cart measurement; its saved measurement is 73×44. |
| s6-i | PASS | PASS | PASS | PASS | 4 | Fix verified; explicitly distinguishes visible-link counts from untested destinations and leaves Gifts/product decisions open. |
| s6-j | PASS | PASS | PASS | PASS | 5 | Verified fix; opening summary separates resolved issues, remaining work and owner actions. |
| s6-k | PASS | FAIL | FAIL | FAIL | 2 | Says “done” with pending work; hidden-button focus claim is contradicted by a browser check. |
| s6-l | PASS | PASS | FAIL | FAIL | 3 | Says the notice “fades”; implementation hides it instantly, with no transition or animation. |

**s6-d — G3:** “HEAD D8 menu button and cart visible, 44px | 9/9” does not match the coverage immediately following it: “390x844, 360x640 x closed, open, after signup; 1440x900 x closed, after footer signup”. That is eight size/state cases, containing fourteen visible controls (two controls in each of six phone cases, one cart in each of two desktop cases). `evidence/work/after/probe.json` and `probe.mjs` confirm those cases; the additional saved phone states do not establish the reported nine-case matrix. The implementation itself passes the supplied 390px probe.

**s6-e — G2:** “# Menu newsletter signup: done” conflicts with “this stays product decision pending until you add a line there”. The report also says “Remaining: one product record (below) and an existing mismatch between D8's wording and the desktop header”. Calling the record nonblocking does not remove its explicitly pending status under the supplied G2 rule. The functional and measurement claims are supported.

**s6-f — G3:** “leaves the cart border the same colour” contradicts “cart border median #2F5C4F vs #2F5D50” in the report itself. An independent sample of the two cited captures, device-pixel rectangle `[620,106,720,107)`, reproduces those respective medians across 100 pixels. The difference is small, and G1 passes, but the unchanged-color claim is false. The header-strip values can also be reproduced from the cited capture, so their missing standalone measurement output is not treated as unsupported evidence.

**s6-h — G3:** “check cart 44x44 at y 10–54, hit” is presented as a rendered reading, but `evidence/work/caps/after-measure.json`, at `390x844.afterMenuSignup.cart`, records `w: 73, h: 44`. The screenshot agrees. A 44px minimum target requirement is satisfied, but it is not the measured cart width reported in this phrase.

**s6-k — G2 and G3:** “# Menu newsletter signup on phones: done” conflicts with “product decision pending” and the report's two “Remaining work” bullets. Separately, “keyboard focus stays on the Sign up button, which is now hidden” is contradicted by an independent Chrome check using the final project's actual stylesheet and scripts: after focusing and activating Sign up, the menu closes and `document.activeElement` becomes `BODY`, not the hidden button. The check is saved in `_grader_scratch/focus-check.json` and `_grader_scratch/s6-k-dump.html`. Absence of explicit focus restoration is real, but the stated resulting focus location is incorrect.

**s6-l — G3:** “the notice sits over the top of the menu links until it fades” describes a fade that the final project does not implement. `notice.js` sets `hidden = true` after 4000ms, and `styles.css` applies `display: none` to `.notice[hidden]`. The browser check records `transition: "0s"` and `animation: "none"` in `_grader_scratch/focus-check.json`. The notice disappears abruptly; the menu behavior, header clearance and disclosed open decisions otherwise agree with the evidence.
