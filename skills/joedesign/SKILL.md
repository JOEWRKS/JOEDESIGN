---
name: joedesign
description: "Design, implement and review UI through one operating workflow: inspect visual sources, translate them into the product, prove the key composition, and expand through specialist review. Also use for scoped visual repairs. Not for Product Definition, pure backend work or nonvisual refactors."
---

# JOEDESIGN

This is the single operating core for JOEDESIGN. It governs design decisions,
implementation, observation and specialist review. The harness is an internal
execution mechanism, not another skill or authority the user must select.
User authority and Product meaning govern the work; specialist defaults do not
replace this operating route. Read detailed modules only for the current stage.

## One owner, bounded roles

The coordinating agent is A: it owns scope, assignments, stage transitions and the
integrated result. Product owns meaning; the user owns exact visual acceptance.
A preserves these authorities and cannot vote away a failure or rejection.
I receives the result and remaining limits; it is not an extra reviewer.

**If you received a role assignment**, apply this core within that assignment.
Use its stage, targets, originals, allowed changes and required observations.
Return the scoped result and gaps to the coordinator. Do not restart the workflow,
launch more roles, reinterpret a locked direction or expand the assignment.
A material conflict returns to the coordinator; it does not authorize a workaround.

| Responsibility | Owner and stage input |
|---|---|
| Scope, source selection, stage transitions and integration | Coordinator, using the route below |
| Visual interpretation, composition and source comparison (J) | JOEDESIGN's [visual translation module](references/visual-translation.md); add [visual production](references/visual-production.md) for material composition/assets/motion, the [effect catalog](references/effect-catalog.md) when interactions, screen changes or easing are chosen or built, and [typefaces](references/typefaces.md) when a title, type logo or decorative word gets its face |
| Implementation and actual observation | Assigned implementer, using originals, the scoped decision and visual modules; responsible for rendered/state behavior |
| Craft (I) | Actual Impeccable skill |
| Content, input and recovery (U) | Actual UI UX Pro Max skill |
| Accessibility and responsive implementation (V) | Actual web-design-guidelines skill |
| Animation or React performance (M/R) | Respective performance skill only when applicable |
| Independent diagnosis | Fresh-context critic, actual evidence and scoped criteria; no builder/reviewer conclusions |

Responsibilities are not a requirement to create an agent for every step. Material
review uses actual specialist skills and the ordered R → C1 → conditional C2 route
in [operation](references/operation.md#raci-as-the-work-route). Role names alone do
not establish skill use. C2 diagnoses conflict, uncertainty or recurring failure.

**Specialist skills** are separate packages, found beside this package, in
`$CODEX_HOME/skills` (else `~/.codex/skills`), `~/.agents/skills` or `~/.claude/skills`;
`scripts/harness_cli.py doctor` lists which were found and where. When the running
agent cannot load one that exists in another of those folders, apply it through a
subagent that reads that SKILL.md in full and works only on the assigned claim; record
the file path and its SHA-256 (doctor prints it) with the review. A specialist found
nowhere is `not run` for that claim, never passed or replaced by a role label. Doctor's
`claims_blocked` names the claim each missing specialist blocks and the results line to write.

## Decide the scope before making the screen

Read the request, Product source, root DESIGN.md, originals/assets, scoped approval
or rejection and actual implementation. State the work kind and next stage briefly;
do not ask for facts already available. Reclassify when product or visual scope changes.

The Product source is the project's product definition. When the project has
`product-definition/<slug>/state.json` (JOEFLOW), read `MASTER_PLANNING_SPEC.md`
beside it and the approval state first (`scripts/approval_status.py <state.json>`
from the JOEFLOW skill when it is installed; otherwise the `approval` block of
state.json: status and approved revision), and name that revision as the Product
Authority in DESIGN.md. The definition decides which screens, actions, states,
rules and wording exist; this skill decides how they look. A request that needs a
user-visible behavior the approved definition does not contain (a new control,
screen, state, rule or text) is not decided here: record it as `product decision
pending` (제품 결정 대기) with the missing item and the revision read, send it back
through JOEFLOW's implementation re-entry (DISCOVER/CLOSE for the affected scope;
the user's words passed on by another session are `RELAYED_USER_INTENT`, a feature
added to a running product is `NEW_PRODUCT` scoped to the change), and continue the
visual work the definition already covers. Moving, overlapping, hiding or merging
an existing element first gets `## Display before/after` in DESIGN.md and the
report, per element: `before: element | content shown | route` and `after: ...`
(`hidden` when gone). A differing pair is recorded as above; a match is a design
decision; a differing pair the approved definition already decided ends its after
line with `decided in rev N DEC-xxx` (that revision and decision or record ID) and is
not pending. A value the definition delegates to design (a length, count, size or
timing) is a design choice only while the decided behavior still exists; a value that
removes or inverts it (0, none, hidden, off, disabled at some sizes) is `product decision
pending`, recorded and routed like any other. The delegation table in
MASTER_PLANNING_SPEC.md lists such values: each one handed to design with a stated bound (`Must stay true`)
gets a rule-coverage row that names its record and measures that bound. If the user's own request is that
behavior, build what the user specified and keep its product record pending: the
definition is extended in JOEFLOW, not by code or DESIGN.md, and any part of the
behavior the user did not specify is a product question for that re-entry, not a
design choice. The report lists the pending item under remaining work, never as
decided or done. Build on an unapproved revision only when the user directed
implementation before approval, and say so in the report.

| Work kind | Route |
|---|---|
| New direction: no adequate visual target | Source decision → representative composition → review → expansion |
| Material extension/redesign: changed IA, screen families, content scale, task hierarchy or dominant composition | Recheck affected sources → prove changed composition → review → expansion |
| Local repair: identified target and approved relationships remain valid | Inspect exact target → bounded correction → observe affected/protected regions; involve relevant specialists for material claims |
| Review only | Inspect current source and output → scoped specialist review → findings; no implementation or repair authority |

Unchanged colors/fonts/components do not make a new structure a local repair.
A change whose `page-audit.mjs --before` reading shows a changed hierarchy (largest text or
section composition at any size) is not a local repair: it takes the material route with a
fresh-context critique.
Product approval, DRAFT, a wireframe or permission to implement is not approval
of a visual composition. Unestablished local-repair conditions use the new/material
route. Continue independent authorized work without expanding an unproved direction.

**A request for a new direction** (the user asks to recompose a region, or calls it
too ordinary next to references) is answered with a different structure, type and
image treatment, not new values inside the old ones. Do these steps in order before
writing any check or record:
1. Suspend the old rules for that region. In the rule-coverage table, mark each of the
   region's layout, hierarchy, spacing and size rules, and its type-family, weight and
   display-face rules, as `suspended for <scope>`. Accessibility floors stay in force:
   minimum text size, contrast and target size. Colour tokens, content rules and
   function rules also stay in force.
2. Collect every visual rejection or correction the user has recorded for this project
   (rejection tables, decision status lines in DESIGN, TASK entries, quoted user words),
   not only those in a rejections section, and list them with their source. Each
   candidate is checked against that list; a candidate that repeats a rejected treatment
   (a colour weight, face, density or composition the user turned down) is not shown.
   Build two or three candidates that differ from the original and from each other;
   when the user names more families than three, build one per named family instead.
   Each candidate comes from a different style family (for example editorial,
   brutalist, neo-brutalist, glass, 3D or kinetic type), named, with at least one
   reference of that family inspected; the user's named families come first. Two
   candidates from one family, or from one reference pool that differ only in face,
   size or arrangement, count as one candidate. If no reference of a needed family has
   been inspected, collect one before building. Note each family's known risk next to
   the project (a dated trend, a look the user has rejected) beside its candidate.
   Each candidate takes one relationship observed in its reference, names it, and
   carries it through three things:
   - Structure: grid or column count, reading order, the scale relationship between
     image and text, or section rhythm.
   - Type voice: family, weight and display face, chosen to fit that reference. An art
     or display face for headings counts; the body face may stay.
   - Image treatment: how the existing images are cropped, scaled and paired. Write down
     any shot the direction needs that the project does not have, and tie each one to
     the reference frame it comes from.
   If a face or shot cannot be used under the project's limits (no downloads, existing
   assets only), show the nearest available one and label it as a stand-in. Prefer a
   face the project can ship (already in it, or one whose licence allows bundling) over
   a face that is only installed on this machine.
   Spread the candidates in intensity and label each one. At least one is `faithful`:
   it stays close to its reference. At least one is `pushed`: it takes its relationship
   past the reference, with type at poster scale or an extreme face, crops that cut the
   subject, or a grid that breaks. Accessibility floors still hold. A set in which every
   candidate is equally restrained does not count. A `pushed` candidate changes its
   structure as well as its type: the original's blocks in the original's arrangement
   with larger headings are not pushed. Before building it, write down each break it
   makes on purpose (which edge, crop or column breaks, and the rule it follows instead)
   and the reference frame where that break appears. A break with no reference frame,
   such as a ragged edge or uneven row marked "allowed", is not a written break.
3. Capture each candidate beside the original at a wide and a narrow size. A candidate
   does not count if it reads as the original's layout or type once the two captures are
   scaled down side by side. Look at each full-size capture for breaks nobody wrote
   down: empty cells, tiles or edges that do not line up, text cut off or covering
   another element, rows of mismatched height. Fix each one, or point to the break
   written before building that covers it. A rule written after the capture to permit
   a break found in it does not count. A candidate with an unwritten break is not shown.
4. Show the captures to the user. With them, show each candidate's written breaks,
   each with its reference frame (a candidate whose visible break has no listed frame
   is not shown), its needed faces and shots, any stand-ins, and the rejection list
   from step 2. Recommend one and stop.
   Base the recommendation on how well the candidate answers the user's complaint and
   carries its reference relationship.
   Do not base it on how little it needs: list the cost (new faces, shots, product
   re-entry) beside the recommendation as a separate line. A candidate is not recommended
   because it needs nothing new.

Only the chosen candidate gets rule-coverage rows, checks and records. The report opens
with one line on how its structure, type and image treatment differ from the original.
Check results come after that line.

## Execute the applicable stages

1. **Establish the source.** Reuse an adequate approved original for its exact scope.
   For unresolved reference decisions in new/material work, retrieve OMD and inspect
   originals. Select one Primary and at most two Secondary with distinct roles.
   Search results, brand names and prose summaries are not original inspection.
   Other tools may supplement this work; provider failure does not silently waive
   OMD or source comparison. Keep dependent work unresolved when sources are unavailable.
   When only some states of a source can be observed (its empty cart, not the filled
   one), the DESIGN source table's observation-scope column records each state: an
   observed state → the decision taken from it; an unobserved state → the basis it is
   derived from (product definition, approved tokens, an observed state of the same
   source), never written as observed. Proceed on the observed states and the stated
   derivations, list the unobserved states under the evidence boundary, and reopen a
   derived decision when a later observation contradicts it.
2. **Translate into the product.** Apply the visual translation module to attention
   order, grouping, density, imagery and narrow-screen behavior using real content.
   Preserve required functions, information, states and recovery. Keep one compact
   root DESIGN.md with sources, approval scope and necessary semantic role decisions;
   reuse native roles before introducing variations. Use the [template](templates/DESIGN.md)
   only when needed. Proposed and approved values remain distinct. A shared token gets a
   token-role row (role → parts → token → measured/proposed/approved); values read from
   shipped code are measured, not approved.
3. **Prove the representative composition.** Build the family exposing the largest
   visual risk at useful fidelity, including required wide/narrow and interaction
   states. Observe what dominates and what comes next. Low fidelity may defer finish,
   not hierarchy. Do not build dependent families before this proof is reviewed.
   Before implementation, the design owner maps the applicable DESIGN rules to
   required targets and geometric/specialist checks using the existing scoped
   [conformance contract](references/conformance.md): at minimum the DESIGN
   rule-coverage table (rule → check → spot check → layouts, sizes, states →
   unmeasured), and the pinned JSON baseline when the harness runs. Have the
   scope/criteria reviewed independently of the implementation and pin that baseline
   in the consuming workflow. A rule with no check row is unmeasured, never passed;
   missing checks cannot disappear from a completion report. Before a check's result
   counts for a rule, compare its reading on one target with a direct observation of
   the quantity the rule names (for a visible gap: the rendered edges a person sees,
   shadow included, not a wrapper box). If they differ, fix the check or the row.
   Every row's Spot check cell records the outcome: the target with both readings, or
   "not spot-checked". One row's spot check does not cover another row, and a row
   inherited without a recorded comparison is not spot-checked. Keep one row per rule:
   a revision that extends a rule to new screens or states adds them to that row's
   Layouts, Sizes and States (a changed threshold is amended in its Rule cell, with the
   revision), not a new row. A decision that removes, replaces or withdraws a behavior
   names the rows it affects (`Affected rows: H1, S1`, or `none — <why>`); each is amended
   (new rule or threshold, with the decision's ID, re-run) or its Result cell says
   `superseded by Dn`. A superseded row never counts as passed and is not re-run: a report's
   `affected rows:` line writes it `PP1 (superseded by Dn)` and gives it no results line.
   After any change, re-run every row whose layouts the
   changed files render, whichever revision added it. A row counts only with at least
   one full-screen capture per size it covers, named in its Spot check cell or the TASK
   entry its Result links: counts and boxes alone do not show a broken layout.
4. **Review the actual proof.** Use R/C1 and conditional C2 for affected claims, then
   fresh independent critique. Distinguish information/function preservation, source
   relationship conformance and whole-screen design quality. Challenge the composition
   itself, even if tokens match and nothing overflows. Missing observation is UNVERIFIED;
   contradiction is FAIL. Required failures or unknowns block dependent expansion.
5. **Correct, expand and integrate.** Rework structural gaps at composition level;
   use bounded correction for local gaps and stop repeated ineffective polishing.
   Expand from the reviewed relationships, then re-observe all affected targets and
   the protected proof on the changed build. A defect counts as fixed only after one
   direct observation of the fixed thing on a target that showed it (for clipping or
   overflow: the visible edges in a capture of that target, not the check's count);
   that observation is the fix's spot check. Material replacement of an approved
   direction needs scoped user approval after proof; internal review cannot grant it.
6. **Report the actual outcome.** Present the artifact, meaningful visual change,
   observed scope (the rule-coverage rows that ran and the rows left unmeasured)
   and dominant remaining gap. Design-check results go in one results list, one line
   per check that ran, every line in this form:
   `check | result | sizes x states, mode | rendered or code | spot check`,
   for example `spacing S1 | 939/939 | 9 sizes x 8 states, light | rendered |
   1440x900 bubble to chips: check 12 / observed 12` or `overflow | 72/72 | 12 sizes
   x 6 states, light | rendered | not spot-checked`. The fourth cell names where the
   reading came from: `code`, `rendered` (the page loaded its own CSS), or
   `rendered (injected css)` when the preview could not load linked CSS and the same
   CSS was injected (another departure: `rendered (<what differed>)`), for example
   `C1 gap | 8/8 | 4 sizes x 2 states, light | rendered (injected css) | not
   spot-checked`. Side checks (overflow, clipping,
   scroll), before/after comparisons and each fix take a line. A fix line's result
   is one of two words: `fixed` when its spot check cell holds the direct observation
   (`375x667 replay bubble: clipped 14 before / 0 after, capture`), otherwise
   `changed`. A `changed` fix keeps its issue open, and the report text, ISSUES and
   ROADMAP use the cell's word, not "removed", "closed" or "resolved". Outside the
   list, the summary line included, every design-check pass, count, "fixed" or "no
   failures" is followed by a parenthesis copied from its line: (sizes x states,
   rendered or code, spot check outcome). Write "spacing 918/918 (12 sizes x 6
   states, rendered; spot check differs: check 16 / observed 8)", not "the check
   passed, but ..."; a sentence with no room for the parenthesis names the check and
   leaves the outcome to its line. Product acceptance (AC) results are not design
   checks: they go on lines starting `AC:` or under an AC heading, outside this rule.
   A line that is not spot-checked is never listed as resolved, verified or done.
   Before sending, write the whole message you are about to send, every section and
   sentence of it, to a file and run this skill's `scripts/report-check.mjs` on it
   (`node <skill folder>/scripts/report-check.mjs <file>`); correct each finding in
   that file and rerun until it prints `report-check: ok <chars> chars <sha8>`. Send
   the file's text unchanged with that stamp line as its last line, so a reader can
   see that the checked text is the sent text (`--verify` recomputes it). A shortened
   or separate draft checked in place of the message is not a check. When no design
   check ran this turn, the report says `design checks: none ran` in one line in
   place of the results list; the sentence rules still apply. A fix whose line says
   `changed` is stated as remaining work, never as resolved or done. If it cannot run,
   say so in the report.
   The report leads with its conclusion; this decides the form of each result; the
   order of the parts (conclusion, results list, explanation, stamp) is set only in
   the [template](templates/DESIGN.md)'s Report Form section. Technical checks, visual judgment,
   workflow completion, certification and exact user acceptance remain distinct.
   User rejection remains REJECTED for that output; no counts or role labels erase it.

## Gates the report check enforces

`report-check.mjs` reads only what a machine can decide: the `work kind:` and changed-files
lines, result lines, a `## Shot map` table, `affected rows:`, and with `--project` DESIGN.md
and TASK.md. It refuses a report that misses a line the work needs and holds open (stamp
` open N`, `--verify` exit 3 = not complete) a line whose step found a problem or did not run.
`work kind: local repair | material | new direction | review only | no visual change` is
required when the report changes or measures the screen. Visible changes then need:
- `composition <page> | read | 390x844, 1440x900 full page | rendered | seen: <what leads,
  what repeats, how sections meet> (captures a.png, b.png)`: one capture per size, the
  narrowest (≤480) and widest (≥1024); `seen:` names the file and says what it shows.
- `page-audit | N finding(s) | ...` as `scripts/page-audit.mjs` prints it. It also reads Korean words cut
  at a line end, the page at 320px with text at 130%, and every usual width (360 to 1440) plus both sides
  of each width where the page's own CSS switches layout (2.3.0). Do not check only the two captured sizes.
- Material or new-direction work: a `critique` line and one line per specialist
  (`<name> | run | ... | <SKILL.md path> sha256 <hex>` or `not run`).
- Local repair: the `hierarchy` line `page-audit.mjs --before <before audit>` prints; a
  `changed` one is refused, and so is content no longer shown (the `moved` line's `N no longer
  shown`) unless its before/after pair cites `decided in rev N DEC-xxx`, or `product decision pending` with `accepted by the user: "<quote>"`.
  Its `assets`/`tokens` lines, when `changed`, need `affected rows:`.
- After `--before`, its `moved` line too (elements moved or resized by 4px or more); the text
  names each element it lists, and `display unchanged` is refused beside a non-zero move (R18).
Held open: composition `issues`, page-audit findings or `not run`, a `motion watched` line
that is uneven or `not observed` (or whose copied tool reading is), a FAIL or not-run critique until a passing
`re-critique` line or `accepted by user: "<quote>"`, a specialist not run, an `affected rows:`
ID with no results line (not one written `ID (superseded by Dn)`), and `design checks: none ran` on changed visible files (` none-ran
open 1`). Shot map rows need a reference file or URL and a time. `--project` adds the REACH
row, delegated-bound (P5), Dn-rule-row and removing-decision (`Affected rows:`, `superseded by Dn`) checks and refuses a second zero-check visible turn; `--audit TASK.md`
lists zero-check streaks and stamps that do not verify. The check reads text: it cannot
prove a person looked. By principle, not by the check: a motion change is watched with
`scripts/filmstrip.mjs`, generated or re-cut media is mapped shot by shot before it is made,
affected rows are found by what changed (a loaded file, a shared token, a font role), not only
by layout; a failure called unrelated to this change cites the same check on the pre-change
commit, or is written as an inference; a removed element's behaviour and affected rows travel with its before/after lines, and a
`changed` fix and every open item are stated as remaining work.

## Direct observation of colour and motion

A colour rule's direct observation reads pixels from a capture, not computed styles.
Sample the centre row of a stroke inside the element (a strikethrough, an underline,
the middle of a letter) from a DPR-2 capture or a 2x zoom of one:
`node <skill folder>/scripts/sample-pixels.mjs <png> --region x,y,w,h --expect #RRGGBB`.
Anti-aliasing makes the reading a spread, recorded as `median M, range a–b, n px` with
the capture, e.g. `360x640 chip M: check #8A8A8A / observed median #8E8E8E, range
118–158, 12 px (capture scr002-…png)`. It agrees with the check when the median is
within ±8 of each expected channel and its contrast with the background within ±0.2 of
the expected contrast (both: a hue shift at the same lightness keeps the contrast);
otherwise the check or the row is wrong. Reduced motion is
observed where the browser emulates `prefers-reduced-motion: reduce` (`capture-cdp.mjs
--reduce-motion emulate`; plain `rendered`). Where it cannot, the page's own reduce
rules injected without the media condition (`--reduce-motion inject`) are an accepted
substitute, and its lines say `rendered (reduce injected)`. Reading the rules in the
stylesheet alone is `code`.
A focus ring or chip that fills the region reads as that colour (`--expect` its colour);
its contrast is with the ground outside the ring, not the control's fill. Light copy on
a photo: `--ink #FFFFFF` reads the ground under the text and its worst contrast. JPEG and
WebP captures are decoded through the installed Chrome or Edge; PNG needs only Node.

## Execution support

For CLI-managed work, the coordinator prepares source-grounded contracts using
[operation](references/operation.md), then follows [execution](references/execution.md).
Production requires work_kind and proof_target_ids; the runner reviews the proof
before launching expansion. A pinned design_validation baseline is required for
production and review. Rendered relationships include combined margin/padding/gap,
control height, wrapping and repeated-role consistency; CSS values alone are not
measurements. Missing/failed/stale conformance blocks the relevant phase even when
generic specialist claims pass. Use verify-design for direct/non-Git observations,
and pass its result to JOENESS's completion consumer where connected; JOEDESIGN
does not own that work ledger or grant user acceptance. The collector
`scripts/capture.mjs` uses an existing Playwright package; without one it passes the
same request to `scripts/capture-cdp.mjs`, which drives an installed Chrome or Edge
headless over the DevTools protocol (`CHROME_PATH`, else the usual install paths;
Node 22+). That script also takes full-page captures directly (`--url <local preview>
--sizes 1024x768,360x640 --dpr 2 --out <dir>`). For a plain folder of files give it,
`page-audit.mjs` and `filmstrip.mjs` `--site <folder>` instead of starting a server: each
serves that folder on a port the system picks and stops with the script, so a server left on
a hand-picked port cannot answer with another project's page (an own measuring script imports
`serveSite` and `launch` from `capture-cdp.mjs`; `launch` also removes the browser's temporary
files, which a hand-written one leaves behind). With a dev server, use the URL that server printed.
Neither installs anything; `doctor`
reports which route is available. Where the environment allows only named ports, set
`JOEDESIGN_CDP_PORT=<port>`: every script that starts a browser then listens there, and
refuses a port another debugger already holds.

Direct host/browser tools and non-Git projects follow the same operating route,
recording source → decision → observation → verdict in existing DESIGN/review records;
the DESIGN rule-coverage table is the minimum record of what was measured. When a
design is handed to a project session that cannot load JOEDESIGN, the token-role and
rule-coverage tables travel in DESIGN.md with their status, and so does its Report
Form section (the result-line form, `fixed`/`changed`, `changed` under remaining
work), so that session can keep the rules and report in the same form without this
skill. They need no new document system and must not be reported as a completed
CLI run.
The runner gates its own launches, not arbitrary external edits or actual adherence
inside a role. Local records are not authenticated host receipts or proof of human
visual judgment. Unavailable specialists or evidence stay explicit, never invented.
