# JOEDESIGN 2.1.1 (2026-12-21)

Source: three defects found by auditing a trial project with the 2.1.0 tools, plus one contradiction inside 2.1.1 that the behaviour trial found. Full detail (Korean): [CHANGELOG](../../CHANGELOG.md).

## English

### Changed

- **`--audit` reads report paths written as markdown links** (also backticked, plain, mid-line, `%20`, anchors). 2.1.0 read `[x.md](x.md` as the path and reported existing reports as missing (A3).
- **A decision that removes, replaces or withdraws a behaviour names its rows (P4, `--project`).** `Affected rows: H1, S1` (or `none — <why>`); each row is amended with the decision ID and re-run, or its Result cell says `superseded by Dn`. A superseded row never counts as passed and is not reported as a result.
- **A superseded row in `affected rows:` is not held open as "not re-run".** Write it `PP1 (superseded by D10)`; a results line reading superseded, or a row superseded in DESIGN.md (`--project`), also counts.
- **A value the product definition delegates to design is a design choice only while the decided behaviour still exists.** A value that removes it (0, none, hidden, off) is `product decision pending`.

### Verified

- Reproduction tests `tests/report-check-211.tests.mjs` (9): each fails on the v2.1.0 control and passes now. node 141 (119 pass, 22 skipped), python 150 OK (2 skipped).
- Controlled behaviour trial (synthetic tasks, 3 Opus runs per version per task, 3 blind Opus graders): removal decision names its affected rows 0/3 → 3/3; dead button rows left passing 1/3 → 0/3; removing a decided hold recorded as product decision pending 0/3 → 3/3 (both versions kept the hold).

### Not verified / limits

- The superseded-row fix came after the behaviour trial; only its reproduction test ran.
- P4 reads removal wording on the decision's first line; one trial run had an explanatory sentence ("removing the hold is a product decision") read as a removal. `Affected rows: none — <why>` closes it.

## 한국어

- `--audit`가 마크다운 링크로 적힌 보고 경로를 읽는다.
- 행동을 없애는 결정은 영향받는 규칙 행을 적고(`Affected rows:`), 각 행은 결정 ID로 고쳐 다시 재거나 `superseded by Dn`으로 표시한다(P4).
- `affected rows:`의 `ID (superseded by Dn)` 항목은 다시 재기를 요구하지 않는다.
- 디자인에 맡긴 값이 정해진 행동을 없애면 `product decision pending`이다.
- 행동 시험: 위 세 측정에서 2.1.0 대비 2.1.1이 모두 나았고, 반대 방향 차이는 없었다. 표본이 작다.
