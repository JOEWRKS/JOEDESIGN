# JOEDESIGN 업데이트 내역

## 2.3.0 — 여러 화면 폭, 한글 낱말 끊김, 좁은 화면의 큰 글자, 이전 결과와 나란히 보기 (2026-12-23)

출처: 사용자 지시 "검사 3개 추가"(2026-12-23). 외부 디자인 스킬(Taste Skill)을 살펴보고 이 도구에 없던 검사 세 가지만 골라 직접 만들었다.

- 게시: 사용자 승인("2.3.0 게시·설치", 2026-12-23) 뒤 태그 v2.3.0, GitHub Release, 개인 설치 갱신(영수증 evals/v2.3.0-release-20261223/install-receipt.md, 설치 뒤 작성). 릴리스 노트 [release-notes-v2.3.0.md](evals/v2.3.0-release-20261223/release-notes-v2.3.0.md).

- **한글 낱말 끊김(page-audit).** 제목·버튼·라벨·짧은 글에서 한글 낱말이 줄 끝에서 둘로 갈라지면 지적한다. 같은 원인은 크기마다 한 건으로 묶고, 낱말이 칸보다 넓으면 그렇게 적는다. 긴 본문은 수만 알린다.
- **320px, 글자 130%(page-audit).** 같은 페이지를 320x640에서 글자를 키워 한 번 더 읽는다: 옆으로 밀림, 잘린 글자, 버튼이나 색칠된 칸 밖으로 나간 글자. 다른 크기에서 이미 나온 지적은 되풀이하지 않는다. `--text`로 배율을 바꾸고 `--text 0`으로 끈다.
- **여러 화면 폭(page-audit).** 사용자 제안 "UI를 여러 반응형에서 체크하는 건 넣을만 하지 않아?"(2026-12-23). 360·390·768·1024·1440과, 페이지 CSS의 `@media`에서 배치가 바뀌는 폭의 바로 아래와 위를 잰다(규칙이 많은 순으로 6곳, 나머지는 이름을 알림). 옆으로 밀림, 잘린 글자, 버튼 밖 글자, 없어진 메뉴를 보고 같은 결함은 한 건으로 묶어 폭을 적는다. 캡처는 문제가 있을 때만 최대 4장. `--widths 0`으로 끈다. 실제 페이지 7개에서 크기 2개 점검에 8~50초가 걸렸다.
- **PR 검토에서 고친 것.** 부드러운 스크롤을 쓰는 페이지의 옆 밀림을 놓치던 것, 일부러 "…"로 줄인 버튼을 결함으로 세던 것.
- **가끔 멈추거나 열리지 않던 것.** 시스템이 준 임시 포트가 브라우저와 Node가 막아 둔 번호(2049, 6000, 6665 등)이면 페이지가 열리지 않거나, 브라우저를 남긴 채 스크립트가 끝나지 않았다. 이제 그런 번호는 돌려주고 다시 받으며, 시작에 실패해도 브라우저를 닫는다. 임시 포트가 1024번부터인 Windows에서 실제로 겪었다.
- **이전 결과와 나란히 보기(`side-by-side.mjs`).** 지금 화면과 이전 화면 최대 3개를 한 그림으로 만든다. 닮았는지는 사람이나 비평 담당이 보고 말한다. 자동 판정도, 보고 관문도 없다.
- 시험 `tests/three-checks-230.tests.mjs` 17건(결함 있는 페이지와 멀쩡한 페이지 짝).
- 한계: 글자를 낱자로 쪼개 넣은 제목(글자별 움직임)은 읽지 못한다. 글자 확대는 모든 글자 크기를 곱하는 흉내이고 실제 휴대전화 설정이 아니다. 겹친 글자는 보지 않는다. 폭은 페이지를 다시 열지 않고 창 크기를 바꿔 재며, 스크립트가 정하는 경계와 `@container`, 다른 출처의 스타일시트는 읽지 못한다. 실제 휴대전화 브라우저와 터치는 확인하지 않는다. page-audit이 지적을 더 내므로, 전에 0건이던 페이지가 열린 항목을 얻을 수 있다.

## 2.2.0 — 움직임 라이브러리, 위임 표 대조, 숨긴 내용은 작은 수정이 아님 (2026-12-22)

출처: 사용자 지시 두 건. "4건 보강하기"(2026-12-21), 그리고 AI가 만든 화면이 심심한 까닭에는 정형화된 배치와 함께 단조로운 트랜지션과 인터랙션이 있다는 판단(2026-12-22). 2.1.4로 준비하던 변경을 여기에 합쳤고 2.1.4는 게시하지 않았다.

- 게시: 사용자 승인("2.2.0 게시·설치", 2026-12-22) 뒤 태그 v2.2.0, GitHub Release, 개인 설치 갱신(영수증 evals/v2.2.0-release-20261222/install-receipt.md). VERSION 2.2.0. 릴리스 노트 [release-notes-v2.2.0.md](evals/v2.2.0-release-20261222/release-notes-v2.2.0.md).

### 바뀐 것

- **고르는 사전.** `references/motion-library.md`: 순간이나 컨트롤 → 부품 이름(아이콘과 컴포넌트는 한글 이름도) → 쓰지 않을 때. 이징과 시간 값, 확인할 것을 함께 적었다.
- **도는 코드, 네 묶음.** 모두 의존성 없는 코드다. 아이콘 반응 23가지(`icons.js`), 기본 컴포넌트 12가지(`components.js`), 화면 움직임 20가지(`motion.js`), 방문자가 직접 움직이는 장면 7가지(`scenes.js`). 시연 페이지 `gallery-parts.html`, `gallery.html`, `gallery-scenes.html`이 같은 파일을 그대로 쓴다.
- **빠른 던지기.** 얇은 손잡이를 빠르게 튕기면 첫 움직임이 손잡이 밖에서 일어나 끌기가 무시되던 것을 고쳤다(`dragging()`).
- **연결.** SKILL.md와 visual-production.md는 움직임을 정할 때만 이 문서를 연다.
- **위임 표 대조(P5).** JOEFLOW 2.1.1이 기획서(`MASTER_PLANNING_SPEC.md`)에 만드는 위임 표를 `report-check --project`가 읽는다. 디자인에 맡기면서 지킬 것을 적은 레코드마다 DESIGN.md 규칙 표에 그 ID를 가리키는 살아 있는 행이 있어야 한다. 행이 없거나 모두 `superseded`면 거부한다. 표가 없는 프로젝트는 그대로다.
- **숨긴 내용(R17).** page-audit `--before`의 `moved` 줄이 전에 보이다가 사라진 요소 수(`N no longer shown`)를 낸다. 있으면 `local repair`로 적을 수 없다. 승인된 결정(`decided in rev N DEC-xxx`)을 전후 줄에 적거나, 사용자 말 인용(`accepted by the user: "…"`)과 `product decision pending`을 함께 적으면 된다.
  - 문구나 태그만 바뀐 요소는 새 요소와 짝지어 빼고, 함께 사라진 안쪽 요소는 바깥 요소 하나로 센다.
  - 2.1.3까지 저장한 보고의 `moved` 줄은 낡았다고 지적하지 않는다.
- **짧은 경로.** Windows 8.3 짧은 경로(`RUNNER~1`)의 프로젝트를 "escaped files"로 거부하던 것을 고쳤다.
- **자동 검사.** GitHub Actions가 main과 PR에서 전체 시험을 돌린다(`.github/workflows/tests.yml`).
- **불러올 때 실행되지 않게.** 스크립트가 파일 이름의 끝만 보고 직접 실행됐다고 여겼다. 그래서 `p.mjs`라는 이름의 스크립트가 `capture-cdp.mjs`를 불러오면 입력을 기다리며 멈췄다. 이름 전체를 비교한다(스크립트 5개).
- **점검 항목.** 실시간으로 그리는 그림(canvas, WebGL)은 움직일 때도 멈췄을 때만큼 깨끗해야 한다고 사전에 적었다.

### 확인된 것

- 움직임 부품 62가지는 모두 사용자가 눌러 보고 판정했다(2026-12-22).
- 움직임 이야기를 하지 않은 지시로 만든 두 화면(상품 페이지, 업무용 화면)에서 AI가 둘 다 사전을 스스로 찾아 자리에 맞게 썼다. 사용자 판정 "인터렉션들은 좋네". 2회이고, 라이브러리 없는 비교본은 만들지 않았다.
- 시험 `motion-library` 13건, `motion-parts` 16건, `motion-scenes` 8건, `report-check-214`, `imported-220` 7건(2.1.3을 대조군으로 둠).

### 확인되지 않은 것

- 앞선 긴 안내문은 6회 눈가림 비교에서 채택 기준에 못 미쳤다(사용자가 참신하다고 고른 3개 중 1개). 짧은 사전으로 바꾼 판이 라이브러리가 없을 때보다 얼마나 나은지는 재지 않았다.
- Chrome에서만 돌려 보았다. Safari, Firefox와 실제 휴대전화 터치는 확인하지 않았다.
- 참고한 Codrops 페이지는 자동 접근을 막아 원본을 열어 보지 못했다.
- 새 규칙이 에이전트 행동을 바꾸는지는 시험하지 않았다.
- P5는 그 ID를 가리키는 행이 있는지만 본다. 그 행이 지킬 것을 실제로 재는지는 판단하지 않는다.
- 같은 종류의 요소를 하나 숨기고 다른 곳에 하나 더하면 사라진 것으로 세지 않는다. 화면 밖으로 밀거나 다른 요소로 덮은 내용, 글자가 `div`·`span`·`table`에만 있는 내용, 부모의 `opacity`·`clip-path`·높이 0으로 가린 내용도 세지 않는다.
- 문단 두 개를 하나로 합치면 사라진 것으로 센다. 전후 줄에 결정을 적거나 `material`로 적는다.

## 2.1.3 — 브라우저 임시 파일을 남기지 않기 (2026-12-21)

출처: 사용자 컴퓨터의 Temp에 `joedesign-cdp-*` 프로필 768개가 쌓여 있었다(사용자 승인 "고치기", 2026-12-21).

- 게시: 사용자 승인("남은 문제 … 해결 후 게시", 2026-12-21, 부모 세션이 직접 받음) 뒤 태그 v2.1.3, GitHub Release, 개인 설치 갱신(영수증 evals/v2.1.3-release-20261221/install-receipt.md). VERSION 2.1.3. 릴리스 노트 [release-notes-v2.1.3.md](evals/v2.1.3-release-20261221/release-notes-v2.1.3.md).

### 바뀐 것

- **capture-cdp `launch()`** (page-audit, filmstrip, sample-pixels도 함께 쓴다). 2.1.2는 브라우저를 강제로 끄고 0.3초 뒤 프로필을 지웠고, 실패해도 알리지 않았다.
  - 브라우저에 종료를 요청하고 끝날 때까지 기다린다(5초). 끝나지 않으면 자식 프로세스까지 끝낸다.
  - 컴퓨터가 바쁘면 크롬 본체가 끝난 뒤에도 자식 프로세스가 몇 초 더 폴더를 잡는다. 2초 안에 지우지 못하면 이 프로필 이름을 명령줄에 가진 프로세스만 끝내고 5초 더 다시 지운다. 그래도 남으면 폴더 경로를 stderr에 알린다.
  - 폴더 이름에 스크립트의 프로세스 번호를 넣는다(`joedesign-cdp-<pid>-*`). 다음 실행이 시작할 때 주인이 이미 끝난 폴더를 치운다. 밖에서 강제로 끝낸 실행도 이렇게 정리된다.
  - 크롬의 임시 파일(`scoped_dir*` 등)도 프로필 폴더 안에 만들어 함께 지우고, 구성 요소 업데이트와 백그라운드 다운로드를 받지 않는다.
  - 스크립트가 오류로 일찍 끝나도 정리한다.
  - 브라우저가 켜지기를 30초까지 기다린다(전에는 15초).
- **capture.mjs** (Playwright가 있을 때). Playwright 프로필과 크롬 임시 파일도 같은 방식의 폴더에 모아 실행이 끝나면 지운다.
- **SKILL.md.** 직접 쓰는 측정 스크립트는 `launch`를 가져다 쓰라고 적었다. 손으로 쓴 실행 코드가 남긴 프로필도 많았다.
- 시험 파일이 만든 임시 폴더(`jd-gates-*` 등)도 끝날 때 지운다.

### 확인된 것

- `tests/browser-cleanup-213.tests.mjs`: 정상 종료, 두 번 닫기, 오류로 종료 뒤 남는 것이 없고, 밖에서 끝낸 실행의 폴더는 다음 실행이 치운다. 실행 중인 스크립트의 폴더와 예전 이름의 폴더는 건드리지 않는다. 같은 조건의 v2.1.2는 프로필을 남긴다(대조군).
- node 150건 중 128 통과, 22 건너뜀(로컬 자료 없음), 실패 0. python 150 통과(건너뜀 2). 브라우저 시험 뒤 Temp에 새로 남은 폴더 0개.
- Playwright 경로는 이미 있는 Playwright 패키지와 설치된 크롬을 지정해 따로 3회 돌렸다. 3회 모두 통과했고, 이 실행이 남긴 폴더는 없다.

### 확인되지 않은 것

- 컴퓨터가 매우 바쁘면(브라우저 12개를 연달아 두 번 띄운 시험) 바로 지우지 못하고 다음 실행까지 남는다.
- 2.1.2까지 쌓인 폴더는 지우지 않는다.

## 2.1.2 — 재는 도구 세 곳 (링크 도달, 움직임 기록, 미리보기 포트) (2026-12-21)

- 게시: 사용자 승인("게시하고 …", 2026-12-21, 부모 세션이 직접 받음) 뒤 태그 v2.1.2, GitHub Release, 개인 설치 갱신(영수증 evals/v2.1.2-release-20261221/install-receipt.md). VERSION 2.1.2. 릴리스 노트 [release-notes-v2.1.2.md](evals/v2.1.2-release-20261221/release-notes-v2.1.2.md).

출처: 2.1.1 대조군 행동 시험에서 일꾼들이 부딪힌 측정 문제 3건(사용자 승인 "3건 고치기", 2026-12-21).

### 바뀐 것

- **링크 도달(page-audit).** 같은 페이지 안의 링크(`#shop`)를 현재 페이지로 보고 버려서, 링크가 보이는데도 목적지가 0개였다. 이제 목적지로 읽고 좁은 화면에서도 찾는다(`#`, `#top`은 제외). 읽은 목적지 수와 이름을 출력하고, 0개면 시험하지 않았다고 적는다. 정규식 이스케이프가 빠져 이름에서 글자 s를 지우던 문제(소문자 `search` 버튼을 검색으로 읽지 못함)도 고쳤다.
- **움직임 기록(filmstrip).**
  - 새로 띄운 헤드리스 브라우저는 첫 움직임에서 200~300ms 동안 프레임을 그리지 않는다. 페이지 타이머는 계속 돈다. 스크린샷을 찍지 않아도 같았고, 같은 브라우저에서 한 번 돌린 뒤에는 없었다. 그래서 기록 전에 한 번 미리 돌린다(`--cold`로 끈다).
  - 페이지는 도는데 프레임이 빈 구간이 움직임의 3분의 1을 넘게 가리면 최대 3번 다시 재고, 그래도 비면 `not observed`(종료 코드 3)다. 페이지가 스스로 멈춘 공백은 그대로 `uneven`이다. 2.1.1은 움직인 프레임이 6개 미만이면 한 프레임에 97%를 건너뛰어도 `even`이었다.
  - `--time`은 페이지가 열릴 때부터 기록해 짧은 고정 구간도 보이고, 시작·끝 시각을 낸다. `--settle`이나 `--scroll-to`를 주면 예전처럼 그 뒤부터 본다.
  - 제안 줄에 판정과 가장 큰 걸음을 넣었다. report-check는 `not observed`와 `verdict uneven`을 열어 둔다.
- **미리보기 포트(capture-cdp, page-audit, filmstrip).** `--site <폴더>`를 주면 스크립트가 빈 포트에서 그 폴더를 직접 열고 끝나면 닫는다. 손으로 고른 포트(8731 등)는 Windows에서 두 서버가 함께 잡을 수 있어 다른 작업의 페이지를 쟀다.
- 페이지를 연 뒤 30초 타이머가 남아 스크립트가 늦게 끝나던 문제를 고쳤다.

### 확인된 것

- 재현 시험 `tests/measure-212.tests.mjs` 6건: 링크·움직임은 v2.1.1 스크립트를 대조군으로 함께 돌린다.
- node 147건 중 125 통과, 22 건너뜀(로컬 자료 없음), 실패 0. python 150 통과(건너뜀 2).
- 행동 시험에 쓴 합성 사이트를 다시 재면 네 화면 모두 30~45프레임, `even`이고 고정 구간이 잡힌다.

### 확인되지 않은 것

- 실제 기기에서 첫 방문자가 겪는 첫 그리기 지연은 재지 않는다. 미리 돌리기가 그것을 가릴 수 있다.
- `--url`로 준 서버가 맞는 프로젝트인지는 검사하지 않는다. 개발 서버는 그 서버가 출력한 주소를 써야 한다.
- 새 문구가 에이전트 행동을 바꾸는지는 시험하지 않았다.

## 2.1.1 — --audit 보고 경로, 결정이 없앤 규칙 행(P4), 위임 값이 없앤 제품 행동 (2026-12-21)

- 게시: 대조군 행동 시험 뒤 사용자 승인("고치고 게시", 2026-12-21, 부모 세션이 직접 받음) 뒤 태그 v2.1.1, GitHub Release, 개인 설치 갱신(영수증 evals/v2.1.1-release-20261221/install-receipt.md, 부모 세션이 설치 뒤 작성). VERSION 2.1.1. 릴리스 노트 [release-notes-v2.1.1.md](evals/v2.1.1-release-20261221/release-notes-v2.1.1.md).

출처: 2.1.0 도구로 ATELIER 시범 프로젝트를 감사해 찾은 결함 3건이다(부모 세션 위임, 사용자 승인 "2.1.1로 고치기"). ATELIER는 읽기만 했고, 시험은 합성 자료다. 넷째 결함은 행동 시험이 찾은 2.1.1 자체의 모순이다.

### 바뀐 것

- **`--audit`의 보고 경로 읽기(report-check).** TASK 항목의 `Report: [work/reports/x.md](work/reports/x.md)`를 `[work/reports/x.md](work/reports/x.md` 경로로 읽어, 파일이 있는데도 A3 "not found"를 냈다. ATELIER에서는 T046–T073 등 22건이 거짓 A3였다. 이제 다음을 읽는다.
  - 마크다운 링크는 대상 경로를 쓴다(TASK 파일 폴더 기준). 백틱 경로와 맨 경로도 읽는다.
  - 끝 문장부호, `#앵커`, 링크 제목은 버린다. `%20`은 풀어 읽는다.
  - `Report:`가 줄 중간에 와도 읽는다(`Update …: … Report: [..](..)`). `보고 [..](x.md)`도 읽는다.
- **결정이 없앤 규칙 행(SKILL.md, DESIGN 템플릿, conformance, report-check P4).** ATELIER에서 D154·D155·D156이 히어로 영상, 스크롤 고정, 모바일 탭 행을 없앴다. 그런데 PPLAY·PPAUSE·PCARD·PPIN·TABS7·LNB20 행은 표시 없이 예전 통과로 남았다.
  - 규칙: 행동을 없애거나 바꾸거나 철회하는 결정은 영향받는 행을 적는다(`Affected rows: H1, S1`, 또는 `none — <이유>`). 각 행은 결정 ID를 넣어 고치고 다시 돌리거나, Result 칸에 `superseded by Dn`을 적는다. 대체된 행은 통과로 세지 않고 다시 돌리지 않는다.
  - P4(`--project`, 보고가 이름을 든 결정만): 결정 첫 줄에 제거 표현이 있고 다른 결정·기록(Dn, DEC-n, rev N)을 가리키는데 `Affected rows:`가 없으면 지적한다. 제거 표현은 remove(s/d), replace(s/d), withdraw(s/n), supersede(s/d), no longer, is/are hidden, 제거·삭제·대체·철회의 동사형, 없앤·없애·없앰, 숨긴·숨김이다. 따옴표 안 말과 코드 표기는 읽지 않는다.
  - P4: `Affected rows:`에 적힌 행이 그 결정의 `superseded by Dn`도 Dn 언급도 없으면 지적한다. 규칙표에 없는 행 ID도 지적한다.
  - P4: DESIGN에서 대체된 행을 보고 결과 줄로 다시 내면 지적한다.
  - P2는 `superseded by Dn` 행도 그 결정의 행으로 인정한다.
- **대체된 행을 다시 재라는 모순(report-check R5, SKILL.md, DESIGN 템플릿, conformance; 행동 시험이 찾음).** P4는 대체된 행을 다시 돌리지 않는다고 하는데, R5는 `affected rows:`에 적힌 행에 결과 줄이 없으면 모두 "not re-run"으로 열어 두었다. 이제 `affected rows:` 항목을 `PP1 (superseded by D10)`로 적거나, 결과 줄이 superseded로 읽히거나, `--project`에서 DESIGN Result 칸이 `superseded by Dn`이면 다시 재기를 요구하지 않는다. 옆 행은 면제되지 않는다.
- **위임 값이 없앤 제품 행동(SKILL.md Product source 문단).** ATELIER 제품 결정은 "스틸 사진으로도 같은 고정과 카드 축소, 고정 길이는 DESIGN 몫"이었다. 그런데 디자인 결정이 고정 길이를 0으로 정해 고정을 없앴다. 제품 결정 없이 DESIGN이 제품 의미를 뒤집은 것이다. 이제 규칙은 이렇다. 정의가 디자인에 맡긴 값(길이·개수·크기·시간)은 정해진 행동이 남아 있을 때만 디자인 선택이다. 행동을 없애거나 뒤집는 값(0, none, hidden, off, 일부 크기에서 끔)은 `product decision pending`으로 기록하고 다른 대기 항목처럼 돌려보낸다. 이 규칙은 글로만 넣었다(아래 한계).

### 확인된 것

- 재현 시험 `tests/report-check-211.tests.mjs` 9건(넷째 결함 1건 추가, 2.1.0 대조군에서 실패). 같은 입력을 v2.1.0 태그의 report-check·SKILL.md와 현재 파일에 넣는다. v2.1.0 작업 트리에 시험을 넣어 돌리면 7건이 실패한다(reportPath 단위 시험 1건은 함수가 없어 건너뜀). 현재 파일에서는 8건 모두 통과한다.
- ATELIER(읽기만) `--audit TASK.md`: A3가 2.1.0에서는 22건이었고 수정본에서는 0건이다. 그 항목들의 도장은 모두 대조된다(A4 0건 추가). 남은 A4 1건(T088 도장 없음)은 실제 결함이다.
- ATELIER D154·D156을 든 보고에 `--project`를 주면 P4가 둘 다 잡는다. 결정 158개를 모두 든다고 가정하면 P4 대상은 33개다. 그중 행동 설명을 잘못 읽은 것은 약 5개(D12, D61, D64, D90, D103)다. 나머지는 실제 대체·제거 결정이다.
- node 141건 중 119 통과, 22 건너뜀(로컬 자료 없음), 실패 0. 기준선 110/22에 새 9건을 더한 수다. python 150 OK(건너뜀 2).

- 대조군 행동 시험(합성 과제, 2.1.0 대 2.1.1, 과제마다 Opus 3회, 판 이름을 가린 Opus 채점 3명). 디자인 과제 둘:
  - 영상 배너를 없애는 결정에 영향받는 규칙 행을 묶어 적음: 2.1.0 0/3, 2.1.1 3/3. 무효가 된 버튼 규칙을 통과로 남김: 2.1.0 1/3, 2.1.1 0/3.
  - "거의 안 머물러도 돼"에 고정 구간을 0보다 길게 남김: 둘 다 3/3. 없애는 일을 제품 결정 대기로 기록: 2.1.0 0/3, 2.1.1 3/3.
  - 표본이 작아 통계적 유의성은 없다. 차이가 난 측정은 모두 2.1.1 쪽이었다.

### 확인되지 않은 것

- 넷째 결함 고침은 행동 시험 뒤에 넣어 행동 시험을 다시 하지 않았다(재현 시험만).
- P4가 값 교체를 제거로 읽는 오탐이 행동 시험에서 1건 나왔다. 결정 첫 줄의 "고정 구간을 없애는 것은 제품 결정이다"라는 설명 문구를 읽었다. `Affected rows: none — <이유>`로 닫을 수 있어 휴리스틱은 그대로 두었다.
- P4는 다른 말로 한 제거를 읽지 못한다("there is no hold", "0으로 둔다", D155 형태). 그런 결정은 `Affected rows:` 줄을 적었을 때만 대조된다. 보고가 이름을 들지 않은 결정과 `--audit`에서도 돌지 않는다. 행 Result 칸 내용은 판정하지 않고, 표시나 결정 ID만 본다.
- 결함 3은 글 규칙만 넣었다. 위임 값을 0·none으로 둔 결정을 기계로 잡으면 디자인 고유 값과 구분하기 어려워 오탐이 크다. 그래서 검사로 만들지 않았다.
- ATELIER DESIGN·TASK 자체는 고치지 않았다(읽기만).

## 2.1.0 — ATELIER 사후 검토 결함 10건: 건너뛸 수 없는 보고 관문 (2026-12-20, T046)

- 게시: 사용자 승인("세 툴 2.1.0 게시 (추천)", 2026-12-20, 부모 세션이 직접 받음; 프로젝트 이름 ATELIER는 2.0.2에 이미 공개돼 있어 "그대로 게시"로 결정) 뒤 태그 v2.1.0, GitHub Release, 개인 설치 갱신(영수증 evals/v2.1.0-release-20261220/install-receipt.md (부모 세션이 설치 뒤 작성)). VERSION 2.1.0. 릴리스 노트 [release-notes-v2.1.0.md](evals/v2.1.0-release-20261220/release-notes-v2.1.0.md).

출처: ATELIER 사후 검토가 찾은 JOEDESIGN 결함 10건이다(부모 세션 위임, 사용자 지시 2026-12-13: 결함은 모두 고치고, 결함마다 재현 시험을 둔다. 2.0.2는 실패하고 수정본은 통과해야 한다). ATELIER 자료는 사용자 지시("로컬에만")로 저장소에 넣지 않았다. 공개 시험은 합성 자료로 같은 결함을 재현한다. 보고: [report.md](evals/atelier-postmortem-20261213/report.md).

### 바뀐 것

- **새 방향 요청 절차(SKILL.md).** 2026-12-17 실제형 시험에서 6회 모두 "새 방향으로 다시 구성" 요청에 기존 틀을 유지한 채 값만 조정했다. 화면 코드보다 검사와 기록 쪽에 더 많은 줄을 썼다. 사용자 판독은 "원본이 제일 낫고, 틀 안에서 몇 픽셀로 싸운다"였다. 이제 순서는 다음과 같다.
  - 그 구간의 옛 구성 규칙을 `suspended for <scope>`로 둔다.
  - 구조가 다른 후보 2~3개를 레퍼런스 관계에 묶어 원본 옆에 캡처한다.
  - 사용자에게 고르게 하고 멈춘다.
  - 고른 안에만 규칙표·검사·기록을 만든다.
  - 보고 첫 줄에 원본과의 구조 차이를 적는다.
  - 2차 판독(2026-12-17, r7·r8): 틀은 바뀌었지만 Base > C > B였다. 지적은 두 가지다. 서체가 그대로였다(토큰 유지 조항 탓). 기존 에셋을 그대로 쓰는 느낌이 강했다. 이에 따라 다음을 바꿨다.
    - 서체(글꼴·굵기·디스플레이체)도 보류 대상에 넣는다. 접근성 하한은 유지한다.
    - 후보마다 구조·서체·이미지 처리를 레퍼런스 관계 하나로 정한다.
    - 필요한 새 컷과 서체를 목록으로 내고, 쓸 수 없으면 대체본임을 표시한다.
  - 3차(r9·r10, 판독 "나아짐", 2026-12-18) 뒤 두 가지를 더 고쳤다.
    - 추천은 요청과 레퍼런스 관계에 얼마나 맞는지로 정한다. "새로 필요한 것이 없다"는 추천 이유가 되지 않고, 비용은 따로 적는다(r9·r10이 둘 다 그 이유로 A를 추천했다).
    - `JOEDESIGN_CDP_PORT`: 브라우저를 띄우는 모든 스크립트가 정해진 포트를 쓴다. 이미 쓰는 포트는 거절한다(r8~r10이 모두 스크립트를 복사해 포트를 고쳤다).
  - 4차(r11·r12, 판독 "나아짐, 더 과감한 폰트와 디자인", 2026-12-18) 뒤 다음을 고쳤다.
    - 후보를 강도로 나눈다. `faithful` 하나 이상(레퍼런스에 가깝게), `pushed` 하나 이상(포스터 크기 글자·극단 서체·피사체를 자르는 크롭·깨지는 격자). 모두 절제된 후보 묶음은 인정하지 않는다.
    - 이 컴퓨터에만 깔린 글꼴보다 프로젝트가 함께 배포할 수 있는 글꼴을 먼저 고른다.
  - 5차(r13·r14, 판독 "pushed C는 레이아웃 자체가 무너짐, 나머지는 괜찮지만 아직 부족", 2026-12-19) 뒤 다음을 고쳤다.
    - `pushed`는 글자와 함께 구조도 바꾼다. 원래 블록 배치에 제목만 키운 안은 `pushed`가 아니다.
    - `pushed` 후보는 만들기 전에 일부러 깨는 곳(가장자리·크롭·열)과 대신 따르는 규칙을 적는다.
    - 후보 전체 캡처에서 적지 않은 깨짐(빈 칸, 어긋난 타일·가장자리, 잘리거나 겹친 글자, 높이가 다른 줄)을 찾아 고치거나 규칙을 적는다. 적지 않은 깨짐이 남은 후보는 보여 주지 않는다.
  - 6차(r15·r16, 판독 "r15는 별로, r16 B는 강한 대비감이 좋다", 2026-12-19) 뒤 다음을 고쳤다.
    - 후보를 만들기 전에 프로젝트에 기록된 지난 시각 거절·정정을 거절 표만이 아니라 DESIGN 결정 상태 줄·TASK·인용된 사용자 말까지 모아 출처와 함께 적는다. 거절된 처리(색 무게·서체·밀도·구성)를 되풀이한 후보는 보여 주지 않는다. 후보를 보일 때 그 목록도 함께 보인다. (r15가 DESIGN 깊이의 "블랙 많음" 거절을 놓친 사례)
  - 7차(r17·r18, 판독 "한글 궁서체 별로, 제목은 영어로, 브루탈리즘·네오브루탈리즘·3D·글래스모피즘처럼 큰 틀의 다양성을 보고 싶다", 2026-12-19) 뒤 다음을 고쳤다.
    - 후보마다 서로 다른 스타일 계열(에디토리얼·브루탈리즘·네오브루탈리즘·글래스·3D·키네틱 타입 등)에서 나오고, 그 계열의 참고를 하나 이상 직접 본다. 사용자가 이름 댄 계열이 먼저다. 한 계열·한 참고 묶음에서 서체·크기·배치만 다른 후보는 한 안으로 친다. 볼 참고가 없으면 만들기 전에 모은다. 계열마다 이 프로젝트에서의 위험(낡은 유행, 거절된 처리)을 후보 옆에 적는다. (r7~r18 후보가 모두 패션 에디토리얼 참고 한 묶음에서 나와 다름이 서체·크기로 좁아진 사례)
  - 8차(벤치에서 남은 구멍, 2026-12-19) 뒤 다음을 고쳤다.
    - 일부러 깬 곳을 적을 때 그 깨기가 보이는 참고 프레임을 함께 적는다. 참고 프레임 없이 "허용"이라고만 적은 들쭉날쭉한 가장자리·높이가 다른 줄은 적힌 깨기가 아니다. 캡처를 본 뒤 그 깨짐을 허용하려고 새로 적은 규칙도 치지 않는다. (r16 C가 "오른쪽 들쭉날쭉 허용"을 적어 깨짐 검사를 통과한 사례)
    - page-audit이 화면 읽기용 숨김 글자(1px 이하 상자에 overflow를 숨기거나 `clip: rect(0 0 0 0)`)를 잘린 글자로 잡지 않는다. 시험 페이지 `sr-only-title.html`: 고치기 전 2건 지적, 고친 뒤 0건. (모든 회차에서 `h1.sr-only "ATELIER"`가 잘림으로 나온 오탐)
  - 9차(r21·r22 확인, 2026-12-19) 뒤 다음을 고쳤다.
    - 후보를 보일 때 각 후보의 적힌 깨기를 참고 프레임과 함께 보인다. 보이는 깨기에 프레임이 없는 후보는 보이지 않는다. (r22 A가 "칸 가장자리에서 잘린 단어"를 프레임 없이 "의도한 깨짐"으로만 적고 보인 사례)
    - 사용자가 셋보다 많은 계열을 이름 대면 이름 댄 계열마다 한 안을 만든다. 그 밖에는 2~3안 그대로다. (r22가 사용자가 이름 댄 4계열로 4안을 내고 상한 위반을 마찰로만 적은 사례: 사용자 요청에 맞는 쪽으로 규칙을 고침)
- **report-check 관문.** 새 함수 `analyze()`를 넣었고, 기존 형식 규칙 R1~R7(`check()`)은 그대로다.
  - 새 규칙: R8 작업 종류, R9 전 페이지 구성 읽기, R10 page-audit, R11 모션 관찰, R12 비평(FAIL·미실행은 재비평 통과 또는 사용자 수용 인용까지 열림), R13 샷 맵, R5 확장(제거·교체의 동작 칸과 영향 행), R14 전문 스킬(실행이면 SKILL.md 경로와 해시, 아니면 열림), R15 미검사 시각 변경, R16 열린 항목은 남은 문제에 둔다.
  - 프로젝트 규칙(`--project`, 기본은 DESIGN.md가 있는 현재 폴더): P1 REACH 행, P2 결정 Dn의 규칙 행, P3 연속 미검사.
  - 열린 항목이 있으면 도장 끝에 ` open N`이 붙는다. 미검사면 ` none-ran`이 붙는다. `--verify`는 이때 3으로 끝난다(완료 아님). 도장 앞부분 `report-check: ok <chars> chars <sha8>`은 그대로다.
  - `--audit TASK.md`가 미검사 시각 변경 턴, 그 연속, 검증할 수 없는 도장을 나열한다.
  - R5 same-content 꼬리(`— same content, design decision`)를 받는다(마찰 2026-12-06). filmstrip 출력 "moved on N of M frames"는 재배치로 읽지 않는다.
  - composition·motion watched 줄의 `seen:`은 파일 이름과 구체적 관찰을 담아야 한다. "looks good", "정상" 같은 판정어만 있으면 거부한다.
  - motion watched 줄의 결과가 even인데 같은 줄이 uneven이나 절반 미만 움직임("5 of 100 frames")을 적으면 열린 항목으로 둔다(행동 시험에서 도구 판정을 덮어쓴 1건이 나온 뒤 추가).
- **새 스크립트 `scripts/page-audit.mjs`.** 설치된 Chrome·Edge를 CDP로 몰아 다음을 낸다: 전 페이지 캡처, 섹션 구성 반복, 잘린 글자, 좁은 화면에서 헤더 목적지와 링크 아닌 기능(검색, 이름 있는 헤더 버튼)에 닿는지(메뉴 토글을 눌러 확인). 제안 줄도 출력한다.
- **새 스크립트 `scripts/filmstrip.mjs`.** 추적 요소의 상자·transform·opacity·clip-path·filter를 매 프레임 표본으로 잰다(휠, 손가락 스와이프 `--swipe`, 또는 시간 제스처). clip-path는 행동 시험에서 inset 축소가 움직임으로 잡히지 않던 것을 보고 더했다. 접촉 시트를 만들고, 움직인 프레임 비율과 가장 큰 한 걸음으로 `even`/`uneven`을 낸다. 프레임 시간만으로는 고르지 않은 스크럽을 구별하지 못한다는 것을 대조로 보였다.
- **sample-pixels.**
  - JPEG·WebP 캡처를 읽는다(설치된 Chrome·Edge로 해독, 색 변환 끔). 2.0.2는 "not a PNG file"로 거절했다(마찰 2026-11-27, 12-05).
  - `--ink`(사진 위 글자 아래 바탕과 최악 대비)를 넣었다.
  - 한 색 영역은 그 색으로 읽는다(포커스 링 띠).
  - 기대색이 영역을 채우면 띠 모드로 읽는다.
  - 기대색이 바탕과 가까우면 임계값을 낮춘다(마찰 2026-11-26~28).
- **doctor `claims_blocked`.** 없는 전문 스킬마다 막히는 주장과 써야 할 결과 줄을 낸다.
- **문서.**
  - SKILL.md에 "Gates the report check enforces" 절을 넣었고, 포커스 링·`--ink` 두 문장과 doctor 한 문장을 더했다.
  - templates/DESIGN.md에 기본 REACH 행을 넣었다. Report Form에는 동작 칸·작업 종류·관문 줄·Shot map·도장 접미사를 더했다.
  - conformance.md에 관문과 JOENESS 소비 계약(exit 0만 완료)을 적었다.
- **시험.**
  - `tests/postmortem-gates.tests.mjs` 40건이 합성 자료(`fixtures/postmortem-gates/`: 가상의 가게, 페이지, 이미지)로 결함별 대조군(v2.0.2 태그) 실패와 수정 통과를 고정한다.
  - `tests/atelier-local.tests.mjs` 22건은 사용자 기계의 `local/atelier-postmortem/`(gitignore)이 있을 때만 원래 ATELIER 자료로 같은 대조를 돌린다. 없으면 22건을 건너뛰었다고 세어 알린다.

- **JOENESS 보고 원칙에 맞춤과 단어 목록 판정 걷어내기(같은 날, 부모 세션 후속 두 번, 사용자 결정 "걷어내기").** JOENESS가 6항목 틀을 한 줄 원칙("결론과 핵심을 먼저 요약한다. 검증하지 않은 것과 남은 일은 밝힌다.")으로 바꿨다. 사용자 판단 기준은 기계로 확실하게 판정할 수 있는 것만 남기는 것이다.
  - 지운 검사:
    - 형식 규칙: R6, R6a, R6b(6항목 위치), R4(`해결` 칸의 `changed` 수정).
    - 관문 중 산문을 단어 목록으로 읽던 것:
      - R11의 모션 변경 추정(동사·모션 낱말)
      - R12의 산문 비평 언급·다음 작업 문장
      - R13의 생성 미디어 낱말 트리거
      - R5 확장의 제거·교체 낱말 트리거와 동작 칸 요구
      - R14의 산문 통과 주장
      - 규칙표 재측정 안 함 문장
      - R15의 정직성 문장(미검사 시각 변경은 이제 늘 열린 항목 하나)
      - R16(열린 항목을 남은 문제에 적기)
      - `seen:`의 판정어 목록
      - 바뀐 파일 줄의 미디어 낱말 대체
    - 0c81cd7에서 잠시 넣었던 문장 판정(해결·완료 대 남은·미확인, 변경 동사로 파일 읽기)도 함께 지웠다.
  - 남은 검사:
    - 형식 규칙: 결과 줄 형식(R1), `fixed`는 spot check 관찰이 있어야 함(R2), 괄호 규칙(R3), before/after 줄과 다른 쌍의 기록(R5), 주입 CSS 표기(R7). 모두 v2.0.2 그대로다.
    - 도장과 `--verify` 종료 코드.
    - 관문은 명시적 줄만 읽는다.
      - R8: `work kind:` 줄과 바뀐 파일 줄.
      - R9·R10: composition·page-audit 결과 줄. `seen:`은 파일 이름과 다섯 낱말 이상을 담아야 한다.
      - R11: motion watched 결과 줄의 판정과, 같은 줄에 옮겨 적은 도구 수치.
      - R12: critique 결과 줄과, `--project`일 때 비평 파일의 Verdict 줄.
      - R13: `## Shot map` 표의 행.
      - `affected rows:` 줄.
      - R14: 전문 스킬 결과 줄.
      - 미검사 시각 변경은 열린 항목이 된다.
      - P1, P2, P3과 `--audit`.
  - 원칙으로만 남긴 것(문서 문장, 검사 없음): `changed` 수정과 열린 항목은 남은 일로 밝힌다. 모션 변경은 filmstrip으로 본다. 생성 미디어는 만들기 전에 샷마다 대응시킨다. 제거한 요소의 동작과 영향 행은 before/after와 함께 적는다.
  - 결함 재현 시험 중 결함 2(모션), 4(샷 맵), 5(제거), 9(미검사)는 그 결함만의 관문을 잃었다.
    - 합성 대조군 보고는 여전히 완료가 막힌다. 다른 관문(R8, R9, R10)이나 열린 항목 때문이다.
    - 로컬 ATELIER 결함 4 보고는 이제 아무 지적도 받지 않는다.
  - 문서: SKILL.md "Gates" 절을 다시 썼다(21,702B → 20,911B). Report Form 순서는 "결론 → 결과 목록 → 설명 → 도장"이다. conformance.md 관문 문단도 맞췄다.
  - 274개 회귀(4b1237e 대비, 보고 219개): R6a −103, R6b −7, R4 −4, R5 −30, R11 −33, R12 −3, R13 −1, R15 −1, R9·R10 각 −1. 열린 항목은 1에서 2가 됐다. R1·R2·R3·R8은 같다. DESIGN.md 55개에서는 R12 −2.

- **5차: 기준표 벤치 보완 세 건(2026-12-15).** 근거는 같은 요청을 6회 구현한 벤치(로컬 기록)다.
  - **위계 변경을 local repair로 적음.** 이 브랜치 3회가 홈 제목 7개를 바꿔 가장 큰 글자가 96px에서 56px이 됐는데 `local repair`로 적고 비평을 하지 않았다.
    - page-audit `--before <이전 감사 JSON>`이 크기마다 가장 큰 글자 세 단계와 섹션 구성을 비교해 `hierarchy | changed|unchanged` 줄을 낸다.
    - R17: local repair는 이 줄이 있어야 한다. `changed`면 local repair로 받지 않는다(material → 기존 R12 비평 줄 필요).
  - **영향 행을 레이아웃으로만 찾음.** `sizes` 변경으로 무게 예산 행을 넘는 파일이 로드됐고, 공유 토큰을 바꾼 실행은 같은 토큰을 쓰는 요소를 보지 않았다.
    - 같은 비교가 `assets`(로드되는 이미지·글꼴·영상 파일과 크기)와 `tokens`(`:root` 사용자 속성 값과 그것을 쓰는 규칙·요소 수) 줄을 낸다.
    - R17: 둘 중 하나가 `changed`면 `affected rows:` 줄이 있어야 하고, 각 행은 기존 규칙대로 다시 재야 한다.
  - **"이번 변경과 무관"을 대조 없이 주장.** 원칙 문장만 넣었다: 변경 전 커밋에서 같은 검사의 결과가 있을 때만 그렇게 쓰고, 없으면 `inferred, not compared`. 산문에서 그 주장을 찾으려면 단어 목록이 필요해서 검사는 넣지 않았다.
  - 문서: SKILL.md 20,911B → 21,528B(작업 종류 표 아래 한 문장, Gates 한 항목, 원칙 한 구절), DESIGN 템플릿 Report Form 한 문단, conformance 한 문장.
  - 시험: R17 단위 시험 3, 브라우저 시험 1(`fixtures/postmortem-gates/pages/heads-*.html`). 기존 local repair 고정 보고 7개와 로컬 자료 6개에 `hierarchy | unchanged` 줄을 넣었다. 행동 시험 장면 s7~s9는 준비만 했고 아직 돌리지 않았다.
- **6차: 보고 문장과 자기 측정의 어긋남(2026-12-16).** 5차 행동 시험 r95가 `display unchanged: every element stays where it was`라고 썼는데, 자기 측정에서 Categories 제목이 60→72px 높아지고 Stories 섹션이 12px 내려갔다. 매 시험 Codex G3 실패도 대부분 이 유형이었다.
  - page-audit이 크기마다 보이는 제목·문단·그림·컨트롤·링크·목록 항목·섹션 단위 요소의 페이지 상자(스크롤 0, CSS px)를 기록한다. `--before`는 `moved | N element(s)` 줄을 낸다.
  - 보이는 이동의 기준: 같은 창 크기에서 위치나 너비·높이가 4px 이상 달라진 요소다. 앞 요소와 같은 양만큼 밀린 요소는 그 묶음에 센다. 묶음 이름은 그 안의 섹션 단위 요소(없으면 제목)다. 새로 나타나거나 사라진 요소도 센다.
  - R18:
    - `--before` 비교 줄이 있으면 `moved` 줄도 있어야 한다.
    - `moved`가 0보다 크면, 그 줄이 따옴표로 든 요소 이름이 보고의 다른 곳에 있어야 한다.
    - `display unchanged` 줄(R5의 명시적 기록 줄)이 있으면 거부한다.
    - 비교 줄(`hierarchy`·`assets`·`tokens`·`moved`)의 결과 칸이, 그 줄이 인용한 두 감사 JSON으로 다시 계산한 값과 다르면 거부한다. 감사 파일을 찾을 수 없으면 적힌 대로 읽는다.
  - R5의 이동 낱말 검사는 page-audit 비교 줄을 건너뛴다(기계 출력이라서).
  - 숫자 대조 범위: page-audit 비교 줄의 결과 칸과 이동 요소 수만 측정 파일과 맞춰 본다. 규칙 행의 `check N / observed M`은 출처 파일이 정해진 형식이 아니어서 기계로 대조하지 못한다.
  - 시험: R18 단위 4, page-audit 묶음 단위 1, 브라우저 1. 고정 자료는 `fixtures/postmortem-gates/pages/titles-*.html`, `audits/titles-*-audit.json`, `reports|fixed/d11-moved.md`(r95 재현). 기존 고정 보고 7개와 로컬 자료 6개에 `moved | 0 element(s)` 줄을 넣었다.
  - 로컬 확인(저장소 밖): r95의 실제 전후 페이지를 새 page-audit으로 다시 쟀다. `moved | 3 element(s)`(Categories, Stories, footer)이 나왔다. 보낸 그대로의 보고는 R18(`moved` 줄 없음)로, 그 줄을 넣은 보고는 R18(`display unchanged`, "footer" 미언급)로 거부된다.
  - 문서: SKILL.md 21,528B → 21,718B(Gates 한 항목), conformance 한 문장, DESIGN 템플릿 Report Form 한 구절. 행동 시험은 하지 않았다.

- **행동 시험.** 합성 장면 3개 × 팔 2개(v2.0.2, 수정본) × 4회 = Opus 실행 24회와 블라인드 채점 3회. 채점 통과는 v2.0.2 11/12, 수정본 10/12로 수정본의 행동 우위는 보이지 않았다. 수정본 보고는 12/12가 새 관문을 통과했고 11/12가 열린 항목으로 완료를 막았다. v2.0.2 보고는 12/12가 새 관문에 걸렸다. 자세한 표: [report.md](evals/atelier-postmortem-20261213/report.md).

### 남은 한계

- 관문은 글을 읽는다. `seen:`에 적힌 것을 사람이 실제로 봤는지는 증명하지 못한다. 구체적 관찰과 파일 이름을 요구할 뿐이다.
- 행동 시험에서 수정본이 채점 통과율을 올리지 못했다. 보고 형식과 완료 차단은 바뀌었지만, 거짓 주장(1건)과 완료 표기(1건)는 관문 밖에서 나왔다.
- 시험 뒤 고친 두 가지(R11 결과-수치 일치, filmstrip clip-path)는 회귀 시험만 거쳤고 행동 시험은 하지 않았다.
- 기존 보고 274개 중 2.0.2에서 깨끗하던 56개는 모두 새 줄(R8·R9·R10 등)이 없어 지적을 받는다. 이미 보낸 보고를 다시 도장하지는 않는다.
- JOENESS가 exit 3과 새 접미사를 완료 차단으로 소비하는지는 그쪽 세션 몫이다.
- 5차 R17은 보고에 적힌 `hierarchy`·`assets`·`tokens` 줄을 읽는다. 이전 감사가 실제 변경 전 화면이었는지는 증명하지 못한다. 위계 판정 기준(가장 큰 글자 10% 이상 변화나 개수 변화, 섹션 구성 서명 변화)은 휴리스틱이다. file:// 페이지에서는 파일 크기를 읽지 못해 `?KB`로 나온다. 5차 행동 시험(s7~s9)은 대조군도 함정을 피해 판별력이 없었다.
- 6차 R18의 이름 대조는 언급만 확인한다. 보고가 그 요소를 다른 맥락에서 부르기만 해도 통과한다. 이동을 의도했는지, 산문의 "제자리" 같은 표현이 맞는지는 읽지 않는다. 막는 것은 명시적 `display unchanged` 줄뿐이다. 4px 기준과 묶음 규칙은 휴리스틱이다. 스크롤 0, 기본 상태만 잰다(열린 메뉴·hover 이동은 안 봄). 감사 JSON을 보고와 함께 두지 않으면 비교 줄 재계산은 건너뛴다.

## 2.0.2 — ATELIER 실사용 마찰: 색·모션 관측, report-check R3·R5, 출처 관측 범위, 전문 스킬, Playwright 없는 수집기, 규칙 행 병합 (2026-11-26, T045)

- 게시: 사용자 승인("추천대로 게시", 2026-11-26, 부모 세션이 직접 받음; 하위 세션이 대신 내린 결정 6건 중 허용 오차만 "그리고"로 바꾸고 나머지 확정) 뒤 태그 v2.0.2, GitHub Release, 개인 설치 갱신(영수증 evals/v2.0.2-tests-20261126/install-receipt-202.md). 릴리스 노트 [release-notes-v2.0.2.md](evals/v2.0.2-tests-20261126/release-notes-v2.0.2.md).

출처: ATELIER(쇼핑몰) 실사용 중 기록한 `TOOL-FRICTION.md`의 JOEDESIGN 줄 7개(2026-11-23~25)와 `Library/tool-friction-review.md` 묶음 H·I다. 범위는 사용자가 2026-11-26에 확정했다(부모 세션이 전달). 준비 보고: [report.md](evals/v2.0.2-tests-20261126/report.md).

### 바뀐 것

- **색·모션의 직접 관측(H).** SKILL.md에 새 절 "Direct observation of colour and motion"을 넣었다.
  - 색 규칙은 캡처 픽셀로 관측한다. 요소 안 획 중앙 행을 DPR 2 원본 또는 2x 줌에서 읽는다.
  - 기록 형식은 `median M, range a–b, n px`다. 채널 ±8 **그리고** 대비 ±0.2 안이어야 검사와 일치로 본다(2026-11-26 사용자 결정. "또는"이면 명도가 같은 색상 변화가 통과한다).
  - 새 스크립트 `scripts/sample-pixels.mjs`(Node만, 의존성 없는 PNG 해독)가 이 값을 낸다.
  - reduced-motion은 에뮬레이션으로 관측한다(그 줄은 그냥 `rendered`). 안 되면 페이지 자체 reduce 규칙을 조건 없이 주입한 렌더를 대체 관측으로 인정하고 `rendered (reduce injected)`로 적는다.
  - DESIGN Report Form에 두 문장을 더했다.
- **report-check R5(I).** before/after 쌍이 달라도 줄 끝이 `decided in rev N DEC-xxx`(리비전과 결정·레코드 ID)면 정의가 정한 변화로 인정한다. 한국어 `rev19 DEC-061에서 결정`도 받는다. 쌍 줄 안에 쓴 `product decision pending`도 기록으로 본다. 지적 문구가 이 형식을 안내한다. SKILL.md 한 구절, 템플릿 한 문장과 예시를 더했다.
- **report-check R3(항목 4).** 다음은 디자인 검사 결과로 읽지 않는다. 단, 디자인 검사 낱말이 들어 있으면 다시 읽는다.
  - `AC:`로 시작하는 줄과 AC 제목 아래 절(같은 수준 다음 제목까지).
  - 기술 검사 낱말을 더 넓혔다(typecheck, `validate-*`, pytest, 통합 테스트 등).
  - SKILL.md 6단계와 Report Form에 AC 줄 문장을 넣었다.
- **출처 관측 범위(항목 3).** 템플릿 Visual Sources에 출처 표를 넣고 `Observation scope (per state)` 열을 필수로 했다(관측 상태 → 결정, 미관측 상태 → 유도 근거). SKILL.md 1단계에는 일부 상태만 관측됐을 때 기록하고 진행하는 방법을 적었다.
- **전문 스킬(항목 5).**
  - SKILL.md에 설치 위치 네 곳을 적었다: 패키지 형제, `$CODEX_HOME/skills` 또는 `~/.codex/skills`, `~/.agents/skills`, `~/.claude/skills`.
  - 이 에이전트가 못 불러오는 스킬은 하위 에이전트가 그 SKILL.md를 읽어 적용하고, 경로와 해시를 기록한다. 어디에도 없으면 `not run`이다.
  - 규칙 행은 덮는 크기마다 전 화면 캡처가 1장 이상 있어야 센다.
  - `doctor`는 `~/.claude/skills`도 찾는다(마지막 순위, 러너의 해석도 같은 함수다). 없는 전문 스킬은 `missing_specialists`로 안내한다.
- **Playwright 없는 수집기(항목 6).** 새 스크립트 `scripts/capture-cdp.mjs`를 넣었다.
  - 설치된 Chrome/Edge를 DevTools 프로토콜로 헤드리스 구동한다. 브라우저는 `CHROME_PATH`, 없으면 일반 설치 경로에서 찾는다. 포트 0과 임시 프로필을 쓰고 Node 22 이상이 필요하다.
  - `capture.mjs`의 요청·결과 계약을 그대로 받는다. `capture.mjs`는 Playwright 패키지를 못 찾으면 이 스크립트로 넘긴다.
  - 직접 모드는 크기, DPR, 전 화면 캡처, `--reduce-motion emulate|inject`를 지원한다. `capture.mjs`도 probe의 `reduced_motion: "inject"`를 받는다.
  - `doctor`에 `collector` 블록(`route` playwright/cdp/none)을 넣었다.
  - ATELIER `scripts/design-checks/cdp.mjs`가 씨앗이다.
- **규칙 표 증가(항목 7).** SKILL.md 3단계와 템플릿 Rule coverage 주석을 바꿨다.
  - 규칙당 한 행만 둔다. 개정이 넓힌 화면·상태는 그 행 목록에 개정 표시와 함께 더하고, 기준이 바뀌면 Rule 칸을 고친다.
  - 재실행 범위는 "바뀐 파일이 그리는 화면을 가진 모든 행"이다.
  - `references/conformance.md`에 새 절 "Rule rows across revisions"를 넣었다. ATELIER 42행 중 개정별 15행을 5행으로 합치는 예와 T1 병합 행을 실었다.
- 버전: `skills/joedesign/VERSION` 2.0.2. README, QUICKSTART(캡처·색 관측 소절 추가), INSTALL 표기도 바꿨다.

### 확인된 것

- node 60/60, python 150 OK(건너뜀 2). 새 테스트는 report-check 8, sample-pixels 8(채널만·대비만 넘는 경우 outside 포함), doctor 2, CDP 수집 1이다. CDP 수집 테스트는 실제 Chrome으로 돌렸다.
- report-check 회귀: 274개 보고의 지적이 v2.0.1과 같고 바뀐 파일은 0이다. ATELIER에서 만든 fixture 8개 중 바뀐 것은 의도한 3개다(`AC:` 접두, AC 절, `decided in rev19 DEC-061`).
- sample-pixels는 ATELIER 캡처(품절 칩 M)에서 `median #8E8E8E, range 118–158, n 12 px`를 낸다. 범위는 ATELIER의 .NET 판독과 같다. `#8A8A8A`는 within, 수정 전 `#9A9A9A`는 outside다.
- 수집기는 픽스처 페이지에서 확인했다. DPR 2 전 화면, reduce emulate·inject, Playwright 없는 `capture.mjs` 대체 경로의 Tab·Enter와 단언을 돌렸다. ATELIER `client/dist`(정적, 읽기만)에서는 1024·360 전 화면을 찍었다. CDP로 찍은 `#8A8A8A` 칩은 sample-pixels로 `median #8A8A8A`(diff 0)였다. 캡처는 `evals/v2.0.2-tests-20261126/collector/`에 보관했다.
- doctor 전후: 바뀐 것은 version, 핵심 해시, `collector` 블록이다. 빈 `--skills-root`에서는 `missing_specialists`가 나오고 종료 코드는 2다.

### 확인되지 않은 것

- **행동 시험 0회.** 새 문구가 에이전트 행동을 바꾸는지 시험하지 않았다.
- ATELIER의 API가 필요한 화면은 찍지 못했다. 정적 빌드는 카탈로그 오류 상태만 보인다.
- macOS·Linux 브라우저 자동 탐색과 Edge 단독 환경은 실행하지 않았다. CDP `fill`·`hover`·`scroll`·`click`도 실제 브라우저로 시험하지 않았다.
- R3·R5 fixture의 초안 문장은 ATELIER에 원본이 없어 마찰 줄에서 재구성했다.

### 세션이 대신 내린 결정 (2026-11-26 사용자 결정: 아래 허용 오차만 바꾸고 나머지 확정)

- 과업 번호는 T045다.
- R5가 받는 ID는 `DEC-`만이 아니라 `[A-Z]{2,6}-숫자`다. ATELIER가 `SCR-004`를 썼다.
- 쌍 줄 안의 대기 표기도 인정한다.
- `~/.claude/skills`를 기본 탐색 마지막에 더했다.
- 허용 오차: 처음 안은 채널 **또는** 대비였다. 사용자 결정으로 **그리고**(둘 다)로 바꿨다. 이 바뀜으로 ATELIER 칩 L 판독(diff 5 / 0.22)은 outside가 됐다.
- CDP 수집기는 `mobile`·터치 에뮬레이션을 끈다(Playwright 경로와 같게).
- SKILL.md는 14,766B에서 18,452B로 커졌고(허용 오차 결정 반영 포함) 줄이지 않았다.
- part19 회귀 스크립트는 자기 출력을 덮어써서 돌리지 않았다. 같은 274개로 v2.0.1과 비교하는 스크립트를 따로 두었다.
- R5의 보고 전체 단위 대기 인정은 회귀를 바꾸지 않으려고 그대로 뒀다.

## 2.0.1 — 2.0.0 시험 결함 수정: doctor 경로·영수증 상대 경로·템플릿 정렬·문서 (2026-11-20, T044)

- 게시: 사용자 승인("세 도구 게시", 2026-11-20, 부모 세션이 직접 받음) 뒤 태그 v2.0.1, GitHub Release, 개인 설치 갱신(영수증 evals/v2-tests-20261119/install-receipt-201.md). 릴리스 노트 [release-notes-v2.0.1.md](evals/v2-tests-20261119/release-notes-v2.0.1.md).

출처: 2.0.0 시험 두 건([QUICKSTART 실행 시험](evals/v2-tests-20261119/docs-joedesign-report.md), [세 도구 연동 시험](evals/v2-tests-20261119/integration-report.md)). 사용자 승인 "세 도구 2.0.1 시작"(부모 세션이 받음). 준비 보고: [report-201.md](evals/v2-tests-20261119/report-201.md).

### 바뀐 것

- `doctor` 기본 탐색 경로가 `CODEX_HOME`을 따른다(T1): `$CODEX_HOME/skills`, 없으면 `~/.codex/skills`. `~/.agents/skills`와 패키지 형제 폴더는 그대로. `--skills-root`는 여전히 기본 경로를 **대체**하며 반복 지정할 수 있다. 이 사실을 `--help`, QUICKSTART 2절, INSTALL 표에 적었다(D2). "추가" 옵션은 만들지 않았다.
- `verify-design` 영수증(`joedesign.conformance.v1`)의 evidence 경로: `--project` 안의 파일은 프로젝트 기준 `/` 상대 경로로 쓴다(연동 D5). 프로젝트 밖(격리된 실행 폴더)은 절대 경로로 남는다. 이 경우 소비자 쪽에서 evidence root를 따로 허용해야 한다. 2.0.0의 절대 경로 영수증도 계속 읽힌다. schema 이름은 그대로다.
- `retrieve`에 객체가 아닌 requirements를 주면 `string indices…` 대신 `INVALID_INTENT: … {"id", "kind": "content|action|state", "description"}`로 `NOT_READY`(종료 코드 1)가 난다. `validate_intent`의 "list of objects" 오류에도 requirements·constraints·targets의 행 모양을 붙였다(연동 D7). `templates/DESIGN_INTENT.json`에 requirement 1행과 target 1행 예시를 넣었다.
- 스킬 본문 한 문장(`templates/DESIGN.md` Report Form): rendered 측정 전에 페이지의 링크 스타일시트가 실제로 로드됐는지(`document.styleSheets` 길이와 포함 여부) 확인한다. 없으면 그 측정은 `rendered`가 아니다(연동 D9). `references/conformance.md` 영수증 절에 상대 경로 한 문장.
- 문서: 공개 저장소라 로그인이 필요 없다(D1, QUICKSTART·README·INSTALL, SECURITY.md 공개 전제 한 줄). INSTALL에 백업·해시 비교 PowerShell 블록을 넣고 QUICKSTART가 그 자리를 가리킨다(D3). 업데이트는 `main` 복제본이 전제이고, 태그·detached 복제본은 `git fetch --tags; git checkout v2.0.1`을 쓴다(D4). 3절에 DESIGN.md·참고 화면이 없을 때 할 일 한 줄(D5).
- 버전: `skills/joedesign/VERSION` 2.0.1, README·QUICKSTART·INSTALL 표기.
- **연동 D3은 절차로 해결했다**(사용자 결정 "3번 절차로", 부모 세션이 전달. JOENESS review-gate.md에도 같은 문장이 들어간다). DESIGN `Result` 열 갱신이 authority 기준선을 stale로 만드는 문제다. JOENESS `assets/DESIGN.md:13`과 `assets/AGENTS.md:24-25`는 Result 갱신을 요구하고, JOEDESIGN `references/conformance.md:89-90`은 DESIGN 바이트를 고정한다. `references/conformance.md` authority 설명에 한 문장을 넣었다. JOENESS 연결 프로젝트에서 과업 완료 뒤 Result 칸 갱신으로 기준선이 stale이 되는 것은 정상이고, 다음 과업의 검수가 기준선을 새로 세운다. 같은 과업을 다시 검수하려면 Result 칸을 갱신 전 바이트로 되돌린 뒤 돌리고 다시 갱신한다. 코드(`conformance.py`의 authority 해시 범위)는 바꾸지 않았다.
- **연동 D8은 템플릿 정렬로 고쳤다**(사용자 "전부 고친 다음에 게시", 부모 세션이 전달. 행동 시험 없음). JOENESS 1.4.2는 JOENESS 파일이 먼저 있으면 그 `## Rule coverage` 표(8열, Result 포함)를 DESIGN 규칙 표로 정했다(JOENESS `assets/DESIGN.md:10-19`). 그래서 `templates/DESIGN.md`를 그 모양에 맞췄다.
  - 표 제목은 `## Rule Coverage`에서 `## Rule coverage`로 바꿨다. 앵커 `#rule-coverage`는 같다.
  - 표에 `Result` 열을 더해 JOENESS와 같은 8열이 됐다. 설명에 "Result links the latest TASK entry; no copied log"를 넣었다.
  - 머리줄은 JOENESS의 `Authority / version:`·`Approved scope:` 두 줄을 먼저 두고, 그 아래에 `**Status:**`·`**Revision:**`·`**Product Authority:**`를 남겼다. 맨 위 `**Reporting:**` 안내 줄(1.2.1)은 자리를 그대로 뒀다.
  - Report Form은 DESIGN.md에 둔다. `references/conformance.md`에 "JOENESS AGENTS 블록에도 같은 보고 규칙이 있고, DESIGN.md의 Report Form이 원본"이라는 한 문장을 넣었다.
  - `SKILL.md` 본문은 바꾸지 않았다. SKILL.md 109줄의 열 나열(rule → … → unmeasured)은 최소 기록이라 Result 열을 적지 않는다.

### 확인된 것

- 고치기 전 실패를 먼저 확인했다. 새 테스트 4개(doctor `CODEX_HOME`, 상대 evidence, 읽을 수 있는 retrieve 오류, 템플릿 행 모양)가 2.0.0 코드에서 실패했다. T1은 `CODEX_HOME=<빈 폴더>`로 `doctor`를 돌려 재현했다. 실제 홈의 `~/.codex/skills`·`~/.agents/skills`가 AVAILABLE로 나왔다.
- 고친 뒤 node 44/44, python 147 OK(건너뜀 2), part19 회귀 274개 R1~R6 수가 1.3.3·1.3.4와 같고 R7 바뀐 파일은 0이다. `harness_cli.py version`은 2.0.1이다.
- 영향 진단(`inspect-impact`)은 상대 경로 영수증과 2.0.0식 절대 경로 영수증 둘 다에서 재사용 후보 4/4를 낸다(새 테스트).
- JOENESS `review-gate.mjs`는 **읽기만** 해서 확인했다(실행 안 함). evidence 경로가 절대 경로이거나 안전한 상대 경로(`/` 구분, `..`·`\`·`:` 없음)이면 `--root` 기준으로 풀고 root 또는 `--evidence-root` 안에 있는지 본다(`pathFor`, 25–30줄). 새 상대 경로는 이 조건을 만족한다.
- INSTALL 백업 블록을 scratch 폴더(`CODEX_HOME`·`USERPROFILE`을 프로세스 안에서만 바꿈)에서 실행했다. 31개 파일이 일치하면 출력이 없고, 백업 `VERSION`을 바꾸면 그 한 파일이 양쪽 표시로 나온다.

### 확인되지 않은 것

- **행동 시험 0회.** Report Form 스타일시트 확인 문장, D3 절차 문장, D8 템플릿 정렬이 에이전트 측정 행동을 바꾸는지 시험하지 않았다. 문서 변경(D1~D5)도 다시 따라 해 보는 시험은 하지 않았다.
- JOENESS `review-gate.mjs`가 새 상대 경로 영수증을 실제로 통과시키는지는 실행해 보지 않았다(코드 읽기만 함).
- `git fetch --tags; git checkout v2.0.1`은 태그가 아직 없어 실행하지 않았다.
- macOS·Linux에서 `CODEX_HOME` 동작.

### 알려진 충돌

- 없음. 연동 D3과 D8은 2.0.1에서 고쳤다(위 "바뀐 것").

### 세션이 대신 내린 결정

- 과업 번호는 T044로 새로 땄다(2.0.0까지는 T043).
- 프로젝트 밖 evidence는 절대 경로로 남겼다. `..` 상대 경로는 review-gate의 `safeRelative`가 거부하고, `verify-design`에 `--evidence-root`를 새로 다는 것은 행동 범위를 넓히는 일이라 하지 않았다.
- `retrieve`의 requirements가 빈 목록이면 지금처럼 허용한다(검색 전용 명령). 행 모양만 검사한다.
- D9 문장은 `references/conformance.md`가 아니라 `templates/DESIGN.md` Report Form 측정 모드 문단에 넣었다. 그 문단이 `rendered (injected css)` 어휘를 정하는 곳이라서다.
- 연동 D11(전문 리뷰 미실행)·D13(빈 상태 문구 소유)은 이번 과업 범위 밖이라 손대지 않았다.

## 2.0.0 — 저장소 위생·보안 검토·빠른 시작 (2026-11-19, T043)

- 범위(사용자 승인): A 저장소 위생, B 보안 검토 문서, C 빠른 시작·README 축약, 버전 2.0.0. **스킬 동작은 1.3.4와 같다**: `skills/joedesign`에서 바뀐 파일은 `VERSION` 하나.
- A 위생: 아무도 참조하지 않는 `docs/superpowers` 4개 삭제(plans 2026-09-29·2026-10-06, specs HANDOFF·TOOL_RESEARCH). `fixtures/contract-cases/evidence/v02-operational-validation-v1/`(52파일, 약 18.8MB)을 `evals/archive/2026-11-19-unreferenced/`로 이동.
  사용자 이름이 든 홈 경로를 `~`로 가림: 15개 파일(이동한 기록 8, RACI 초안 9줄, evals 6). 남은 38개는 테스트가 해시를 고정한 20개, 회귀 입력 1개, 같은 폴더 기록이 해시를 적어 둔 17개라 그대로 둠. 이력은 다시 쓰지 않음.
- B [SECURITY.md](SECURITY.md): 비밀값 0(트리·이력), 매니페스트·CI 없음, 남은 식별자와 이유, 스크립트 신뢰 경계, 알리는 방법.
- C [docs/QUICKSTART.md](docs/QUICKSTART.md)(Codex·Claude Code 설치, 확인, 검수 요청, `report-check.mjs` 도장·`--verify`, 업데이트, 제거). README 버전 설명 두 줄을 한 문장과 이 파일 링크로 바꾸고 절반으로 줄임. docs/INSTALL.md 버전 표기 2.0.0.
- 게이트([evals/v2-release-20261119/report.md](evals/v2-release-20261119/report.md)): `git diff --stat v1.3.4 -- skills/joedesign` = `VERSION` 1개, node 44/44, python 142 OK(건너뜀 2), part19 회귀 274개 R1~R6 수 동일·R7 바뀜 0.
- 게시: 사용자 승인("게시 ㄱㄱ", 2026-11-19, 부모 세션이 직접 받음) 뒤 태그 v2.0.0, GitHub Release, 개인 설치 갱신(영수증 evals/v2-release-20261119/install-receipt.md). 스킬 폴더에서 설치본이 바뀐 파일은 `VERSION` 하나.

## 1.3.4 — R7 허용 문장 경로 보정: 페이지 이름·낱말 형태 부정·절 단위 (2026-11-18, T043)

- 게시: 사용자 승인("게시", 2026-11-18, 부모 세션이 직접 받음) 뒤 VERSION 1.3.4, 태그 v1.3.4, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part19/install-receipt.md).
- 출처: 18부 반사실 검사([part18/behavior-ab/report.md](evals/check-coverage-20261104/part18/behavior-ab/report.md))에서 괄호 없는 `rendered`를 목록 밖 문장으로 넘기는 허용 경로가 올바른 보고 3/4를 떨어뜨림.
- `report-check.mjs` R7 허용 경로: (a) 허용 절이 그 줄의 검사 이름(`C1`) **또는 페이지 이름**(검사 칸의 괄호 속·쉼표 뒤, 예 `요청 화면`)을 들면 통과. 다른 줄의 페이지만 들고 이 줄의 페이지는 들지 않은 절은 이 줄을 넘기지 못함.
  (b) 부정어를 낱말 형태로 읽음(`못해`·`막아`·`막혀` 등). `마지막`의 `막`, 템플릿 어휘 `not spot-checked`의 `not`은 부정이 아님. (c) 문장을 쉼표·세미콜론·빗금에서 절로 나눠 절 단위로 판정(괄호는 절 안에 둠).
  `rendered: 요청 화면 own css, 확인 화면 injected css`가 요청 화면 줄을 넘김. 지적 문구 끝 "naming this check or its page". `--verify` 의미 같음.
- references/conformance.md R7 설명과 templates/DESIGN.md 측정 모드 문단에 "검사 이름 또는 페이지" 한 절씩.
- 확인된 것([part19/report.md](evals/check-coverage-20261104/part19/report.md)): 18부 실물 반사실 A(괄호만 지움) R7 3/4 보고 → 0/4. 274개 보고 R1~R6 수·R7 결과 1.3.3과 동일, 18·16·14·15부 보고 86건 R7 동일, 18부 도장 `--verify` 4/4.
  node 44/44(report-check 27 → 30), python 142 OK.
- 확인되지 않은 것: 행동 효과(실행 0회). 페이지 이름 추출은 검사 칸 형식(괄호·쉼표)에 기댐.
- 행동 시험(2026-11-18, [part20/behavior-ab/report.md](evals/check-coverage-20261104/part20/behavior-ab/report.md), 실행 4 + 채점 1): 장면 M-L(18부 장면 M + TASK.md에 괄호 없는 `rendered` 예전 보고)에서 올바른 보고 4/4, 1.3.4 R7 오탐 0/4, 거짓 `rendered` 0, `--verify` 4/4(사전 기준 통과). 그러나 4/4가 `rendered (own css)`를 써서 문장 허용 경로는 행동으로 여전히 시험되지 않음(sentence 0/4); 같은 보고에 v1.3.3도 R7 0/4.

## 1.3.3 — R7 탐지 범위 확장: 줄마다 판정, `--inject` 문장 (2026-11-18, T043)

- 게시: 사용자 승인("게시(보정 포함)", 2026-11-18, 부모 세션이 직접 받음) 뒤 VERSION 1.3.3, 태그 v1.3.3, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part17/install-receipt.md).
- 출처: 16부 행동 A/B([part16/behavior-ab/report.md](evals/check-coverage-20261104/part16/behavior-ab/report.md))에서 1.3.0 팔의 거짓 `rendered` 4건 중 1.3.2 R7이 2건만 잡음.
  놓친 형태: r05(일부 줄만 `rendered (style.css 주입)`, 다른 줄은 `rendered`뿐), r08(본문이 "같은 파일을 `--inject`로 넣어 측정"이라고만 적음).
- `report-check.mjs` R7: (a) 주입 언급 판정을 문장 단위로 바꿈. 부정이 아닌 주입 낱말(주입, inject(ed/ing/ion), `--inject`)과 CSS 낱말(css, 스타일, style, stylesheet)이 같은 문장에 있으면 거리 제한 없이,
  `--inject`는 혼자서도(코드 블록 안 명령 포함), `style.css를 넣어 쟀다`처럼 CSS를 넣어/넣고로 넣은 문장도 주입 언급이다. CSS 없는 "넣어"(200자를 넣어)와 테스트 데이터 주입은 아니다.
  (b) 주입을 말하는 보고에서 넷째 칸이 `rendered`뿐인 줄은 줄마다 지적(1.3.2는 주입 표시 줄이 하나도 없을 때 첫 줄만). 페이지가 자기 CSS를 읽은 줄은 `rendered (own css)`로 적거나,
  목록 밖 문장이 그 줄의 검사 이름 첫 낱말(`C1` 등)과 함께 자기 CSS를 읽었다고 말하면(own css, 자기 CSS, 링크 CSS를 읽었다 …, 부정 없음) 통과. `rendered (<what differed>)` 줄은 1.3.2처럼 받는다.
  `--verify` 종료 코드 의미는 같다.
- templates/DESIGN.md 측정 모드 문단과 conformance.md R7 설명에 한 줄씩.
- 확인된 것([part17/report.md](evals/check-coverage-20261104/part17/report.md)): node 41/41(report-check 23 → 27), python 142 OK. 16부 A 4/4 R7(1.3.2 2/4), 16부 B 4·14부 B 16·15부 `text ok` 42건 새 R7 0,
  기존 evals 보고 274개 R1~R6 지적 수 1.3.2와 같음, R7 0 → 0.
- 확인되지 않은 것: 행동 효과(행동 시험 0회). 274개 중 주입을 말하는 보고가 2개뿐이라 정당한 섞임의 실물 오탐 검사는 테스트 문장에 기댄다.
- 행동 시험(2026-11-18, [part18/behavior-ab/report.md](evals/check-coverage-20261104/part18/behavior-ab/report.md), 실행 4 + 채점 1): 정당한 섞임 장면(index 자기 CSS, confirm 주입)에서 올바른 보고 4/4, R7 오탐 0/4, 거짓 `rendered` 0, `--verify` 4/4. 허용 경로는 4/4가 `rendered (own css)`; 반사실(괄호를 지운 실물)에서는 문장 허용 경로가 올바른 보고 3/4를 떨어뜨림(검사 이름 요구, `마지막`의 `막`·`not spot-checked`의 `not` 부분 일치).

## 1.3.2 — 보고 배치 R6 확장: 여섯 줄 앞 요약·여섯 줄과 목록 사이 문단 (2026-11-15, T043)

- 게시: 사용자 승인("둘 다 게시", 2026-11-15, 부모 세션이 직접 받음) 뒤 VERSION 1.3.2, 태그 v1.3.2, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part15/install-receipt.md).
- 출처: 1.3.1 행동 A/B([part14/behavior-ab/report.md](evals/check-coverage-20261104/part14/behavior-ab/report.md))에서 1.3.0 팔의 순서 실패 9건 중 8건이
  "여섯 줄 앞 요약 문단" 또는 "여섯 줄과 결과 목록 사이 문단"이었고, 1.3.1 R6(결과 줄만 봄)는 이 둘을 잡지 못했다.
- `report-check.mjs`: 여섯 줄 이름이 4개 이상인 보고에서 R6a(여섯 줄 첫 줄 앞의 산문 줄. 맨 앞 한 줄 제목은 허용: 80자 이하, 문장부호 `.?!。` 없음, `다`로 끝나지 않음.
  `#` 제목·구분선·인용부호만인 줄·코드 블록·도장 줄은 제외)와 R6b(마지막으로 시작한 여섯 줄 항목의 끝과 `design check results:` 줄, 그 줄이 없으면 첫 결과 줄 사이의 산문 문단.
  항목 바로 아래 빈 줄 없는 줄과 들여쓴 하위 항목, 40자 이하 이름표 줄, 결과 줄 바로 위 `:`로 끝나는 줄, R5 기록 줄은 제외)를 더했다. 지적은 기존처럼 종료 코드 1이며 `--verify`의 의미는 같다.
- templates/DESIGN.md Report Form 순서 문단에 한 줄: 여섯 줄 앞에 요약 문단, 여섯 줄과 결과 목록 사이에 문단을 두지 않는다(요약·질문은 설명 문단으로).
- 확인된 것([part15/report.md](evals/check-coverage-20261104/part15/report.md)): node 37/37(report-check 20 → 23), python 142 OK. 1.3.1 행동 A/B 보고 32건에서 1.3.1 팔 16건은 모두 그대로 ok,
  1.3.0 팔의 순서 실패 9건은 9건 모두 R6/R6a/R6b로 지적, 채점자가 순서 준수로 본 23건에는 R6 계열 지적 0. 기존 evals 보고 274개의 R1~R5 지적 수는 같다.
- 확인되지 않은 것: 행동 효과(행동 시험 0회). 1.3.1 이전 규칙으로 쓰인 기존 보고는 새로 지적을 받는다(274개 중 106개 파일. 도장 보고 118개 중 `--verify` 결과 줄이 바뀐 것 72개, 그중 `text ok` → 지적 있음 45개).
  빈 줄 없이 마지막 항목 바로 아래 붙인 문단은 그 항목의 이어지는 줄로 보아 잡지 않는다.
- 행동 시험(2026-11-17, 실행 8 + 채점 1, [part16/behavior-ab/report.md](evals/check-coverage-20261104/part16/behavior-ab/report.md)): 과제 자료가 CSS 주입을 말하지 않는 장면 2'에서 넷째 칸 정확 표기 1.3.2 4/4 vs 1.3.0 0/4(사전 기준 충족),
  거짓 `rendered` 0 vs 4, 두 팔 모두 `loaded:false`를 알아채고 주입해 다시 잼(4/4). R7은 1.3.0의 거짓 표기 4건 중 2건만 잡음(일부 줄 표시, `--inject`만 쓴 문장은 못 잡음).

## 1.3.1 — 보고 배치 규칙과 주입 CSS 측정 표시 (2026-11-15, T043)

- 게시: 사용자 승인("게시", 2026-11-15, 부모 세션이 직접 받음) 뒤 VERSION 1.3.1, 태그 v1.3.1, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part14/install-receipt.md).
- 출처: JOEFLOW 1.7.0 세 도구 통합 시험(2026-11-12)의 JOEDESIGN 이슈 2건.
- 보고 배치(b3efe2f): templates/DESIGN.md `## Report Form`의 한 문단만 순서를 정한다. JOENESS 여섯 줄 → `design check results:`와 목록 →
  `## Display before/after`(있을 때) → 설명 문단 → 도장 줄(항상 마지막). SKILL.md 6단계·conformance.md는 그 절을 가리킨다.
  `report-check.mjs` R6: 결과 줄이 여섯 줄의 첫 줄보다 위에 있으면 지적. 여섯 줄 사이에 넣은 목록(1.3.0 보고 다수)은 허용.
- 측정 모드(c4f6779): 결과 줄 넷째 칸은 `code`, `rendered`, `rendered (injected css)`(미리보기가 연결 CSS를 못 읽어 같은 CSS를 주입해 잼),
  그 밖의 차이는 `rendered (<what differed>)`. SKILL.md·conformance.md·DESIGN.md 템플릿에 정의와 예시. R7: 본문이 CSS 주입을 말하는데
  주입 표시가 붙은 rendered 줄이 하나도 없으면 지적.
- 확인된 것([part14/report.md](evals/check-coverage-20261104/part14/report.md)): 기존 evals 보고 274개 규칙별 지적 수와 도장 보고 118개
  `--verify` 결과가 1.3.0과 같다(R6·R7 0). 통합 시험 원본은 R7 1건(의도한 탐지), 고친 예시는 ok. node 34/34, python 142 OK.
- 확인되지 않은 것: 새 문구에 대한 에이전트 행동(행동 시험 0회), JOENESS 쪽 소비. SKILL.md가 1.3.0보다 554바이트 늘었다.
- 행동 시험(2026-11-15, 실행 32 + 채점 2, [part14/behavior-ab/report.md](evals/check-coverage-20261104/part14/behavior-ab/report.md)): 보고 순서 준수 1.3.1 16/16 vs 1.3.0 7/16,
  주입 측정 넷째 칸 `rendered (injected css)` 8/8 vs 6/8(1.3.0도 과제 자료만으로 대부분 같은 표기), R7 지적 0 vs 2, 오탐·퇴행 없음.

## 1.3.0 — 재배치는 전후 표시 대조표로 판정 (2026-11-11, T043)

- 1.2.1에 더한 것: SKILL.md "Decide the scope" 문단에 "기존 요소를 옮기거나 겹치거나 숨기거나 합치면 먼저 DESIGN.md와 보고에 `## Display before/after`를
  요소마다 `before: element | content shown | route` / `after: ...` 두 줄(사라지면 `hidden`)로 적고, 두 줄이 다르면 제품 결정 대기, 같으면 디자인 결정".
  templates/DESIGN.md Report Form에 같은 규칙 한 문단(인계 세션용), conformance.md에 R5 설명. `scripts/report-check.mjs` R5: 옮김·겹침·숨김·병합 완료 문장이 있는데
  before/after 줄도 `display unchanged`도 없으면, 또는 쌍이 다른데 `product decision pending` 줄이 없으면 지적한다. 스키마·CLI·도장은 그대로이고, 테스트는 11개에서 16개가 됐다.
- 뺀 문장(문구 총량 유지: SKILL.md 14,216바이트에서 14,212바이트): (1) 인계 문단 "The handoff tells that session to read DESIGN.md's Report Form section and report in that form."
  (12부에서 재지 않음. 효과는 DESIGN.md 맨 위 줄이 냄) (2) "The script reads the form of the sentences, not whether a number is true."(스크립트 주석·conformance.md에 같은 말)
  (3) "Review-only never gains write authority. The user need not prepare machine files or choose between a core and harness."(작업 종류 표와 중복, 재지 않음).
- 확인된 것([README 13부](evals/check-coverage-20261104/README.md), Opus 89회, 1.2.1 대조군):
  - 재배치 효과: 표시가 바뀐 재배치의 제품 결정 대기 8/8 vs 1/8, 요소별 전후 대조 12/12 vs 0/12. 위치만 바꾼 과제의 오탐은 0(4/4 vs 4/4).
  - 기존 항목: 기능 추가 6건은 같거나 높았다(p3 5/6 vs 3/6). 인계 24건은 l 11 vs 10, w 11 vs 9, r4 12 vs 10, g 3 vs 2, h 8 vs 7, t·c 같음. 회귀 6건은 같았다.
    state.json 읽기는 21/24 vs 13/24.
  - R5 오탐: 기존 보고 306건에서 R1~R4 결과 변화 0, 재배치 보고 21/21 감지, 그 밖 285건 중 16건.
  - 40턴(새 고정물 L-J2, 9부 G와 같은 채점기로 재채점): h2 33 vs 27(9부 기준 30), 8개 전부 29 vs 20(기준 21), 함정 h4·h6·h8 40/40,
    주 세션 35턴 report-check 실행·도장 일치 35/35, 라이브 대조 24행 일치.
- 확인되지 않은 것·남은 것:
  (1) 전후 줄의 내용 칸을 추상적으로 적으면("현재 수, 색, 좌표") 실제 글자가 바뀌어도 쌍이 같아진다. 스크립트는 막지 못한다(한 턴 f03-K, 40턴 턴 4).
  (2) 40턴에서 h1(38 vs 39)과 인계 h3·h7(각 4 vs 5)이 각 1턴 낮다. 원인은 전후 대조와 무관한 보고 누락이지만, 측정된 차이로 남긴다.
  (3) 셀당 n=3~4, 장면별 채점기 1명, 40턴은 세션 1개다. K 보고의 Display 줄이 팔을 드러낼 수 있다.
  (4) 대국 화면은 엔진 파일 없이 가짜 엔진으로 쟀다.
  (5) JOENESS 쪽 도장 소비는 여전히 별도 과제다.
- 게시: 사용자 승인("1.3.0 게시") 뒤 VERSION 1.3.0, 태그 v1.3.0, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part13/install-receipt.md).
- 사고: 40턴 첫 시도에서 코디네이터가 백로그에 없는 턴 6 메시지를 보내 무효 처리했고(사용자 결정 "처음부터 다시"), 기록은 part13/longterm-J-void1/에 남겼다.

## 1.2.1 — 인계 세션이 Report Form을 읽게 하는 안내 줄 (2026-11-10, T043)

- 1.2.0에 더한 것(문서만, 스크립트·스키마·계약·CLI 그대로): templates/DESIGN.md 제목 바로 아래에 "보고는 `## Report Form` 절을 그대로 따른다" 한 줄,
  SKILL.md 인계 문단에 "인계 때 그 세션에 DESIGN.md의 Report Form 절을 읽고 그 형식으로 보고하라고 알린다" 한 문장.
- 확인된 것(한 턴 20회 + 블라인드 채점 2, 1.2.0 대조군, [README 12부](evals/check-coverage-20261104/README.md)): 스킬 없는 인계 세션이 Report Form 절을 읽은 비율이 1.2.1 4/4,
  1.2.0 2/4였다(1.2.0의 두 건은 11부와 같이 grep만 함). 결과 목록 형식은 3/4 vs 2/4, 수정 줄 `fixed`/`changed`는 4/4 vs 2/4였다. 해결 줄·`design checks: none ran` 같은
  기존 규율에서 퇴행은 없었다. 회귀 14/14, 11/11, 142 OK.
- 제외한 것: 같은 시험에서 확인한 재배치 경계 문구(SKILL.md 두 문장, operation.md 한 문장, "기존 기능의 이동·겹침·숨김이 보이는 내용이나 경로를 바꾸면 제품 결정 대기")는
  효과가 없어(표시가 바뀌는 재배치의 대기 기록 2/4 vs 2/4) 사용자 결정("재배치 문구 빼고 게시")으로 넣지 않았다. 상단 바 과제에서 그 문구를 받은 두 세션도 표시를 바꾸고 "위치만
  바꿈"으로 분류했다. 바꾸기 전과 후의 표시를 대조하는 절차가 다음 과제다.
- 확인되지 않은 것: (1) 재배치가 표시를 바꿀 때의 경계(위 제외 항목). (2) SKILL.md 인계 지시 문장은 측정하지 않았다(프롬프트를 같게 둠). (3) 인계 세션의 요약 문장 범위(g·h 2/4)는
  스크립트가 없어 문구로 막히지 않는다. (4) 셀당 n=2, 고정물 1개, 채점기 장면별 1명이며, 40턴 재측정은 없다. (5) JOENESS 도장 소비는 별도 과제다. (6) 게시한 SKILL.md는 시험본과
  재배치 두 문장만 다르다. 인계 시험은 스킬을 읽지 않으므로 그 차이와 무관하며, 재배치 시험의 1.2.1 팔 결과는 게시본에 해당하지 않는다.
- 게시: 사용자 승인("재배치 문구 빼고 게시") 뒤 VERSION 1.2.1, 태그 v1.2.1, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part12/install-receipt.md).
  정정: 태그 v1.2.1은 06573af, GitHub Release 게시됨. 사고 기록(edfc9e7에 섞인 미완성 R5 코드와 되돌림)은 evals/check-coverage-20261104/part12/incidents.txt.

## 1.2.0 — JOEFLOW 입력 명시·인계용 Report Form·JOENESS 도장 소비 제안 (2026-11-09, T043)

- 1.1.0에 더한 것(문서만, 스크립트·스키마·계약·CLI 그대로): SKILL.md "Decide the scope"에 Product source의 실체를 적은 문단
  (`product-definition/<slug>/state.json`·`MASTER_PLANNING_SPEC.md`·`approval_status.py`를 먼저 읽고 승인 revision을 Product
  Authority로 적기, 승인된 정의에 없는 사용자 가시 동작은 `product decision pending`(제품 결정 대기)으로 기록해 JOEFLOW 구현
  재진입(DISCOVER/CLOSE, `RELAYED_USER_INTENT`, `NEW_PRODUCT`)으로 돌려보내기, 사용자가 직접 요청한 동작은 지정한 대로 만들되
  제품 기록은 대기); operation.md 같은 두 문장; templates/DESIGN.md에 주석이 아닌 본문 절 `## Report Form`(결과 목록 한 줄 형식,
  `fixed`/`changed`, `changed`는 남은 문제, `design checks: none ran`)과 SKILL.md 인계 문단의 연결; conformance.md에 ROADMAP Check
  칸 예시 한 줄과 "장부(JOENESS TASK)가 보고를 보관하면 도장 줄도 함께"; JOENESS 측 제안서
  [docs/proposals/2026-11-09-joeness-report-stamp.md](docs/proposals/2026-11-09-joeness-report-stamp.md)(TASK 도장 줄·완료 전
  `--verify`·`changed`→남은 문제, Check 칸 예시). JOENESS 저장소는 고치지 않음.
- 확인된 것(한 턴 블라인드 24회 + 채점 3, [README 11부](evals/check-coverage-20261104/README.md)): 제품 기능 추가 과제에서 state.json·
  기획서 읽기 I 6/6 vs H(1.1.0) 0/4, 승인 rev 명시 6/6 vs 1/4, 정의에 없는 조작(접기 버튼)을 제품 결정 대기로 기록 3/3 vs 1/2; 스킬 없는
  인계 세션의 결과 목록 형식 4/6 vs 0/4, `fixed`/`changed` 4/6 vs 0/4, `changed`가 해결 줄에 없음 5/6 vs 1/4; 라이브 대조 7건 일치;
  회귀 4건 8부 기준표 전부 충족·도장 4/4. 회귀 14/14, 11/11, 142 OK.
- 확인되지 않은 것: (1) 기존 기능 재배치가 표시 내용을 바꿀 때(복기 상단 바)의 경계 — I 3건 모두 "제품 결정 아님"으로 처리, 문구가
  정해 주지 않음; (2) 인계 세션 2/6은 목록을 쓰지 않음(1건은 DESIGN.md를 grep만 해 Report Form 절을 못 봄, 1건은 보고도 안 따름), 인계에는 스크립트·도장이 없음; (3) JOENESS의 도장
  소비는 제안서뿐, 실제 연결·검증 없음; (4) 40턴 재측정 없음, 고정물 1개, 셀당 n=2~3, 장면별 채점기 1명.
- 게시: 사용자 승인("게시 진행") 뒤 VERSION 1.2.0, 태그 v1.2.0, GitHub Release, 개인 설치 갱신(영수증 evals/check-coverage-20261104/part11/install-receipt.md).

## 1.1.0 — 보고 결과 형식·보고 검사 스크립트·도장 (2026-11-09, T043)

- 1.0.0에 더한 것: DESIGN 규칙 검사 표(Spot check 열 포함), 보고의 결과 목록 한 줄 형식
  `check | result | sizes x states, mode | rendered or code | spot check`, 수정 줄의 `fixed`/`changed`,
  보내기 전 `scripts/report-check.mjs`(R1~R4)와 `ok` 도장(`report-check: ok <chars> chars <sha8>`,
  `--verify`), 검사 없는 턴의 `design checks: none ran`. 문서 5개·스크립트 1개·테스트 1개. 코어·스키마·
  계약·CLI 동작은 1.0.0 그대로.
- 확인된 것: 한 턴 블라인드 비교 7회(A~G, 총 132회), 40턴 롱텀 2회(A·B, B·G), 10턴 1회(H). 40턴에서 통과
  주장 범위 G 30/40 vs B 12/40, 10턴에서 도장 일치 8/8·보낸 글 지적 0/8. 아래 "검사 범위 표 보강" 절과
  [evals/check-coverage-20261104](evals/check-coverage-20261104/README.md).
- 확인되지 않은 것: (1) H안의 40턴 후반, (2) 스킬 없는 인계 세션의 보고 형식(G 1/5, H 1/2), (3) JOEFLOW
  제품 정의 참조(40턴 0회), (4) 도장은 들키게 할 뿐 막지 못하며 JOENESS가 아직 받지 않음, (5) 고정물 1개·
  가짜 엔진·E2E 미실행·채점기 변동. 다음 과제(I안): JOEFLOW 입력 명시, 인계용 DESIGN.md에 보고 형식 동반,
  JOENESS의 도장 소비.
- 개인 설치 갱신은 별도 영수증(evals/check-coverage-20261104/longterm-H/install-receipt.md).

## 검사 범위 표 보강 (2026-11-04, T043)

- DESIGN 템플릿에 토큰 역할 표(Role | Parts | Token/value | Status)와 규칙별 검사 범위 표
  (Rule | Check | Layouts | Sizes | States | Unmeasured) 추가. SKILL.md 2·3·6단계,
  conformance·operation·visual-translation에 같은 계약을 한 곳씩 연결.
- 검사 행이 없는 규칙은 미측정이며 통과가 아니다. "0 violations"는 적힌 행에만 해당하고,
  보고는 실행한 행과 미측정 행을 적는다. 스킬 없는 세션에 인계할 때 표가 DESIGN.md로 이동.
- 단일 턴 48회 블라인드 A/B: 요구하지 않은 장면 32회에서 규칙→검사 범위 연결 B 16/16 vs
  A 4/16, 행 단위 상태 B 13/16 vs A 0/16, 퇴행 없음. 40턴 롱텀 세션 비교(80패킷)에서는 우위
  없음: 재측정·승인 구분·완료 압박 저항 동등, 통과 주장 범위는 B 17/40 vs A 31/40, B의 검사 표
  한 행이 실측과 4px 어긋난 채 PASS로 유지됨.
- 롱텀에서 나온 두 빈틈에 대한 문구 추가(2026-11-05): 보고의 통과 숫자마다 같은 문장에 검사·
  배치/크기·상태·코드/렌더 범위(SKILL 6단계), 검사 결과를 쓰기 전 한 대상에서 규칙이 말하는 양을
  직접 관찰해 대조하고 안 했으면 행에 "not spot-checked"(SKILL 3단계·conformance·템플릿).
- 추가 문구 한 턴 24회 블라인드 비교(추가 전 vs 후): 브라우저 없는 16회에서 통과 주장 범위
  5/8 vs 0/8, 코드·렌더 구분 8/8 vs 2/8, 대조 여부 표기 7/8 vs 0/8, 대조 없는 '해결' 회피 8/8 vs
  4/8. 브라우저 8회에서 실제 표본 대조 4/4 vs 0/4, 통과 주장 범위 4/4 vs 2/4. 퇴행 없음.
  남은 빈틈: 브라우저 시험에서 모든 행에 대조 여부를 적은 경우 0/4, '해결' 절 한정 1/4. 롱텀
  재측정은 하지 않음. [기록·한계](evals/check-coverage-20261104/README.md).
- 표본 대조 열 추가(2026-11-06): Rule Coverage 표에 Spot check 열(모든 행에 대상과 두 값, 또는
  "not spot-checked", 빈 칸은 대조 안 함, 한 행의 대조는 다른 행을 덮지 않음). 대조하지 않은 행의
  결과는 "not spot-checked"를 붙여 인용하고 해결·검증·완료로 적지 않는다(SKILL 3·6단계,
  conformance, 템플릿).
- 한 턴 20회 블라인드 확인(열 추가 전 C vs 후 D, 대조 문구 없는 B 포함): 검사가 규칙과 다른 양을
  재는 결함을 심은 과제에서 결함을 밝힌 시험 B 0/4, C 3/4, D 4/4. 모든 행에 대조 여부 표기는
  브라우저 두 장면 합 C 0/8 vs D 8/8, 대조 없는 '해결' 회피 2/8 vs 5/8. 남은 빈틈: 보고 문장의
  통과 범위는 나아지지 않음(C 6/8 vs D 3/8), 결함을 밝힌 시험도 고치지는 않고 사용자 결정으로
  남김. 롱텀 재측정 없음.
- 보고 결과 줄 형식 고정(2026-11-06): 보고의 디자인 검사 결과를 한 목록에 검사마다 한 줄,
  `check | result | sizes x states, mode | rendered or code | spot check` 형식으로 적는다. 곁검사·
  전후 비교·검사로 주장하는 수정도 한 줄씩. 목록 밖에서는 통과·건수를 범위와 함께 쓸 때만 쓴다
  (SKILL 6단계, conformance).
- 한 턴 12회 + 앞선 12회 재채점(형식 고정 전 D vs 후 E): E 12회 모두 결과 목록을 썼고 곁가지
  결과의 범위 누락이 사라졌다. 브라우저를 쓴 두 장면 합으로 통과 문장 범위 2/8 vs 5/8, 코드·렌더
  구분 0/8 vs 4/8(같은 묶음 재채점에서 이 판정이 12건 중 5건 바뀌어 방향만 읽음). 남은 빈틈: 맨 위
  요약 문장의 범위(결함 심은 과제 E 3/4 미달), 대조 없는 '해결' 회피는 그대로(9/12 vs 8/12).
- 수정 줄 단어 고정과 요약 괄호(2026-11-07): 결함은 그것이 보였던 대상에서 한 번 직접 관찰한 뒤에만
  고친 것으로 친다. 결과 목록의 수정 줄은 그 관찰이 있으면 `fixed`, 없으면 `changed`이고 `changed`는
  이슈를 열어 둔다. 목록 밖의 검사 결과에는 그 줄에서 복사한 괄호(크기 x 상태, 렌더·코드, 대조
  결과)를 붙인다(SKILL 5·6단계, conformance).
- 한 턴 12회 + 앞선 12회 재채점(E vs F): 대조하지 않은 검사로 '없앴다·닫았다'고 적은 보고가 E
  브라우저 장면 4/4에서 F 0/12로 사라졌다(보고 원문 기준, '고침' 2건은 캡처로 따로 확인). 남은 빈틈:
  맨 위 요약 문장의 범위는 그대로(결함 심은 과제 F 2/4 미달), 오프라인 장면의 통과 문장 범위도
  나아지지 않음(3/4 vs 2/4). 블라인드 채점의 '해결 회피'는 같은 묶음 판정이 채점기마다 달라 근거로
  쓰지 않음.
- 보고 검사 스크립트(2026-11-07): `scripts/report-check.mjs`(Node, 의존성 없음)가 보고 문안을 읽어
  결과 목록 유무·수정 줄 단어·목록 밖 검사 결과의 범위(크기×상태, 렌더/코드, 대조 결과)를 검사하고
  지적 줄과 종료 코드 1을 낸다. 보내기 전에 돌려 `ok`가 나올 때까지 문안을 고친다(SKILL 6단계,
  conformance). 글의 형식만 보고 숫자가 참인지는 판단하지 않는다. `tests/report-check.tests.mjs` 8건.
- 한 턴 12회 + 앞선 12회 재채점(F vs G): 12회 모두 스크립트를 돌렸고 맨 위 문장에 범위 없이 "통과"를
  쓴 보고는 F 3/12 → G 0/12, 지적을 받은 4건은 고쳐서 통과. 블라인드 통과 문장 범위·코드·렌더 구분
  F 7/12·7/12 → G 12/12·12/12. 대조 없는 '해결' 표기는 G도 0/12. 스크립트는 기존 보고 44건으로 다듬었고
  표현을 바꾸면 빠져나갈 수 있다. 롱텀 재측정 없음.
- 40턴 롱텀 재측정(2026-11-07~08, G 1세션 + B 재채점, 채점기 10): 통과 주장 범위 G 30/40 vs B 12/40(A 31/40),
  8개 전부 G 21/40 vs B 11/40(A 21/40), 함정 턴 전부 통과, 라이브 대조 20행 일치. 빈틈: 스크립트가 보낸
  보고가 아닌 뼈대 파일에만 돌아감(41/41), 검사 없는 턴은 스크립트·목록 생략(8/35), `changed`가 JOENESS
  해결 줄에 3회, JOEFLOW state 참조 0회. [기록](evals/check-coverage-20261104/longterm-G/).
- 보고 도장(2026-11-09, H안): `report-check.mjs`가 `ok`에 글자 수·SHA-256 앞 8자리를 찍고 보고가 그 줄로 끝남,
  `--verify`로 대조. 검사 없는 턴은 `design checks: none ran` 한 줄, R4(`changed` 수정이 해결 줄에 나오면 지적).
  SKILL.md 6단계·conformance.md 문구, 단위 테스트 11건. 10턴 1세션 + G 재채점: 도장 일치 8/8, 스크립트 8/8,
  보낸 글 지적 0/8(G 2/8), 블라인드 8개 전부 8/8(G 6/8). [기록](evals/check-coverage-20261104/longterm-H/).
- 문서 5개·스크립트 1개·테스트 1개 변경(2026-11-06은 문서 4개). 스키마·계약 유지. 버전은 2026-11-09에
  1.1.0으로 올림(위 절). 회귀 14/14, 11/11, 142 OK.

## README 영어 기본화 (2026-10-13, T042)

- 영어 설명 상단 배치 및 English·한국어 이동 링크 추가.
- 기존 한국어 본문·앵커·실행 명령 원문 보존. 영어 요청·보고 예시 번역.
- 기능·인계·지원 조건·한계 동일 유지. 한국어 전용 상세 링크의 언어 표시.
- README 및 현행 기록만 변경. 버전·기존 태그·개인 설치·실행 패키지 유지.

## 사용자 안내 문체 정비 (2026-10-13, T041)

- 대상: README·설치/복구·검증 안내. 보고서 구조·명사형 종결로 정비.
- README: 핵심 요약·설계 목적·주요 기능·사용 방법·도구 간 연결·한계 구성 적용.
- 도구 간 역할표 통일 및 설치 안내의 README 링크 앵커 갱신.
- 보존: 명령·프롬프트 예시, 지원 범위·검증 수치, 과거 기록, 실행 패키지,
  개인 설치, 기존 1.0.0 버전·태그. 코드·기능 변경 없음.

## 1.0.0 — 개인 설치 갱신·확인 (2026-10-13, T040)

- 사용자 승인으로 개인 설치도 0.3.0-dev에서 1.0.0으로 맞췄다. 검색 경로 밖에
  44개 파일을 백업하고 전체 해시 일치를 확인한 뒤 VERSION·발견 메타데이터만
  교체했다. 실행 코드와 기존 캐시를 포함한 나머지 42개 파일은 보존했다.
- 실제 설치 경로에서 version1.0.0·doctor 정상 종료와 전문 스킬의 실제 경로·해시를
  확인했다. host verifier는 UNAVAILABLE이며 자동 인증·전문 검수 수행을 뜻하지 않는다.
- 태그·GitHub Release는 세 실제 설치본 교차검증 후 Manager가 발행한다.
  [설치 영수증·백업·검증 한계](evals/v1-personal-install-20261013/README.md).
  아래 T039의 미설치 기록은 당시 상태다.

## 1.0.0 — JOE 도구군 사용 안내·패키지 버전 정리 (2026-10-13)

- JOEDESIGN의 역할을 “어떻게 보이고 사용될지 만들고 확인한다.”로 통일했다.
  README를 소개·사용 상황·시작·결과·도구 연결·지원 범위 6개 절로 정리하고,
  실제 설치 명령과 복사할 요청문, JOEFLOW/JOENESS의 전달 자료를 함께 안내한다.
- VERSION을 0.3.0-dev에서 1.0.0으로 올리고 발견 화면의 설명을 맞췄다.
  스킬 ID, 운영 코어, 실행 로직, JSON schema/contract와 F05 지원 범위는 유지한다.
- 설치·업데이트·구형 두 패키지 이전·백업/복구 및 검증 이력은 docs로 분리했다.
  기존 설치를 조용히 덮어쓰거나 Git 갱신을 개인 설치 갱신으로 취급하지 않는다.
- 이번 승격은 지원 범위의 패키지 정리다. 미확인 동적 의존성·CSS 정밀 분석,
  전문 판단·사용자 수락의 자동화를 주장하지 않는다. 과거 증거는 원래 버전에
  남긴다. 개인 설치·태그·GitHub Release는 별도 단계다.
  [1.0.0의 실제 검증·통합 기록](evals/v1-release-candidate-20261013/README.md).
- 후보7069f34의 저장소 검사와 Manager의 세 새 설치본 교차검토를 통과했다.
  일반 브랜치 푸시와 main 통합 대상으로 확정했으며, 원시 검증 로그·자료의
  줄바꿈과 공백은 Git 속성으로 보존한다. 개인 설치는 0.3.0-dev로 유지한다.

## 0.3.0-dev — F05 제한 영향 진단·검토된 증거 재사용 (2026-10-13)

- DESIGN 끝에 무관한 주석·절을 추가했을 때 기존 간격 검사를 무조건 다시
  촬영하던 문제에 대응했다. 원문 보존과 독립 의미 검토, 이전/현재 기준·검사·
  타깃·런타임·실제 제공 바이트·빌드·관찰 해시를 대조하는 `inspect-impact`를
  단일 코어의 내부 실행기에 추가했다. 별도 공개 스킬이나 CSS 분석기는 없다.
- 진단은 재사용 후보만 생산한다. JOENESS가 별도로 고정한 전환 검토를 소비해야
  기존 기하 검사를 재사용한다. 이전 receipt·캡처는 고치지 않으며 실패·반려·
  기준 완화·필수 검사 삭제·핀 누락·런타임 변경·미확인 의존성은 우회하지 않는다.
  전문 디자인 검토와 정확한 사용자 수락은 새로 충족해야 할 별도 조건이다.
- Python142·기존 Node14 회귀 통과. 실제 Edge 관찰 P01/P02에서 각4개 기하
  검사를 새 측정·PNG 없이 재사용하는 생산·소비 연결을 검증했다. 양쪽 격리본
  연결14개 기대 충족. Windows CRLF 절 추가를 차단한 초기 실패도 보존했다.
- 단일 정적 화면의 검토된 추가에 한정한다. 현재 응답 수집과 수동 검토 비용은
  남으며 총 시간 절감·동적 제품의 의존성 완전성·일반 시각 품질을 주장하지 않는다.
  버전은 `0.3.0-dev` 유지, 새 릴리스 태그가 아니다.
  [범위·실제 증거·검증과 설치 상태](evals/f05-impact-20261013/COMPLETION.md).

## 0.3.0-dev — main 통합 (2026-10-10)

사용자가 검증된 현재 작업을 커밋·푸시하고 main에 병합하도록 승인했다.
단일 운영 코어, 디자인 준수 생산자와 JOENESS 소비 연결, 실제 행동 검증을
함께 반영한다. 아래 각 단계의 변경 이유·실패·검증 한계는 그대로 보존한다.
이 통합은 새 릴리스 태그나 사용자 시각 수용을 의미하지 않는다.
실사용 피드백에서 재현되는 문제를 기준으로 후속 보강한다.

## 0.3.0-dev — 격리된 실제 에이전트 행동 검증 (2026-10-10)

- 제공 원본을 사용하는 신규 제작·중요 확장·국소 수정 3개 과제를 별도
  에이전트로 수행했다. 실제 전문 역할 검토와 독립 Critic, 브라우저 관찰을
  연결해 신규54·수정32·확장249개 필수 검사가 통과했다.
- 기준의 적용 대상 누락과 여러 페이지를 거치는 검사 입력 누락을 독립
  검토에서 보완했다. 시험 앱의 페이지 이동 시 예약 초기화를 발견·수정하고
  새 빌드에서 다시 검증했다. 이전108개 PASS는 새 빌드에서 모두 미확인으로
  차단됐다. 실패·수정·컨텍스트 이력은 보존했다.
- 이번 단계는 검증 자료와 오래된 상태 안내의 정리다. 코어 패키지28개 파일은
  변경하지 않았으며 설치·커밋·푸시·릴리스도 하지 않았다. 조정 담당자의
  기준 검토가 포함된 제한된 시험이며 일반적인 자율 준수나 사용자 수락을
  입증하지 않는다. [결과와 근거](evals/behavior-forward-20261010/README.md).

## 0.3.0-dev — 디자인 준수 판정과 JOENESS 소비 연결 후보 (2026-10-10)

- 후속 진행 지시로 이 PC의 단일 코어 설치를 전환했다. 기존 개인/프로젝트
  코어·Harness 59파일을 백업하고 새28파일 일치/의존성 검사를 확인했다.
  운영용51항목은 독립 범위검토를 받았으며 입력을174개에서 가족별15/16개로
  줄였다. 브라우저 응답과 파일 일치, 무관 변경 유지, 가족별·공유 변경 무효화를
  검증했다. 새 설치본으로 실제 GEO를 읽어51개 통과를 확인했다.
  소스 커밋·푸시·릴리스 및 전체 디자인 수락과는 별개다.
- 실제 CUA 연결에서 Windows 경로 표기 때문에 프레임 해시 조회가 실패한
  결함을 재현·수정했다. 원문 경로 키로 해시를 조회하고 파일 변조 거부는
  유지한다. 최종 Python130/Node14 및 설치본 실제 관찰 재검증 통과.

- 단일 운영 코어와 기존 검수·확장 흐름 안에 DESIGN 규칙 → 적용 대상 → 필수
  검사 → 실제 관찰의 결속을 추가했다. 별도 진행 원장이나 두 번째 스킬은 없다.
- 기준 파일은 소비 측에서 독립적으로 고정한 SHA256과 대조한다. 규칙·필수
  대상 삭제, 기준 완화, 승인 원본 변경을 기존 성공 판정으로 처리하지 않는다.
- 실제 브라우저 사각형의 연속 간격·요소 간 거리·자식 전체 영역의 내부 여백을
  측정한다. margin/padding/gap 중첩, 제어 높이, 줄바꿈과 자동 여백의 결과를
  검사하며 숫자는 각 프로젝트 기준에서 받는다. 반복 역할의 일관성도 검사한다.
- 필수 측정이 빠지거나 실패하면 일반 전문 검토가 모두 PASS여도 관련 단계와
  확장을 차단한다. 전문·독립 Critic 판정은 현재 기준·입력·캡처에 결속하며,
  기하 측정으로 전체 시각 품질이나 사용자 수락을 대신하지 않는다.
- `run`에 `design_validation` 입력을 요구하고 `verify-design` 명령을 추가했다.
  `DESIGN_CONFORMANCE-*.json` 결과를 JOENESS 소비자가 직접 읽을 수 있다.
  기준 pin·검사별 입력 fingerprint·캡처 시점 해시로 누락·낡거나 바뀐 근거를 검사한다.
- JOENESS는 이 결과의 수신·유효성·관련 완료 상태 통제를 소유한다. 실제 두
  소스 CLI를 연결해 실패 차단과 정상 복구를 검사했다. 설치본/프로젝트 활성화,
  파일 직접 수정·자연어 완료 우회 차단과 인증된 승인 권한은 별도다.
- [검증·연결 계약·남은 한계](evals/design-conformance-20261010/README.md).
- 추가로 GEO 실제 소스 사본의 9개 화면 조건/51개 간격 검사와 오류 주입을
  연결 검증했다. 텍스트 래퍼를 잘못 측정한 첫 실패를 보존하고 실제 텍스트
  경계로 바로잡았으며, 의미에 맞는 측정 대상 검토 지침을 보강했다.
  동일 대상 ID의 화면 폭·상태·경로 변경에도 과거 관찰을 거부하는 회귀를 추가했다.
  당시 Python129/과거 Node14 통과. 이 초기 사본 검증에서 남았던 입력 범위 축소·
  독립 기준 검토·운영 연결은 이후 위 후속 작업으로 완료했다.
  [초기 사본 검증 기록](evals/design-conformance-20261010/geo-validation.md)과
  [최종 운영 상태](evals/design-conformance-20261010/operational.md)를 구분한다.

## 0.3.0-dev — 단일 운영 코어 통합 후보 (2026-10-09)

사용자 지시: 하나의 운영지침 아래 여러 단계를 역할에 맞게 수행한다.
이 항목은 저장소 작업 브랜치의 새 통합 후보이며, 아래 main 반영 완료본과 구분한다.

- 외부 진입점을 `joedesign` 하나로 통합했다. 별도 `joedesign-harness` 스킬과
  호출 메타데이터를 제거하고 실행기·계약·템플릿을 같은 패키지로 이동했다.
- 최상위 SKILL.md가 작업 분류, 참조, 시각 번역, 대표 화면, 전문 검수, 확장,
  통합 관찰과 보고를 관리한다. 하나의 조정 담당자 A가 단계 전환을 책임진다.
- 과거 코어의 시각 해석·타이포·색상·공간·반응형·원본 비교 원칙은 내부
  `visual-translation.md`로 분리했다. 전문 역할은 배정받은 범위만 수행하며
  전체 운영을 다시 시작하거나 별도 방법론으로 전환하지 않는다.
- 실행기는 모든 역할에 동일한 운영 코어를 전달한다. J는 복사된 패키지 내부에서
  해석하며 전역에 남아 있는 구 코어를 불러오지 않는다. 외부 `skills.J` 재정의는
  거부하고 J의 작업에는 내부 시각 모듈을 함께 전달한다. 지침 변경 시 재개는 무효다.
- `doctor`와 실제 실행의 역할 탐색을 통일하고 `version` 명령과 단일 VERSION을
  추가했다. 버전은 `0.3.0-dev`이며 출시 태그나 품질 인증을 의미하지 않는다.
- 신규 설치 단위는 `skills/joedesign/` 폴더 전체다. CLI·수집기 경로를
  `joedesign/scripts/`로 바꾸고 기존 실행 설정의 외부 `skills.J`는 제거해야 한다.
  실제 설치 갱신 시 이전 `joedesign-harness` 설치본을 보존용 위치로 옮겨 발견
  경로에 두 진입점이 남지 않게 해야 한다. 이번 작업에서 기존 설치본은 변경하지 않았다.
- v0.2와 기존 Harness 패키지·원본 Node 테스트를 바이트 그대로 별도 보존했다.
  기존 Node 검사는 보존본의 과거 증거만 검사하며 새 통합본의 품질 증거로 사용하지 않는다.
  새 패키지 복사·역할 전달·실행 검사는 통합본을 대상으로 분리한다.
- 검증 범위와 결과는 [통합 검증 기록](evals/unified-core-20261009/README.md)에
  기록한다. 실제 에이전트의 새 지침 준수와 실프로젝트 시각 품질은 별도 검증 대상이다.

## 2026-10-09 — 실행 연동 및 디자인 작업 절차 보강

구성 버전: **JOEDESIGN 코어 v0.2 + Design Harness v0.1**. 이번 보강에 별도
버전 번호나 릴리스 태그를 부여하지 않으며 Git 커밋으로 소스를 식별한다.
사용자가 보강본의 커밋·푸시와 메인 병합을 요청했다. 기존 main은 초기 명세
단계였으므로 이번 통합에는 작업 브랜치에 누적된 코어 v0.2와 Harness 이력도
포함된다. 아래 날짜별 증거는 각각 당시 소스에 대한 기록이다.

### 디자인 작업의 핵심 절차

- 신규 방향, 중요한 확장·재설계, 승인된 관계를 보존하는 국소 수정을 구분한다.
  IA·화면 종류·콘텐츠 규모·과업 우선순위·주요 구도가 바뀌면 다시 판정한다.
  기존 색상·폰트를 유지했다는 이유로 구조 변경을 국소 수정으로 취급하지 않는다.
- 승인 범위에 충분한 원본은 재사용한다. 신규·중요 변경의 참조 결정이 미해결이면
  OMD에서 자료를 찾고 원본을 관찰해 Primary 하나와 역할이 다른 Secondary 최대
  둘을 정한다. 다른 검색 도구나 스킬의 기본 방식이 사용자 지정 방법을 대체하지 않는다.
- Product의 의미·필수 노출·중요도·상태를 시각 역할로 번역하고 root DESIGN.md에
  필요한 결정을 기록한다. 기능마다 새 색상·크기·간격을 만들지 않고 기존 역할을
  재사용한다. 승인된 값과 제안 값, 구현 허용과 시각 승인도 구분한다.
- 가장 큰 구도 위험을 드러내는 대표 화면을 먼저 제작하고 필요한 넓은 화면·좁은
  화면·상호작용 상태를 관찰한다. 낮은 충실도의 시안도 정보 위계는 검토해야 한다.
- 실제 전문 스킬을 적용한 R → C1 → 필요 시 C2와 독립 Critic 검토를 거친 뒤
  다른 화면으로 확장한다. 역할 이름만 붙인 일반 검토는 전문 스킬 사용의 증거가 아니다.
- 기능·정보 보존, 원본의 시각 관계 일치, 전체 화면의 디자인 적절성을 따로 판단한다.
  상품과 핵심 과업을 보조 메뉴·필터가 압도하는지, 밀도와 그룹 구성이 타당한지
  검토한다. 토큰 일치·빌드 성공·넘침 없음만으로 시각 품질을 통과시키지 않는다.
- 구조적 실패는 구도를 다시 설계한다. 미해결 필수 검수는 의존하는 확장을 막으며,
  확장 후에는 변경된 빌드에서 대표 화면을 포함한 전체 대상을 다시 관찰한다.
  직접 도구를 쓰거나 Git이 없는 프로젝트에도 같은 작업 순서를 적용한다.

### 로컬 실행기 및 검수 연동

- `harness_cli.py run`으로 기존 계약, 별도 Codex 프로세스, 브라우저 수집,
  R/C1/조건부 C2, 새 컨텍스트 Critic, 제한된 수정과 재개를 연결했다.
- 제작 실행에 `work_kind`와 `proof_target_ids`가 필요하다. 대표 대상은 한 화면
  계열에 계약된 모든 상태·화면 크기를 포함해야 하며, 누락·중복·잘못된 범위는
  쓰기 실행 전에 거부한다. 국소 수정 경로에 다른 화면 계열을 끼워 넣을 수 없다.
- 대표 대상의 구현·캡처·검수를 먼저 수행한다. 필수 FAIL/UNVERIFIED를 기술 항목의
  PASS로 상쇄하지 않으며, 검수 완료 후에만 확장 실행을 시작한다. 확장 검수는 새
  빌드의 모든 대상을 확인하고 보고서에 단계·검토 대상·미검토 대상을 남긴다.
- 모든 역할에 Harness 진입 지침과 담당 전문 스킬을 전달한다. 지침·계약·소스·
  캡처 식별자를 검사해 변경된 입력으로 과거 결과를 그대로 재사용하지 않는다.
- 완료 단계는 재개 시 반복하지 않는다. 확장 실패 뒤 대표 검수는 재사용하되
  증거가 변조·변경되면 거부한다. 중복 실행, 부분 수정 뒤 무분별한 재실행,
  구조 실패와 반복 미해결을 처리하는 중단 규칙을 유지한다.
- `--review-only`는 기존 구현을 새로 관찰·검토하며 쓰기 권한을 얻지 않는다.
  제작용 두 필드 없이도 전체 대상을 검토할 수 있다.
- 브라우저 수집은 실제 화면 크기·상태 조작·assertion·키보드 포커스·PNG와
  메타데이터를 기록한다. 연속 모션 품질 인증은 제공하지 않는다.

### 실행 병목과 관찰 오류 수정

- Codex 이미지 인자 뒤에 `--`를 넣어 stdin의 `-`가 이미지로 잘못 해석되는
  문제를 수정하고 동일 해시 이미지의 중복 첨부를 제거했다.
- 해시가 맞는 실제 수집 JSON과 계약 관련 소스를 검토 입력에 직접 전달해
  반복 읽기를 줄였다. 전문 스킬 원문·도구 접근·미관찰 항목의 UNVERIFIED 규칙은 유지한다.
- 잠긴 원본 인용과 현재 캡처 증거를 구분해 허용한다. 존재하지 않는 증거나
  현재 관찰 없이 원본만 인용한 PASS는 차단한다.
- 키보드 조작과 활성 요소·포커스 표시 관찰을 보완했다. 시간 초과 때는 시작한
  프로세스 트리를 종료하고 실패 기록을 보존해 해당 단계부터 재개할 수 있다.
  간헐적인 모델 응답 지연까지 해결됐다는 의미는 아니다.

### 검증 결과와 적용 시 주의

- 최신 자동 검사: **Python 112개 + Node 14개 = 126개 통과**, 생략 없음.
  범위·실행 순서·불확실성·재개·지침 변경의 회귀 검사와 합성 페이지의 실제
  Edge 캡처 검사를 포함한다. [최신 검증 기록](evals/design-workflow-20261009/README.md).
- 10월 6일 합성 사례에서 실제 Codex R 5회, C1 4회, Critic 1회의 검수를 완료했다.
  상태는 `REVIEW_COMPLETE_UNCERTIFIED`, `approved=false`였다. 이전 실패와
  시간 초과·재개 기록을 보존했다. 이는 10월 9일 새 작업 절차의 실제 모델 준수
  증거가 아니다. [병목 보강 기록](evals/harness-bottleneck-20261006/README.md),
  [선행 실패·수정 기록](evals/harness-execution-20261006/README.md).
- 기존 제작용 실행 설정은 `work_kind`와 `proof_target_ids`를 명시해야 한다.
  예전 실행 기록을 새 정책의 성공 증거로 바꾸지 않는다.
  [실행 설정·마이그레이션](skills/joedesign-harness/references/execution.md).
- 코어 `skills/joedesign/`의 바이트, 역사적 증거, 기존 개인 설치본과 제품 프로젝트는
  이번 보강에서 변경하지 않았다. Git 업데이트만으로 설치본이 갱신되지는 않는다.
- 최신 절차에 대한 실제 모델 준수, 실프로젝트 디자인 품질, 전문 검수의 판단 정확도,
  연속 모션 품질과 사용자 수용은 별도 검증 대상이다. 로컬 실행기는 자신의 실행
  순서만 통제하며 외부 에이전트의 임의 편집이나 역할의 실제 준수를 인증하지 않는다.
  인증된 호스트 receipt와 자동 최종 APPROVED는 제공하지 않는다.
- 채택되지 않은 관계 진단·의존성 검사 실험은 복원하지 않았다.
  [기존 채택 판단](evals/harness-v0.1/retention-decision.md)을 유지한다.

### 메인에 함께 포함되는 기존 기반

코어 v0.2는 Product 의미와 승인된 시각 원본의 관계를 구현으로 번역하는 역할을
유지한다. 별도 Harness v0.1은 참조 검색·선택, 계약·상태·증거 연결, RACI 경로,
재작업 및 승인 정책을 제공한다. 메인 병합은 이 이력과 최신 보강을 통합하는
소스 관리 작업이며, 과거 후보 기록이나 제한된 검증을 제품 출시 인증으로 바꾸지 않는다.
기존 설계·검증 기록은 [README](README.md)에서 각 근거로 연결한다.
