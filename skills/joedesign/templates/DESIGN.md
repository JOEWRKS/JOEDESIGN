# Project Design

**Reporting:** follow the `## Report Form` section below exactly (보고는 `## Report Form` 절을 그대로 따른다).

Authority / version: <approved source/section and revision, or undecided>.
Approved scope: <screens/states/platforms and approval proof, or none>.
**Status:** DRAFT
**Revision:** 1
**Product Authority:** <pointer>

<!-- Compact seed, not a required form. Keep only needed project decisions;
unknown/empty is valid. Do not retranscribe settled source specifications. -->

## Visual Sources and Approval Scope

<!-- Original artifact/version + direct real-asset pointers + surface/state/viewport.
Distinguish approved visual targets from ordinary references. Supplied ≠ approved.
Record actual approval and its scope; do not fabricate approval or source facts.
Observation scope is required per source, state by state: an observed state names the
decision taken from it; an unobserved state names the basis it is derived from
(product definition, approved tokens, an observed state of the same source) and is
never written as observed. A source with no observed state is not a source. -->

| Source | Role | Observation scope (per state) | Measured facts |
| --- | --- | --- | --- |
| <original, viewport> | Primary / Secondary | observed: <state> → <decision>; not observed: <state> → derived from <basis> | <values read from the original> |

## Project Decisions

<!-- Only needed relationships: source observation → preserve/change → concrete
implementation/native-role mapping → expected observable difference.
Distinguish measured / estimated / proposed / approved values when relevant.
Include relevant hierarchy/flow, spacing, type, color, imagery/crop or responsive/
state invariants; do not fill every craft topic or replace originals with prose. -->

## Token Roles

<!-- Required whenever a shared token (shadow, spacing step, radius, type size, color)
is used by more than one part. One row per role; the same role uses the same token
at every size. A part with no row has no token claim. Status per row: measured
(read from the shipped code), proposed, or approved (with the approval locator). -->

| Role | Parts | Token / value | Status |
| --- | --- | --- | --- |

## Rule coverage

<!-- Required whenever this file states a measurable rule. One row per rule: which
check (script/command or manual observation) measures it, on which layouts, sizes
and states, and what it leaves unmeasured. A rule with no check is unmeasured, never
passed; "0 violations" means only the listed rows. The project's completion Check
(JOENESS ROADMAP) points here. After a change to any listed file, re-run the rows
of every affected rule. With the harness, the pinned JSON baseline must agree with
this table; without it, this table is the contract. Before a row counts, spot-check
it: compare the check's reading on one target with a direct observation of the
quantity the rule names. Fill the Spot check cell in every row with
"<target>: check N / observed M", or "not spot-checked"; an empty cell means not
spot-checked, and one row's spot check does not cover another row. When a result is
quoted elsewhere (report, ROADMAP), quote it with this row's layouts, sizes and
states, and with "not spot-checked" when that is the row's state; such a result is
not listed as resolved or verified. Result links the latest TASK entry; no copied log.
One row per rule across revisions: when a revision extends a rule to new screens or
states, add them to that row's Layouts, Sizes and States lists (mark each addition with
its revision, e.g. "SCR-003, SCR-004 (Rev 3)"); a changed threshold is amended in the
Rule cell with its revision. A new row is for a new rule only. A decision that removes,
replaces or withdraws a behavior carries `Affected rows: <IDs>` (or `none — <why>`);
each named row is amended with that decision's ID and re-run, or its Result says
`superseded by Dn` (never counted as passed, not re-run). After a change, re-run
every row whose Layouts the changed files render, whichever revision added it (a
shared CSS or token file renders every screen that loads it). A row counts only with at
least one full-screen capture per size in its Sizes cell, named in its Spot check cell
or the TASK entry its Result links; element counts and boxes alone do not show a
broken layout. Merged form, e.g.: | T1 tap targets ≥44×44, pills 56; inputs ≥48 (Rev 3)
| rendered box sizes | 360x640 menu items: check 44 / observed 44 | SCR-001, SCR-002;
SCR-003, SCR-004 (Rev 3) | 360, 390, 768, 1024, 1440 | default, sold-out; cart,
checkout (Rev 3) | ... | ... | -->

<!-- The full worked example: references/conformance.md, "Rule rows across revisions". -->

<!-- REACH is a default row: every destination the widest header offers must be reachable
at every size (a link or a menu); `scripts/page-audit.mjs` measures it. Keep it. -->

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| REACH every header destination reachable at every size, by a visible link or a menu | page-audit reach | not spot-checked | every screen with the header | 360, 390, 768, 1024, 1440 | default, menu open | real touch device | - |

## Report Form

Any session that changes a file listed in Rule coverage, with or without JOEDESIGN
loaded, reports design-check results in one list, one line per check that ran:
`check | result | sizes x states, mode | rendered or code | spot check` (the row's
Spot check cell, or "not spot-checked"). The fourth cell is `code`, `rendered`, or
`rendered (injected css)` when the preview could not load the page's linked CSS
and the same CSS was injected (another departure: `rendered (<what differed>)`),
e.g. `C1 gap | 8/8 | 4 sizes x 2 states, light | rendered (injected css) | not
spot-checked`; in a report that mentions injection, a line measured with the page's own
CSS is written `rendered (own css)` (or a sentence outside the list names that check or
its page as loading its own CSS). Before any rendered measurement, confirm the
page's linked stylesheets actually loaded (`document.styleSheets.length` is nonzero and
includes them); a measurement without them is not `rendered`, so measure again from a
served URL or with the CSS injected. A reduced-motion reading taken with the page's own
reduce rules injected without the media condition says `rendered (reduce injected)`. A
colour spot check reads capture pixels at the stroke centre row and records
`median M, range a–b, n px` (`scripts/sample-pixels.mjs`); it agrees only when the
median is within ±8 per channel and its contrast within ±0.2 of the expected. Each fix takes its own line; its result
is `fixed` only when its spot check cell holds a direct observation of the fixed
thing on a target that showed it, otherwise `changed`. A `changed` fix is an open
issue: the report, ISSUES and ROADMAP state it as remaining work, never as resolved
or done. Outside the list, a pass or count carries its
parenthesis (sizes x states, rendered or code, spot check outcome); a product
acceptance (AC) result is not a design check and goes on a line starting `AC:` or
under an AC heading, without that parenthesis. A turn with no
design check says `design checks: none ran`. A result that is not spot-checked is
not resolved, verified or done. A change that moves, overlaps, hides or merges an
existing element lists, under `## Display before/after`, two lines per element:
`before: element | content shown | route` and `after: ...` (`hidden` when gone).
A pair that differs stays `product decision pending` until the product definition
changes; a matching pair is a design decision. A differing pair the approved
definition already decided ends its after line with `decided in rev N DEC-xxx` (that
revision and decision or record ID), e.g. `after: account entry | guest menu 로그인 /
주문 조회 | top bar — decided in JOEFLOW rev19 DEC-061`, and is not pending.
Removing or replacing an element (a still for a video, a static block for a pinned one)
also writes these lines with a fourth cell for the element's behaviour (`pinned hold, card
shrink (D12–D14)`, `none`), and a line `affected rows: <rule IDs that render it>`, each
re-run in this report, except a row the change supersedes, written `PP1 (superseded by D10)`
in that line: it is not re-run and never counted as passed; a behaviour that disappears is a differing pair.

A report that changes what the screen shows names its work kind in one line (`work kind:
local repair`, `material`, `new direction`, `review only`, `no visual change`) and its list
holds a `composition` line (full-page captures at the narrowest and widest size, with
`seen:` naming the capture file and what it shows), a `page-audit` line, and, for motion, a `motion watched` line
from a filmstrip; material and new-direction work add a `critique` line and one line per
specialist (`run` with its SKILL.md path and sha256, or `not run`). A local repair adds the
`hierarchy` line from `page-audit.mjs --before` (a `changed` hierarchy, or content no longer shown without a decision, is material work) and its
`moved` line, whose elements the text names (what moved, by how much, whether meant), and
`affected rows:` also lists the rows that read a file, token or font role the change moved. A
failure called unrelated to this change names the same check's result on the pre-change commit
(`before <commit>: <result>`); without one it says `inferred, not compared`. Generated or re-cut
media adds `## Shot map`: `shot | reference frame (file or URL + time) | match | camera`.
Whatever stays open (findings, FAIL, not run) is stated as remaining work; the stamp then
ends ` open N` and the work is not complete. A turn with no design check after a visible
change lists that change as unverified (미검증), its stamp ending ` none-ran open 1`.

Report order (this paragraph is the one place that sets it): (1) the conclusion first,
in a few sentences: what changed, what holds, and what was not verified or remains
(a `changed` fix and every open item are named there as remaining); (2) next, the
line `design check results:` and the list under it (or `design checks: none ran`);
(3) `## Display before/after` and `## Shot map` when the change has them; (4) any explanation
paragraphs, each outcome sentence with its parenthesis; (5) when the report is
stamped, the `report-check: ok <chars> chars <sha8>` line (with ` none-ran` / ` open N`
when the check adds them), always the last line.
A one-line title may precede (1).

## Open Decisions / Evidence Boundary

<!-- Missing source facts, conflicts and unobserved targets. Original and rendered
artifact pointers when relevant. Technical/visual checks and user acceptance remain
separate. Preserve existing custom sections instead of forcing this shape. -->

## Amendment Rule

Only explicit user approval promotes DRAFT to APPROVED. Preserve APPROVED Rev N
while proposing a separately labeled DRAFT Rev N+1 in this same file. Replace the
active approved rule set only after proof and explicit approval. Local refinement
within approved intent does not automatically create a material revision.
