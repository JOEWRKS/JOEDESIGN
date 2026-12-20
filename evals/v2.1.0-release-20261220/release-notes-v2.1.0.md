# JOEDESIGN 2.1.0 — report gates that cannot be skipped (2026-12-20)

Source: ten JOEDESIGN defects found in the ATELIER postmortem (T046), plus the follow-up rounds on new-direction requests. Full detail (Korean): [CHANGELOG](../../CHANGELOG.md), prep report [report.md](../atelier-postmortem-20261213/report.md).

## English

### Changed

- **report-check gates.** New `analyze()` reads only explicit lines: `work kind:` and changed-file lines (R8), composition and page-audit result lines (R9, R10), motion watched results against the tool's own numbers (R11), critique results (R12), the `## Shot map` table (R13), specialist-skill results (R14), unchecked visual changes held open (R15), local-repair `hierarchy` / `assets` / `tokens` comparison lines (R17) and `moved` lines recomputed from the cited audit JSON (R18). Project rules P1–P3 via `--project`; `--audit TASK.md` lists unchecked turns and unverifiable stamps.
- **Stamp and exit code.** Open items add ` open N`, no checks add ` none-ran`; `--verify` then exits 3 (not complete). The stamp prefix is unchanged.
- **Removed checks.** Word-list judgments of prose and the six-item position rules (R4, R6, R6a, R6b, R16) are gone, following the JOENESS one-line report principle. Report Form order: conclusion → result list → explanation → stamp.
- **New scripts.** `page-audit.mjs` (full-page capture, repeated section layouts, clipped text, narrow-screen reach of header destinations and features, `--before` comparison) and `filmstrip.mjs` (per-frame box/transform/opacity/clip-path/filter samples under wheel, swipe or time; `even`/`uneven`).
- **sample-pixels** reads JPEG/WebP, adds `--ink`, and handles focus-ring bands and near-background colours. `doctor` reports `claims_blocked` for missing specialist skills.
- **New-direction requests (SKILL.md).** Suspend the old composition rules for the scope, show 2–3 structurally different candidates from different style families (one per user-named family), at least one `faithful` and one `pushed`, check them against recorded rejections and unwritten breaks (each written break cites a reference frame), recommend by fit not cost, then stop for the user's choice. `JOEDESIGN_CDP_PORT` fixes the browser port for every script.
- Version: `skills/joedesign/VERSION` 2.1.0; README, QUICKSTART, INSTALL updated.

### Verified

- Tests at release: node 110 pass, 0 fail, 22 skipped (local material absent); python 150 OK (skipped 2). Public defect tests use synthetic fixtures (`fixtures/postmortem-gates/`); the original project material stays local and its 22 tests are skipped when absent.
- Behaviour trials (Opus runs + blind Opus/Codex grading): the gates block completion as designed, but no pass-rate advantage over 2.0.2 was shown.

### Not verified

- Gates read text; they cannot prove that what `seen:` names was actually looked at. Hierarchy and movement thresholds are heuristics.
- The last fixes (R18, new-direction procedure rounds 7–9, page-audit screen-reader-only text) had no full behaviour trial.
- Whether JOENESS consumes exit 3 and the new stamp suffixes as a completion block is that tool's responsibility.

## 한국어

- **report-check 관문.** 명시적 줄만 읽는 `analyze()`: 작업 종류(R8), 구성·page-audit(R9·R10), 모션 관찰과 도구 수치(R11), 비평(R12), Shot map(R13), 전문 스킬(R14), 미검사 시각 변경(R15), local repair 비교 줄(R17), 감사 JSON으로 재계산하는 `moved` 줄(R18), 프로젝트 규칙 P1~P3, `--audit`.
- **도장.** 열린 항목은 ` open N`, 미검사는 ` none-ran`, 이때 `--verify`는 exit 3.
- **지운 검사.** 산문 단어 목록 판정과 6항목 위치 규칙(R4·R6·R6a·R6b·R16). 보고 순서는 결론 → 결과 목록 → 설명 → 도장.
- **새 스크립트** `page-audit.mjs`, `filmstrip.mjs`. sample-pixels JPEG·WebP·`--ink`, doctor `claims_blocked`.
- **새 방향 요청 절차.** 옛 구성 규칙 보류 → 서로 다른 스타일 계열의 구조가 다른 후보 2~3개(`faithful`·`pushed` 포함, 지난 거절·적지 않은 깨짐 검사, 깨기마다 참고 프레임) → 적합도로 추천 → 사용자 선택에서 멈춤. `JOEDESIGN_CDP_PORT`.
- **한계.** 관문은 글을 읽을 뿐 실제로 봤는지는 증명하지 못한다. 행동 시험에서 2.0.2 대비 통과율 우위는 없었다. 마지막 수정들은 행동 시험을 거치지 않았다.
- 설치: 백업 → 바뀐 파일 교체 → 설치 트리와 저장소 `skills/joedesign`(v2.1.0) 바이트 비교 → `harness_cli.py version`·`doctor`(영수증 install-receipt.md, 부모 세션이 설치 뒤 작성).
