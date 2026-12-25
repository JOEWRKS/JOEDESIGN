# 설치·업데이트·복구

## 핵심 요약

| 항목 | 기준 |
|---|---|
| 설치 단위 | `skills/joedesign/` 전체 |
| 스킬 ID·실행 요청 | `joedesign` · `$joedesign` |
| 버전 원본 | [VERSION](../skills/joedesign/VERSION) |
| 2.4.0 변경 경계 | 움직임 라이브러리를 효과 도감으로 이름 변경(`references/motion-library.md` → `references/effect-catalog.md`), 화면 전환 코드 `transitions.js`·`transitions.css`, 글꼴 안내 `references/typefaces.md`, 안내 문구. 명령·옵션·보고 규칙은 그대로 |
| 2.3.1 변경 경계 | 캡처가 깨지면(화면 조각이 반복되면) 다시 찍음. 명령·옵션·보고 규칙은 그대로. 캡처 한 장에 약 0.1초(1440x900)가 더 걸리고, 큰 그림은 더 걸림 |
| 2.3.0 변경 경계 | page-audit의 여러 화면 폭과 배치 경계 읽기(`--widths`), 한글 낱말 끊김과 320x640·글자 130% 읽기(`--text`, 지적 수와 종료 코드에 포함), 새 스크립트 `side-by-side.mjs`(판정 없음), 안내 문구 세 곳 |
| 2.2.0 변경 경계 | 움직임 라이브러리 `references/motion-library.md`·`assets/motion/`(새 폴더), report-check P5(JOEFLOW 위임 표)·R17(사라진 내용은 `local repair` 아님), page-audit `moved` 줄의 `N no longer shown`, 다른 스크립트가 불러올 때 실행되지 않게 함 |
| 2.1.3 변경 경계 | capture-cdp `launch`·capture.mjs가 브라우저 임시 폴더를 실행 뒤 지움, 주인이 끝난 폴더는 다음 실행이 지움 |
| 2.1.2 변경 경계 | page-audit 같은 페이지 링크 도달, filmstrip 미리 돌리기·`not observed`(종료 코드 3)·`--cold`, capture-cdp·page-audit·filmstrip `--site <폴더>` |
| 2.1.1 변경 경계 | report-check `--audit` 보고 경로 읽기(`reportPath`), `--project` P4(행동을 없애는 결정의 `Affected rows:`·`superseded by Dn`), `affected rows:`의 `ID (superseded by Dn)` 항목은 다시 재기 요구에서 빠짐, 위임 값이 행동을 없애면 `product decision pending` |
| 2.1.0 변경 경계 | report-check 관문 `analyze()`(R8~R15·R17·R18, P1~P3, 도장 접미사 ` none-ran`/` open N`, `--verify` exit 3, `--audit`, `--project`), 새 스크립트 `page-audit.mjs`·`filmstrip.mjs`, sample-pixels JPEG·WebP와 `--ink`, `doctor`의 `claims_blocked`, 새 방향 요청 후보 절차와 `JOEDESIGN_CDP_PORT`. 형식 규칙 R4·R6·R6a·R6b는 삭제. JSON schema/contract 버전 및 과거 증거의 의미 유지([변경 이력](../CHANGELOG.md)) |
| 2.0.2 변경 경계 | 색·모션 직접 관측 절과 `sample-pixels.mjs`, report-check R3(AC 줄)·R5(`decided in rev N DEC-xxx`), 출처 표 관측 범위 열, 전문 스킬 위치·대체 실행, Playwright 없는 수집기 `capture-cdp.mjs`, 규칙 행 병합·재실행 범위. `doctor`에 `collector` 블록과 `~/.claude/skills` 검색. JSON schema/contract 버전 및 과거 증거의 의미 유지([변경 이력](../CHANGELOG.md)) |

## 최초 설치

- 설치 명령: [README의 PowerShell 명령](../README.md#4-사용-방법). Claude Code 설치·제거: [빠른 시작](QUICKSTART.md).
- 실행 위치: 복제한 저장소 폴더.
- 설치 위치: `$CODEX_HOME/skills/joedesign`.
  CODEX_HOME 미지정 시 `%USERPROFILE%/.codex/skills/joedesign`.
- 기존 `joedesign` 또는 `joedesign-harness` 발견 시: 덮어쓰기 없이 중단.
- 저장소 접근: 공개 저장소. `git clone`에 GitHub 로그인 불필요.
- 설치 후 실행: Codex 새 대화에서 `$joedesign` 입력.
- 다른 운영체제: 전체 폴더의 해당 Codex 스킬 경로 복사 가능. 위 명령은 Windows 전용.
- 프로젝트별 설치: 해당 호스트의 실제 검색 경로 확인 후 적용.
  동일 이름의 복수 설치본은 활성 경로 확인 필요.

## 설치 확인·의존성

설치 폴더의 `scripts/harness_cli.py`를 **절대 경로로** 실행.

```text
python -B <설치폴더>/scripts/harness_cli.py version
python -B <설치폴더>/scripts/harness_cli.py doctor
```

| 항목 | 확인·준비 기준 |
|---|---|
| `version` | `2.4.0` 및 실제 운영지침 경로 확인 |
| `doctor` | 발견 경로·누락된 전문 스킬 확인. 준비 부족 시 종료코드 2는 정상 진단 결과 |
| 기본 전문 검수 | `impeccable`, `ui-ux-pro-max`, `web-design-guidelines` 필요 |
| 추가 전문 검수 | 모션·React 성능 검수에 해당 전문 스킬 준비 |
| 기본 검색 경로 | 패키지 형제 폴더, `$CODEX_HOME/skills`(미지정 시 사용자 `.codex/skills`), 사용자 `.agents/skills`, 사용자 `.claude/skills`(2.0.2) |
| 사용자 지정 경로 검사 | `doctor --skills-root <스킬들상위폴더>`. 기본 검색 경로를 **대체**(추가 아님). 여러 경로는 `--skills-root` 반복 지정 |
| 자동 실행 | 기존 Codex 실행기·Python 3 필요 |
| 브라우저 수집 | Node 22 이상과 설치된 Chrome·Edge(`CHROME_PATH` 또는 일반 설치 경로). 프로젝트에 Playwright 패키지가 있으면 `capture.mjs`가 그것을 쓰고, 없으면 `capture-cdp.mjs`로 넘긴다. `doctor`의 `collector.route`가 `playwright`/`cdp`/`none`을 보여 줌 |
| 진단 CLI | Python 표준 라이브러리 사용. pip 설치 불필요 |

- 전문 스킬: 실제 제공처의 설치 방법 적용. 이름만 같은 가짜 파일·폴더로 누락 대체 금지.
- `AVAILABLE`: 발견 결과. 실제 전문 스킬 호출·검수 완료와 구분.
- 실행 구성: [실행 설정](../skills/joedesign/references/execution.md).
- 검증 환경: [2.0.0 정리 기록](../evals/v2-release-20261119/report.md). 설치 경로별 동작을 처음 검증한 기록은 [1.0.0 검증 기록](../evals/v1-release-candidate-20261013/README.md).

## 기존 설치 업데이트

Git 저장소 갱신과 설치 폴더 갱신은 별도 절차.
새 패키지의 버전·파일 해시·실제 활성 설치 경로 선확인.
담당 에이전트 전달용 요청 예시:

```text
이 JOEDESIGN 저장소의 검증된 패키지로 내 설치를 업데이트해줘.
실제로 검색되는 설치 경로와 현재 버전부터 확인해.
기존 joedesign, 남아 있다면 구 joedesign-harness를 전부 파일 목록과 해시로 기록하고
스킬 검색 경로 밖에 백업해. 백업의 전체 파일 해시가 맞는지 먼저 확인해.
검토한 패키지 전체와 최종 설치가 일치하도록 바꾸고 version/doctor를 실행해.
설정·다른 스킬·제품 파일은 보존하고, 실패 시 검증한 백업으로 원복해.
바뀐 파일과 미확인 의존성, 복구 경로를 보고해.
```

- 백업 위치 예시: 사용자 문서 폴더의 `JOEDESIGN-backups/<날짜와고유이름>/`.
- 백업 전제: 실제 스킬 검색 대상 밖인지 확인.
  `.codex/skills` 아래 옛 패키지의 이름 변경 보관 금지 — 중복 발견 가능.
- 보존 대상: 기존 생성 캐시·사용자 추가 파일. 임의 일괄 삭제 금지.
- 실패 대응: 복사 실패·입력 변경 시 중단. 고정한 백업과 전후 목록으로 복구.
- 구형 두 패키지 이전: 별도 공개 진입점 `joedesign-harness` 정리 필요.
  현재 운영은 내부 하네스를 포함한 `joedesign` 하나로 통합.
- 이미 이전한 설치: 과거 이전 작업의 재실행 불필요.
- 버전 고정: `git pull --ff-only`는 `main` 브랜치 복제본 전제이며 최신 `main`으로 이동. 특정 버전·detached 복제본은 `git fetch --tags; git checkout v2.4.0`.

### 백업과 해시 비교

Codex 복사본 기준 PowerShell 예. 백업 위치는 스킬 검색 경로 밖.

```powershell
$Skill = Join-Path $(if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE '.codex' }) 'skills\joedesign'
$Backup = Join-Path $env:USERPROFILE ("Documents\JOEDESIGN-backups\" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $Backup -Force | Out-Null; Copy-Item -Recurse $Skill $Backup
function Get-TreeHash($Dir) { Get-ChildItem -Recurse -File $Dir | ForEach-Object { '{0} {1}' -f (Get-FileHash $_.FullName -Algorithm SHA256).Hash, $_.FullName.Substring($Dir.Length) } | Sort-Object { $_.Substring(65) } }
Compare-Object (Get-TreeHash $Skill) (Get-TreeHash (Join-Path $Backup 'joedesign'))
```

- 마지막 줄 출력 없음: 백업과 원본의 상대 경로·SHA-256 전부 일치. 출력이 있으면 삭제·업데이트 중단.
- 새 설치 확인: 같은 `Get-TreeHash`로 설치본과 복제본 `skills\joedesign` 비교. 차이는 바뀐 파일만이어야 함.
- 복구: 새 설치 폴더를 지운 뒤 `Copy-Item -Recurse (Join-Path $Backup 'joedesign') (Split-Path $Skill)`, 다시 비교·`version`.

## 복구·이전 실행 자료

1. 새 실행 중단 및 변경 전 백업의 전체 파일 해시 검증.
2. 실패한 현재 설치 별도 보존. 사용자 추가 변경의 자동 덮어쓰기 금지.
3. 업데이트 전 기록한 경로로 백업 복원. 전체 해시·`version` 대조.
4. 기존 설정·다른 스킬·제품 파일 보존 확인. 새 대화에서 재개.

- CLI·캡처 경로: `joedesign/scripts/`.
- 구 runtime JSON: 외부 `skills.J` 재정의 제거 및 같은 패키지 내부 코어 사용.
- 이전 두 패키지 실행: 새 정책으로 재개 금지. 새 작업 후보 준비.
- 과거 자료: 예전 기준·receipt·캡처 원본 보존. 1.0.0의 새 행동 증거로 재표시 금지.

[예전 설치 전환 기록](../evals/design-conformance-20261010/operational.md) ·
[F05 백업·복구 검증](../evals/f05-impact-20261013/COMPLETION.md)
