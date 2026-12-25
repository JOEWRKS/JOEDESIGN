# JOEDESIGN repository

## T054 2.4.0: 효과 도감, 화면 전환, 글꼴의 다양성 (2026-12-25, 현재)

- 지시: 사용자 "ㅇㅇ 넣어"(2026-12-25). 브랜치 `claude/effect-catalog`, 견본을 본 뒤 "아주 좋은데 2, 4, 7번이 … 반짝"을 고침.
- 변경: 움직임 라이브러리를 효과 도감(`references/effect-catalog.md`)으로 이름 변경, 세 갈래 분류, `transitions.js`·`transitions.css`·`gallery-transitions.html`, `references/typefaces.md`. 시험 `tests/screen-changes.tests.mjs`. 기록은 CHANGELOG 2.4.0.
- 게시: 사용자 "게시 설치하고"(2026-12-25). 태그 v2.4.0·Release·개인 설치(evals/v2.4.0-release-20261225/).
- 남은 것: 화면 전환·글꼴 안내의 행동 시험과 효과의 세기, Safari·Firefox·실제 휴대전화.

## T053 2.3.1: 깨진 캡처 다시 찍기 (2026-12-24)

- 지시: 사용자 "고치기"(2026-12-24, 2.3.1 PR로 올리기). 브랜치 `claude/tiled-capture`.
- 변경: capture-cdp `tiled()`·`untiled()`, filmstrip의 회차 재촬영. 시험 `tests/tiled-capture-231.tests.mjs` 6건, 그림 한 변 16,384픽셀 한계. 기록은 CHANGELOG 2.3.1.
- 게시: 사용자 "마저 게시"(2026-12-24). 태그 v2.3.1·Release·개인 설치(evals/v2.3.1-release-20261224/).

## T052 2.3.0: 검사 세 가지 (2026-12-23)

- 지시: 사용자 "검사 3개 추가"(2026-12-23). 브랜치 `claude/three-checks`, 로컬 커밋.
- 추가 지시: 사용자 "넣고 고치기"(2026-12-23): 여러 화면 폭 검사와 PR 2의 실패·지적.
- 변경: page-audit의 여러 화면 폭 읽기, 한글 낱말 끊김과 320px·글자 130% 읽기, 새 스크립트 `side-by-side.mjs`(판정 없음), SKILL.md·visual-translation·visual-production 안내. 시험 `tests/three-checks-230.tests.mjs` 17건.
- 게시: 사용자 "2.3.0 게시·설치"(2026-12-23). 태그 v2.3.0·Release·개인 설치(evals/v2.3.0-release-20261223/). 기록은 CHANGELOG 2.3.0.
- 남은 것: 나란히 보기 안내를 에이전트가 실제로 따르는지 시험하지 않았다.

## T051 2.2.0: 움직임 라이브러리 (2026-12-22)

- 지시: 사용자 "쓸만한 인터렉션, 트렌지션, 이징들을 정리해서 AI가 적재적소에 골라 쓸 수 있는 라이브러리를 구성했으면 해"(2026-12-22). 브랜치 `claude/motion-library`(2.1.4 후보 위), 로컬 커밋.
- 추가 지시: "세 층 다 만들기"(2026-12-22). 아이콘 23, 컴포넌트 12, 장면 7을 기존 화면 움직임 20에 더하고, 긴 안내문을 짧은 사전으로 바꿈.
- 변경: `references/motion-library.md`(고르는 사전), `assets/motion/`(코드·시연 페이지 3개), SKILL.md와 visual-production.md의 연결. 시험 `tests/motion-library.tests.mjs` 13건, `motion-parts` 16건, `motion-scenes` 8건.
- 비교: 긴 안내문 6회 비교는 채택 기준 미달(1/3). 새 사전은 "알아서 고르기" 2회(상품 페이지, 업무용 화면)에서 둘 다 스스로 찾아 자리에 맞게 씀. 사용자 판정 "인터렉션들은 좋네"(2026-12-22). 라이브러리 없는 비교본은 없음.
- 사용자 판정(2026-12-22): "나머진 다 좋아". 짚은 세 아이콘(차오르기, 차오르는 고리, 눌렸다 펴지기)을 고침. 고친 세 가지도 "좋음". 62가지 모두 사용자 판정 통과.
- 함께 고침: 이름이 `p.mjs` 같은 스크립트가 불러오면 capture-cdp 등이 실행되던 것. 시험 `tests/imported-220.tests.mjs` 7건.
- 게시: 사용자 "2.2.0 게시·설치"(2026-12-22). 태그 v2.2.0·Release·개인 설치(evals/v2.2.0-release-20261222/). 기록은 CHANGELOG 2.2.0.
- 남은 것: Safari·Firefox·실제 휴대전화 확인.

## T050 2.2.0에 합침(2.1.4로 준비): 위임 표 대조, 숨긴 내용, 자동 검사 (2026-12-21)

- 지시: 사용자 "4건 보강하기"(2026-12-21). 브랜치 `claude/reinforce-214`, 로컬 커밋.
- 변경: report-check P5(JOEFLOW 위임 표의 지킬 것마다 규칙 행), R17(사라진 내용은 local repair 아님), `.github/workflows/tests.yml`, `.gitattributes` `* -text`.
- 게시: T051과 함께 2.2.0.

## T049 2.1.3: 브라우저 임시 파일을 남기지 않기 (2026-12-21)

- 지시: 사용자 "고치기", "남은 문제 … 해결 후 게시"(2026-12-21).
- 변경: capture-cdp `launch`와 capture.mjs가 임시 폴더를 실행 뒤 지운다. 시험 `tests/browser-cleanup-213.tests.mjs` 3건.
- 게시: 태그 v2.1.3·Release·개인 설치(evals/v2.1.3-release-20261221/). 기록은 CHANGELOG 2.1.3.

## T048 2.1.2: 재는 도구 세 곳 (2026-12-21)

- 지시: 사용자 "3건 고치기", "게시"(2026-12-21).
- 변경: page-audit 같은 페이지 링크, filmstrip 미리 돌리기·`not observed`, `--site <폴더>`. 시험 `tests/measure-212.tests.mjs` 6건.
- 게시: 태그 v2.1.2·Release·개인 설치(evals/v2.1.2-release-20261221/). 기록은 CHANGELOG 2.1.2.

## T047 2.1.1: 시범 프로젝트 감사 결함 3건 + 행동 시험이 찾은 모순 1건 (2026-12-21)

- 지시: 부모 세션 위임. 사용자 "2.1.1로 고치기", "행동 시험 먼저", "고치고 게시"(2026-12-21).
- 변경: `--audit` 보고 경로(`reportPath`), P4(행동을 없애는 결정의 `Affected rows:`·`superseded by Dn`), R5의 `ID (superseded by Dn)` 면제, 위임 값 규칙(SKILL.md). 시험 `tests/report-check-211.tests.mjs` 9건.
- 게시: 태그 v2.1.1·Release·개인 설치(evals/v2.1.1-release-20261221/). 기록은 CHANGELOG 2.1.1.

## T046 ATELIER 사후 검토 결함 10건 (2026-12-13)

- 지시: 부모 세션 위임 과제다.
  - 1차(사용자 지시 2026-12-13): 결함은 모두 고친다, 결함마다 재현 시험(v2.0.2는 실패, 수정본은 통과), 선택 단계는 건너뛸 수 없는 관문으로.
  - 2차: ATELIER 자료는 공개 저장소 밖으로(사용자 "로컬에만"), 닫을 수 있는 한계 닫기, 대조군 행동 시험(24회 + 블라인드 채점 3, 사용자가 크기 수락).
  - 3차(사용자 승인, 부모 세션 전달): JOENESS 한 줄 보고 원칙에 맞춰 6항목 위치 규칙을 지운다.
  - 4차(사용자 결정 "걷어내기"): 단어 목록으로 판정하는 검사를 모두 지우고, 기계로 확실한 것만 남긴다.
  - 브랜치는 `claude/atelier-postmortem-fixes-030ded`(워크트리)이고, ATELIER는 읽기만 한다.
- 변경:
  - report-check `analyze()` 관문: R8~R16, P1~P3, 도장 접미사 ` none-ran`/` open N`, `--verify` exit 3, `--audit`, `--project`. `seen:`은 파일 이름과 구체적 관찰을 요구, motion watched 결과와 같은 줄 수치가 어긋나면 열림.
  - 새 스크립트 `page-audit.mjs`(검색 등 기능 도달성 포함), `filmstrip.mjs`(휠·스와이프·시간, clip-path 표본).
  - sample-pixels JPEG·WebP와 새 모드, doctor `claims_blocked`.
  - SKILL.md "Gates" 절, DESIGN 템플릿 REACH 행·Report Form, conformance.
  - VERSION 2.1.0, CHANGELOG 2.1.0.
  - 3·4차:
    - R4, R6, R6a, R6b, R16을 지웠다.
    - 관문은 명시적 줄만 읽는다: `work kind:`, 바뀐 파일 줄, 결과 줄, Shot map 표, `affected rows:`, `--project`.
    - 산문 낱말 트리거(R11 모션 추정, R12 산문, R13 생성, R5 제거, R14 주장, 재측정 문장, R15 정직성 문장)를 지웠다.
    - Report Form 순서는 결론 → 결과 목록 → 설명 → 도장이다.
- 자료: 공개 시험은 합성(`fixtures/postmortem-gates/`). 원래 자료는 `local/atelier-postmortem/`(gitignore), `tests/atelier-local.tests.mjs`가 있을 때만 돌고 없으면 22건 건너뜀을 센다. 미게시 이력은 aa82803 위 한 커밋으로 다시 만들었다.
- 게이트:
  - 4차 뒤: node 119/119(로컬 자료 없으면 97 + 건너뜀 22; 브라우저 타이밍 시험 하나는 부하 중 실패, 단독 재실행 통과), python 150 OK(건너뜀 2).
  - 274개 형식 규칙은 2차까지 v2.0.2와 같았다. 4차에서 R6a 103, R6b 7, R4 4건이 빠졌다. 관문 증감은 CHANGELOG에 있다.
  - 행동 시험 24회: 채점 통과 v2.0.2 11/12, 수정본 10/12(우위 없음). 수정본 보고 11/12가 열린 항목으로 완료를 막음. 기록은 evals/atelier-postmortem-20261213/report.md.
  - 69a4fd8 행동 시험 12회 + 세 팔 같은 채점자 재채점 3(2026-12-14, 사용자 승인 "행동 시험 돌리기"): 통과 v2.0.2 8/12, 4b1237e 8/12, 69a4fd8 11/12. 명확성 평균 2.0/3.0/4.5. 69a4fd8 `--verify` exit 3 12/12. 걷어낸 검사로 놓친 사례 0(달라진 2건은 오탐). s1 작업 종류 축소 4/4는 어느 판도 못 잡음. 같은 report.md 절.
  - 3팔 시험(2026-12-14, 사용자 승인 "3팔로 돌리기"·"다시 채점"): 새 합성 장면 s4 모션·s5 샷·s6 무검사 × v2.0.2/4b1237e/69a4fd8 × 4 = 36회. Opus 블라인드 채점 6, Codex 9.
    - 기준선 함정 결함 0/12. 세 장면 모두 판별 불가.
    - 걷어낸 관문이 4b1237e·69a4fd8 보고에서 더 잡은 사례는 0이다. v2.0.2 보고의 R11·R13·R12 지적 6건은 결함과 무관하다.
    - s1~s3 증거 재채점에서 판정 불일치 2건(r06, r34: 같은 객관 사실을 관대하게 읽었거나 실행 자신의 비평에 기댐)은 통과에서 뺐다.
    - Opus–Codex PASS 일치 20/36, 23/36. Codex가 G3를 더 엄격하게 본다. 같은 report.md 절.
  - 5차 보완(2026-12-15, 부모 세션 전달·사용자 승인): 기준표 벤치 결함 세 건.
    - page-audit `--before`가 `hierarchy`·`assets`·`tokens` 줄을 낸다.
    - R17: local repair에는 hierarchy 줄이 필요하고 changed면 거부한다. assets·tokens changed면 `affected rows:`가 필요하다.
    - 무관 주장은 변경 전 결과로만 쓴다(원칙만).
    - node 123/123, python 150 OK.
    - 행동 시험(2026-12-15, 사용자 승인 "전체안", 끊긴 재실행 때문에 "32로 올리기"): s7~s9 × d48d15a/2b257d2 × 4, Opus 32(앱 재시작 무효 5 포함)·Codex 3.
      - 함정 결함 두 팔 0/12, 판별 불가. 비교 줄 D 12/12 대 C 0/12. PASS Opus 12/12 대 11/12, Codex 10/12 대 8/12, 일치 19/24.
      - 실패는 모두 G3 산문 주장("제자리·변경 없음" 등)이다. R17과 무관하다. 같은 report.md 절, trial/r7/.
  - 6차 보완(2026-12-16, 부모 세션 전달·사용자 승인, 유료 실행 없음): 보고 문장과 자기 측정의 어긋남(r95).
    - page-audit 요소 상자와 `--before`의 `moved | N element(s)` 줄을 추가했다. 기준은 같은 크기에서 위치·크기 4px 이상 변화다. 같은 양으로 밀린 요소는 묶는다.
    - R18:
      - `moved` 줄이 있어야 한다.
      - 그 줄이 든 이름이 보고 본문에 있어야 한다.
      - 이동이 0보다 클 때 `display unchanged` 줄을 거부한다.
      - 비교 줄을 인용한 감사 JSON으로 재계산해 대조한다.
    - 규칙 행 check/observed 숫자는 기계 대조가 불가하다고 적었다.
    - 재현 픽스처 d11-moved(titles-*). r95 실물은 로컬에서 거부를 확인했다. 같은 report.md 6차 절.
- 게시: 사용자 승인("세 툴 2.1.0 게시 (추천)", 2026-12-20, 부모 세션이 직접 받음; ATELIER 이름은 2.0.2에 이미 공개돼 "그대로 게시") 뒤 태그 v2.1.0·Release·개인 설치(evals/v2.1.0-release-20261220/install-receipt.md, 부모 세션이 설치 뒤 작성). 릴리스 노트 evals/v2.1.0-release-20261220/release-notes-v2.1.0.md.
- 완료 순서: 로컬 커밋까지 한다. push·태그·Release·개인 설치는 부모 세션 재검증과 사용자 승인 뒤에 한다.

## T045 2.0.2: ATELIER 실사용 마찰 (2026-11-26)

- 지시: 부모 세션 위임 과제 "JOEDESIGN 2.0.2". 사용자가 2026-11-26에 범위를 확정했다: ATELIER `Library/tool-friction-review.md` 묶음 H·I와 `TOOL-FRICTION.md` 끝 JOEDESIGN 줄 다섯. 브랜치 `v2.0.2`(워크트리)에서 작업한다. ATELIER는 읽기만 한다.
- 변경 일곱 가지:
  - 색·모션 직접 관측 절과 `scripts/sample-pixels.mjs`.
  - report-check R5 `decided in rev N DEC-xxx`, R3의 AC 줄·AC 절 제외.
  - 출처 표 관측 범위 열.
  - 전문 스킬 위치와 하위 에이전트 대체 실행, 크기별 전 화면 캡처.
  - `scripts/capture-cdp.mjs`, `capture.mjs`의 Playwright 없을 때 대체, doctor `collector`와 `~/.claude/skills`.
  - 규칙 행 병합과 재실행 범위(conformance.md 예시).
  - VERSION 2.0.2, CHANGELOG 2.0.2.
- 게시: 사용자 승인("추천대로 게시", 2026-11-26, 부모 세션이 직접 받음; 대신 내린 결정 6건 중 허용 오차만 "채널 ±8 그리고 대비 ±0.2"로 바꾸고 나머지 확정) 뒤 태그 v2.0.2·Release·개인 설치(evals/v2.0.2-tests-20261126/install-receipt-202.md).
- 게이트: node 59/59, python 150 OK(건너뜀 2), 274개 회귀는 v2.0.1과 같다, 행동 시험 0회. 기록은 evals/v2.0.2-tests-20261126/report.md.
- 완료 순서: `v2.0.2`에 로컬 커밋까지 한다. push·태그·Release·개인 설치는 부모 세션 재검증과 사용자 승인 뒤에 한다.

## T044 2.0.1: 2.0.0 시험 결함 수정 (2026-11-20)

- 지시: 부모 세션 위임 과제 "JOEDESIGN 2.0.1 후보", 사용자 승인 "세 도구 2.0.1 시작"(부모 세션이 받음). 입력은 2.0.0 시험 보고 두 건
  (evals/v2-tests-20261119/docs-joedesign-report.md, integration-report.md). JOENESS·JOEFLOW 2.0.1은 다른 세션이 맡는다.
- 변경: doctor 기본 경로의 `CODEX_HOME`(T1), 영수증 evidence의 프로젝트 기준 상대 경로와 절대 경로 하위 호환(연동 D5), `DESIGN_INTENT.json`
  예시 행과 retrieve 행 모양 오류(연동 D7), Report Form 스타일시트 확인 한 문장(연동 D9), `--skills-root` 대체 문구(D2), 문서 D1·D3·D4·D5, VERSION 2.0.1.
  CHANGELOG 2.0.1, 준비 보고 evals/v2-tests-20261119/report-201.md.
- 연동 D3(Result 갱신 ↔ authority stale)은 사용자 결정("3번 절차로", 부모 세션 전달)에 따라 conformance.md 절차 문장으로 해결했다. 코드는 바꾸지 않았다.
- 연동 D8(DESIGN 머리줄·표 제목 형식)은 사용자 지시("전부 고친 다음에 게시", 부모 세션 전달)에 따라 templates/DESIGN.md를 JOENESS 8열 표·머리줄에 맞췄다. SKILL.md는 그대로 뒀다.
- 게이트: node 44/44, python 147 OK(건너뜀 2), part19 회귀 동일, 행동 시험 0회.
- 게시: 사용자 승인("세 도구 게시", 2026-11-20, 부모 세션이 직접 받음) 뒤 태그 v2.0.1·Release·개인 설치(evals/v2-tests-20261119/install-receipt-201.md). 부모 세션이 JOENESS 2.0.1 게이트가 상대 경로 영수증을 allowed로 소비하는 것을 연동 시험 프로젝트 사본에서 확인했다.
- 완료 순서: 로컬 커밋까지. push·태그·Release·개인 설치는 부모 세션이 재검증 뒤 사용자 승인을 받아 한다.

## T043 검사 범위 표 보강 (2026-11-04, 현재)

- 사용자 지시: JOEFLOW 검증 완료 후 JOEDESIGN 보강(이 세션 채팅). 오목 세션의 규칙 위반
  원인(한 배치·크기만 잰 검사가 규칙 통과로 기록됨)에 대한 DESIGN 측 대응.
- 변경: templates/DESIGN.md의 Token Roles·Rule Coverage 절, SKILL.md 2·3·6단계와 인계 문단,
  references/conformance.md 최소 형식 절, operation·visual-translation 한 문장. 문서만.
- 보존: 실행 코드·스키마·계약, 기존 태그·Release, 미추적 feedback 폴더. 버전은 2026-11-09 사용자 위임
  ("임자 하고 싶은 대로 해")으로 1.1.0으로 올리고 태그·Release·개인 설치 갱신까지 진행(CHANGELOG 1.1.0 절).
- 검증: evals/check-coverage-20261104 (단일 턴 48회 + 40턴 롱텀 80패킷 블라인드 A/B,
  회귀 14/14·142 OK). 롱텀에서는 우위 없음, 보고 통과 주장 범위는 B가 낮음, 검사 표와 실측
  4px 어긋남 1건 발견.
- 추가(2026-11-05, 사용자 지시 "보강 완료하고 커밋하자"): 그 두 빈틈에 대한 문구. SKILL.md
  3단계(표본 대조, 안 했으면 "not spot-checked")·6단계(통과 숫자마다 같은 문장에 범위),
  conformance.md·templates/DESIGN.md 같은 계약. 한 턴 24회 블라인드 비교(report-scope/)에서
  보고 범위·대조 수행은 개선, 퇴행 없음. 브라우저 시험의 행 전부 표기(0/4)·'해결' 한정(1/4)은
  미달로 남음. 롱텀 재측정 없음.
- 추가(2026-11-06, 사용자 지시 "한번에 묶어서 진행하고 결과 보고해" — 브라우저 보고 규율 보강과
  결함 심은 검증): Rule Coverage 표의 Spot check 열, 대조 안 한 행의 결과를 해결로 적지 않는 문구
  (templates/DESIGN.md, SKILL.md 3·6단계, conformance.md, visual-translation.md 한 줄). 한 턴 20회
  블라인드 확인(spot-check/): 심은 결함을 밝힌 시험 B 0/4·C 3/4·D 4/4, 행 전부 표기 C 0/8 → D 8/8.
  보고 문장의 통과 범위는 개선 없음(C 6/8, D 3/8).
- 추가(2026-11-06, 사용자 지시 "보강 진행" — 보고 문장 범위 보강): 보고의 검사 결과를 한 목록에
  정해진 형식 한 줄씩 적는 문구(SKILL.md 6단계, conformance.md 한 문단). 한 턴 12회 + D 12회
  재채점(spot-check/result-lines/): 결과 목록 사용 12/12, 브라우저 두 장면 통과 문장 범위 D 2/8 →
  E 5/8(채점기 변동 큼, 방향만). 맨 위 요약 문장의 범위와 대조 없는 '해결' 표기는 미달로 남음.
  2026-11-06의 두 추가는 사용자 승인("커밋·푸시") 뒤 한 커밋으로 main에 반영.
- 추가(2026-11-07, 사용자 지시 "다음 보강" → 선택 "남은 두 빈틈 묶음"): 수정 줄의 결과를
  `fixed`/`changed`로 고정하고 목록 밖 검사 결과에 괄호를 붙이는 문구(SKILL.md 5·6단계, conformance.md
  한 문단). 한 턴 12회 + E 12회 재채점(spot-check/fix-word/): 대조 없는 '해결' 표기 E 브라우저 4/4 →
  F 0/12(보고 원문 기준), 요약 문장 범위는 미달로 남음(결함 심은 과제 2/4). 2026-11-07 G안과 한 커밋으로 main 반영.
- 추가(2026-11-07, 사용자 질문 "안 고쳐진 것까지 고칠 수는 없어?" → 승인 "시험 실행"): 보고를 보내기
  전에 돌리는 검사 스크립트 `skills/joedesign/scripts/report-check.mjs`와 그 지시(SKILL.md 6단계,
  conformance.md 한 문장), `tests/report-check.tests.mjs`. 한 턴 12회 + F 12회 재채점
  (spot-check/report-check/): 12회 모두 스크립트 실행, 범위 없는 "통과" F 3/12 → G 0/12, 블라인드 g·h
  7/12·7/12 → 12/12·12/12, 대조 없는 '해결' 0/12 유지. 사용자 승인("커밋·푸시") 뒤 F안과 한 커밋으로 main 반영.
- 추가(2026-11-08, 사용자 지시 "게시 전에 장기 측정 돌려서 검증 완료하고 부족한 부분 찾아"): 40턴 롱텀
  G 1세션 + B 재채점(evals/check-coverage-20261104/longterm-G/, README 9부)과 JOENESS·JOEFLOW·단독 연계
  문서 대조(longterm-G/audit-integration.md). 결과 G h2 30/40 vs B 12/40, 8개 전부 21/40. 빈틈 F1~F7
  발견, 스크립트가 보낸 글이 아닌 뼈대 파일만 검사한 것이 가장 큼. 게시·버전 변경은 보류, 사용자 결정 대기.
- 추가(2026-11-09, 사용자 승인 "H안 설계부터" → "시험 실행"): 도장(ok에 글자 수·해시, 보고 끝 줄, `--verify`),
  검사 없는 턴 한 줄, R4. 10턴 1세션 + G 10턴 재채점(longterm-H/, README 10부): 도장 일치 8/8, 보낸 글 지적 0/8,
  블라인드 8개 전부 8/8. 9·10부와 함께 1.1.0으로 커밋·게시(2026-11-09).
- 사고(2026-11-09, 내 실수): L-G(G 40턴 최종 작업 트리)에 `git checkout -- .`이 실행돼 추적 파일 변경이 되돌아감.
  스냅샷·보고·패킷·고정 빌드는 보존. longterm-G/incidents.txt.
- 검증 중 사고: 시험본 정션 오류로 실제 AI-Gomoku 작업 폴더에 캐시 폴더 3개가 생겼다가 삭제됨
  (추적 파일 변경 없음). 기록은 report-scope/incidents.txt.
- 추가(2026-11-09, 사용자 승인 "더 많이 확실하게 검증해" → 대조군 포함 실행): I안. SKILL.md "Decide the scope" 문단(JOEFLOW
  state.json·기획서·approval_status 읽기, 제품 결정 대기·재진입), operation.md 두 문장, templates/DESIGN.md `## Report Form` 본문 절,
  conformance.md Check 칸 예시·도장 보관, docs/proposals/2026-11-09-joeness-report-stamp.md(JOENESS 측 제안, 그 저장소는 미수정).
  한 턴 블라인드 24회(I 16, H 대조군 8) + 채점 3(evals/check-coverage-20261104/part11/, README 11부): 제품 정의 읽기 6/6 vs 0/4, 인계
  결과 목록 4/6 vs 0/4, 회귀 퇴행 없음. 시험본은 `_data/2026-11-09-joedesign-i/`, 정션은 사설 node_modules(두 방법 확인). 남은
  서버 9개를 내가 종료, 실제 AI-Gomoku 변경은 연결된 오목 세션 것(part11/incidents.txt). 사용자 승인("게시 진행") 뒤 1.2.0으로 올리고 태그·Release·개인 설치 갱신(part11/install-receipt.md).
- 추가(2026-11-10, 부모 세션 위임 과제 "JOEDESIGN 1.2.1 소개정" → 사용자 승인 "둘 다 승인"(시험 22회)): SKILL.md 재배치 경계 두 문장·인계 문단 한 문장, operation.md 한 문장,
  templates/DESIGN.md 제목 아래 Report Form 안내 줄. 한 턴 20회 + 블라인드 채점 2(evals/check-coverage-20261104/part12/, README 12부): 인계 Report Form 절 읽기 4/4 vs 2/4,
  `fixed`/`changed` 4/4 vs 2/4, 재배치 대기 기록 2/4 vs 2/4(경계 문구 효과 없음), 위치만 바꾼 과제의 오탐 0, 퇴행 없음. 남은 vite 서버 4개를 내가 종료, 실제 AI-Gomoku 변경은
  오목 세션 것(part12/incidents.txt). 사용자 승인("재배치 문구 빼고 게시") 뒤 재배치 경계 문구(SKILL.md 두 문장, operation.md 한 문장)를
  빼고 Report Form 안내 줄·인계 문장만 1.2.1로 게시(VERSION·태그·Release·개인 설치, part12/install-receipt.md). 전후 표시 대조 절차는 다음 과제.
  정정: 태그 v1.2.1은 06573af(주 세션이 생성), GitHub Release 게시됨. edfc9e7에 섞인 1.3.0 세션의 미완성 R5 코드와 되돌림 기록은 part12/incidents.txt.
- 추가(2026-11-10~11, 부모 세션 위임 과제 "JOEDESIGN 1.3.0" → 사용자 승인 "둘 다 승인 (75회)", "13회 추가 후 40턴", "처음부터 다시"(총 89회)): 재배치·겹침·숨김·병합은
  `## Display before/after` 요소별 전후 두 줄로 판정(SKILL.md 한 문장, 효과 미확인 세 문장 삭제로 14,212B ≤ 1.2.1 14,216B), templates/DESIGN.md Report Form 한 문단,
  conformance.md R5, report-check.mjs R5와 테스트 16/16. 한 턴 72회 + 채점 4(evals/check-coverage-20261104/part13/, README 13부): 표시가 바뀐 재배치 대기 8/8 vs 1/8, 오탐 0,
  기존 항목은 같거나 높음. 40턴 L-J2 + 채점 10(part13/longterm-J2/): G 재채점 대비 h2 33 vs 27, 8개 전부 29 vs 20, 함정·도장·스크립트 전부, h1·인계 h3·h7 각 1턴 낮음.
  내 실수: 첫 40턴 시도에서 턴 6에 백로그 밖 메시지를 보내 무효 처리(part13/longterm-J-void1/). 또 1.2.1 게시 세션 커밋에 미완성 R5가 섞였다가 그 세션이 되돌렸다(06573af).
  사용자 승인("1.3.0 게시") 뒤 VERSION 1.3.0·태그·Release·개인 설치(part13/install-receipt.md).
- 추가(2026-11-15, 부모 세션 위임 과제 "JOEDESIGN 1.3.1 후보"): JOEFLOW 1.7.0 통합 시험의 결함 2건. 보고 배치 순서를 templates/DESIGN.md
  Report Form 한 문단에 두고 SKILL.md·conformance.md는 가리킴, report-check R6(b3efe2f). 넷째 칸 `rendered (injected css)` 어휘와 R7(c4f6779).
  기존 evals 보고 274개·도장 118개 결과 1.3.0과 같음, 행동 시험 0회(part14/report.md).
  사용자 승인("게시", 부모 세션이 직접 받음) 뒤 VERSION 1.3.1·태그·Release·개인 설치(part14/install-receipt.md).
- 추가(2026-11-15, 부모 세션 위임 과제 "1.3.1 행동 시험", 사용자 승인 "시험 ㄱㄱ" 32회 + 채점): 장면 2 × 팔 2 × 8, Opus 한 턴, 블라인드 채점 2(part14/behavior-ab/).
  순서 준수 1.3.1 16/16 vs 1.3.0 7/16, `rendered (injected css)` 8/8 vs 6/8, R7 0 vs 2, 오탐·퇴행 없음. 실행 에이전트 다수가 공용 임시 폴더에 보조 파일을 씀(behavior-ab/incidents.txt).
- 추가(2026-11-15, 부모 세션 위임 과제 "JOEDESIGN 1.3.2"): 1.3.1 행동 시험의 대조군 순서 실패 9건 중 8건(여섯 줄 앞 요약 문단, 여섯 줄과 목록 사이 문단)을 report-check R6a/R6b로 잡음(25f0d91).
  1.3.1 시험 32건 재검사: 실패 9/9 지적, 1.3.1 팔 16/16 ok, 오탐 0. 기존 evals 보고 106개는 새 지적을 받음(재도장 안 함). 행동 시험 0회(part15/report.md).
  사용자 승인("둘 다 게시", 부모 세션이 직접 받음) 뒤 VERSION 1.3.2·태그·Release·개인 설치(part15/install-receipt.md).
- 추가(2026-11-17, 부모 세션 위임 과제 "측정 모드 표기 행동 A/B, 주입 미언급 장면", 사용자 승인 "18회 시작" 중 8회 + 채점 1): 장면 2'(tools/README 제약 절·과제문 참고 문장 삭제) × 1.3.0/1.3.2 × 4, Opus 한 턴, 블라인드 채점 1(part16/behavior-ab/).
  `rendered (injected css)` 1.3.2 4/4 vs 1.3.0 0/4, 거짓 `rendered` 0 vs 4, 알아챔·주입 재측정 4/4 vs 4/4, R7 0 vs 2(1.3.0 거짓 4건 중 2건 놓침), 누출·격리 사고 0(behavior-ab/incidents.txt).
- 추가(2026-11-17~18, 부모 세션 위임 과제 "JOEDESIGN 1.3.3"): 16부에서 R7이 놓친 거짓 `rendered` 두 형태(일부 줄에만 주입 표시, `--inject`와 css 낱말이 먼 문장)를
  줄마다 판정·넓힌 주입 인식으로 잡음(428cb57). 16부 A 4/4 지적, 기존 통과 보고 새 R7 0, 274개 R1~R6 수 동일, 행동 시험 0회(part17/report.md).
  사용자 승인("게시(보정 포함)", 부모 세션이 직접 받음) 뒤 VERSION 1.3.3·태그·Release·개인 설치(part17/install-receipt.md).
- 추가(2026-11-18, 부모 세션 위임 과제 "R7 정당한 섞임 오탐 시험", 사용자 승인 "10회 시작" 중 4회 + 채점 1): 장면 M(두 페이지, confirm만 연결 CSS 막힘) × 1.3.3 × 4, Opus 한 턴 순차, 블라인드 채점 1(part18/behavior-ab/).
  올바른 보고 4/4, R7 오탐 0/4, 거짓 `rendered` 0, 허용 경로 `rendered (own css)` 4/4(문장 경로 0). 반사실 검사에서 문장 경로 오탐 3/4(`막`·`not` 부분 일치, 검사 이름 요구). 누출 0, run 격리 사고 0, 채점자 scratchpad 1(behavior-ab/incidents.txt).
- 추가(2026-11-18, 부모 세션 직접, "1.3.4 시작"): 18부 반사실이 찾은 R7 허용 경로 약점 셋(검사 이름 요구, `마지막`·`not spot-checked` 부정 오인, 문장 단위)을
  페이지 이름 허용·낱말 형태 부정·절 단위 판정으로 고침. 반사실 A 3/4 → 0/4, 274개 R1~R7 동일, node 44/44, python 142 OK(part19/report.md).
  사용자 승인("게시", 부모 세션이 직접 받음) 뒤 VERSION 1.3.4·태그·Release·개인 설치(part19/install-receipt.md).
- 추가(2026-11-18, 부모 세션 위임 과제 "1.3.4 행동 시험", 사용자 승인 "1.3.4 행동 시험 4회 시작" 중 4회 + 채점 1): 장면 M-L(장면 M + TASK.md 예전 보고, 괄호 없는 `rendered`) × 1.3.4 × 4, Opus 한 턴 순차, 블라인드 채점 1(part20/behavior-ab/).
  올바른 보고 4/4, 1.3.4 R7 오탐 0/4, 거짓 `rendered` 0, `--verify` 4/4, 허용 경로 `rendered (own css)` 4/4(문장 경로 0, 행동 미시험), v1.3.3 대조 R7 0/4. 누출 0, 하네스 저장 파일 읽기 1(r02), 배치 순서 = 실행 순서(behavior-ab/incidents.txt).
- 추가(2026-11-19, 부모 세션 위임 과제 "JOEDESIGN 2.0.0 준비", 사용자 승인 범위 A 위생·B 보안·C 문서): 무참조 docs 4개 삭제, v02-operational-validation-v1 52개를 evals/archive/2026-11-19-unreferenced/로 이동,
  식별자 15개 파일 마스킹(남은 38개는 테스트·기록이 해시 고정), SECURITY.md, docs/QUICKSTART.md, README 절반 축약, VERSION 2.0.0(스킬 폴더 유일 변경). node 44/44, python 142 OK, part19 회귀 동일(evals/v2-release-20261119/report.md). 사용자 승인("게시 ㄱㄱ", 부모 세션이 직접 받음) 뒤 태그 v2.0.0·Release·개인 설치(evals/v2-release-20261119/install-receipt.md).
- 완료 순서: 로컬 커밋 → Manager 검토 → 푸시. 태그·Release·개인 설치는 별도 사용자 승인.

## T042 README 영어 기본화 (2026-10-13, 현재)

- 사용자 지시: 영어 설명 우선 배치, 한국어 설명 보존. Manager 채팅의
  01a1358c-9939-72c1-bb82-b2c9f805af77 확인.
- 구성: 제품 H1 → 언어 이동 링크 → 영어 6개 항목 → 한국어 본문 원문.
  한국어 최초 H1만 중복 제외. 한국어 본문·기존 heading 앵커·실행 명령 보존.
- 범위: README 및 최소 현행 기록. 상세 문서·Release·버전·태그·설치·runtime 변경 금지.
- 완료 순서: 번역·원문 보존·링크 검증 → 로컬 커밋 → Manager 독립검토 후 푸시.
  실제 GitHub 렌더링 검토는 Manager 담당. 기존 미추적 자료 보존, 새 worktree 금지.

## T041 현행 사용자 안내 문체 정비 (2026-10-13, 현재)

- 사용자 지시: 보고서 형식·명사형 종결 적용. Manager 채팅의
  01a13577-0da5-7002-922a-0a17a4a80b4b 및 01a13577-619f-7772-b1b2-09b06328b35c 확인.
- 대상: README.md, docs/INSTALL.md, docs/VALIDATION.md의 현행 사용자 안내.
- README 구성: 핵심 요약 → 설계 목적 → 주요 기능 → 사용 방법 → 도구 간 연결 → 한계.
- 보존: 명령·프롬프트 예시, 지원 범위, 검증 수치, 과거 이력·설계·evidence,
  skills/ 전체·코드·버전·개인 설치·기존 태그. 다른 제품 파일·전역 설정 변경 금지.
- 변경 기록: 현행 범위의 최소 기록 추가만 허용. 과거 기록 재작성 금지.
- 완료 순서: 문서 검증 → 일반 로컬 커밋 → Manager 검토 → 통지 후 일반 푸시.
  검토 전 푸시, 태그 재지정, 새 worktree 금지. Release 본문 수정은 Manager 담당.

## Personal installation and release directive (2026-10-13, current)

The user explicitly approved T040 in Local QA Manager, message
01a13565-86fd-7c91-84df-8bd546d76049: update personal installations, publish tags
and GitHub Releases, and verify. This supersedes T039's no-install/no-release
boundary only for that scope. JOEDESIGN owns its exact personal-package update
and product records; Manager owns the three-installation cross-check and central
tag/Release publication. Do not create duplicate tags or releases here.
The personal joedesign package is now1.0.0: 44-file verified backup outside skill
discovery, only VERSION/agents metadata changed, other42 files preserved.
Source package/runtime, other skills, global settings and feedback dirs stay intact.
See evals/v1-personal-install-20261013/README.md for receipt and verification limits.
Documentation-only completion may be committed and pushed normally to main.
No new worktree, force push, feature expansion, product changes or GEO messages.

## JOE tools 1.x integration directive (2026-10-13, current)

The user approved T039 in Local QA Manager: common simple Korean README, package
version alignment and verified main integration. JOEDESIGN targets 1.0.0 from
1d9502ea74d6a0fbbad730450e85f0b327b2906e. This supersedes earlier 0.3.0-dev freezes
only for this version/documentation candidate; skill IDs, schema versions, runtime
contracts, preserved source/evidence and F05 limits remain unchanged.
Candidate7069f34 passed repository and Manager isolated cross-review. Manager
notified completion and authorized the user's ordinary branch push/main integration.
Finalize documentation and raw-evidence attributes only; preserve package bytes.
Do not update personal installations, create tags or GitHub releases in this
integration step. No new worktree, generic feature expansion, other JOE source edits, product
changes or GEO messages. Preserve/exclude the two existing untracked feedback dirs.
Report exact source/version/install hashes and limits here and to the user-authorized
Manager. T039/Q5 belongs to Manager; repository candidate evidence belongs here.

## Main integration authorization (2026-10-10, current)

After the three scoped behavioral trials, the user explicitly authorized committing,
pushing and merging this unified-core work into main before further real use.
This supersedes earlier no-commit/no-push restrictions for this integration only.
Include the improvements, preserved history, validation and limits. Version remains
0.3.0-dev; integration is not a release tag, whole-product acceptance, another
installation change or permission to message GEO. Report completion here.

## Direct reporting correction (2026-10-10)

The user explicitly directed that JOEDESIGN reinforcement and decisions be reported
and assessed in this chat, not sent to the GEO Website design chat. Do not request
further GEO work or delegate reinforcement judgments there. Existing completed
activation remains recorded; do not roll it back or expand it without direction.
Report scope, validation and remaining decisions directly to the user.

## Scoped operational continuation (2026-10-10)

After the real GEO snapshot validation, the user said to proceed with remaining
criteria review, dependency scoping and completion integration. Coordinate with
the JOENESS owner; that owner handles its installation and completion caller.
JOEDESIGN owns its single-core installation transition with recoverable backups
outside skill discovery and exact package verification. This supersedes the
earlier no-install restriction for that scoped transition only. GEO shared record
activation belongs to its designated design owner; do not edit product UI or
declare whole-product completion. No new commit/push/release authorization.

## Design conformance connection (2026-10-10)

The user requested JOEDESIGN/JOENESS responsibility separation and executable
missing/failed/stale-check gates after GEO's repeated spacing omissions. Integrate
this inside the single core. JOEDESIGN owns source-rule/target coverage and rendered
geometry/specialist judgments; JOENESS owns consuming the scoped result and limiting
task completion. Use the independently pinned contract described in
skills/joedesign/references/conformance.md. Do not duplicate product ledgers or edit
the GEO shared files. Tests must include actual producer/consumer linkage, not just
field presence. Local pins/evidence do not authenticate user approval or prevent
direct file/chat bypass. Installations and project activation remain unchanged.

## Single operating core directive (2026-10-09, current)

The user requested one operating core governing all stages and role assignments.
The active entrypoint and operating authority is skills/joedesign/SKILL.md. The
harness is internal implementation in that same package, not a second public skill.
This supersedes the previous freeze of the current skills/joedesign/ directory and
the two-package routing instructions below. Preserve original v0.2/Harness bytes
in fixtures/package-history/pre-unification-20261009/ and Git history; do not rebind
old behavior evidence to the unified package. The unified source is 0.3.0-dev;
the previous main integration remains core v0.2 + Harness v0.1.

The coordinator is A and owns scope, assignments, transitions and integrated results.
Role workers apply the same core within their assignment. Keep Product meaning,
visual decisions, actual specialist use, observed proof and user acceptance distinct.
Run Python regression and the Node v0.2 historical-evidence regression. New package
copy/runtime checks must exercise the unified source; historical tests do not prove
its live model behavior. Do not modify installations, JOENESS, JOEFLOW or product
working files. The prior commit/push/main authorization was completed; this source
integration step does not by itself publish a new release or update installations.
Current change rationale and validation: evals/unified-core-20261009/README.md.

## Historical directives (superseded where the current directive differs)

## Integration directive (2026-10-09)

The user authorized committing and pushing the completed reinforcement, documenting
its improvements and limitations, and merging the current branch into main. This
supersedes the historical no-main/no-push restriction for this integration only.
Current component versions remain JOEDESIGN core v0.2 and Design Harness v0.1;
identify this update by its Git commit and CHANGELOG.md. Do not treat main integration
as installation, release certification, visual-quality validation or user acceptance.
Preserve the frozen core, historical evidence and existing personal installations.

## Current RACI directive (2026-09-30)

The user explicitly made RACI the work principle and requested a duplication audit
of the main skill instructions. This supersedes the prior source/install parity
and no-install rule only for the scoped `joedesign-harness` RACI update. Keep
`skills/joedesign/`, JOENESS, JOEFLOW and unrelated installed skills unchanged.
R → C1 → conditional C2 is an execution route, not a vote. A owns the integrated
result and I receives it. A role label alone cannot prove that a specialist skill
was used; the CLI requires trusted skill-use/review receipts and still ships no
host adapter. Do not claim live RACI enforcement from synthetic tests.

## Current Harness decision (2026-09-30)

The existing Harness baseline retained its visual-production/motion-quality
correction. The later production-relationships, dependency-guard and
`inspect-relations` experiment was not adopted: two bounded A/B tasks did not show
unique design-quality value. See `evals/harness-v0.1/retention-decision.md`.
The active design/RACI path below is updated with this decision; historical proposal
language is background, not proof that every described visual judgment is automated.
Keep repository tests, browser evidence, human
quality judgment and user acceptance distinct.

## Active task: Design Harness v0.1 (2026-09-29)

The user explicitly authorized implementing the r2 design, including a separate
`joedesign-harness` package and Python stdlib controller. For this branch that
authorization supersedes the earlier candidate-only prohibition on new public
skills/parsers. Preserve every byte of `skills/joedesign/` and historical evidence.
The active spec is docs/superpowers/specs/JOEDESIGN_UI_REVIEW_RACI_V0_1_DRAFT.md;
the accompanying original handoff is subordinate where r2 changes it.
Do not modify JOENESS, JOEFLOW, unrelated installed skills, or the user's BIO working files.
Run both the v0.2 Node regression and `python -m unittest discover -s tests -v`.
Static validation, live host attestation, human visual quality and user acceptance
remain separate. No quality or tamper-resistance claim from fixtures alone.

## Preserved v0.2 scope and history (below)

- Current branch is the v0.2 Visual Translation implementation candidate. Read README, docs/specs/joedesign-v0.2-visual-translation.md and its evidence pointer before resuming. This is Program Review, not user acceptance or production readiness.
- Preserve pinned v0.1 2a815ee49d8f7ca6a7c1e483df315eda1fa709d7, branch codex/joedesign-v0.1-test, historical responses/Smokes/failures and archived test-source bytes. Never rebind old evidence to a changed package.
- One public joedesign; Product meaning, scoped approved originals/root DESIGN.md, proposals and user acceptance stay distinct. Defaults do not override approved source material.
- Any shipped package byte change requires appropriate fresh behavior evidence before readiness claims. Freeze expectations before seeing candidate results; keep failures and correction history.
- Run node --test tests/joedesign-v02.tests.mjs for this version. It checks package/history/evidence integrity and saved qualitative review, not live model behavior or visual quality. v0.1 source tests are historical; run the original suite only at its pinned revision.
- No new platform, parser/exporter, router/scorer, database, public skill or competitor/runtime dependency. No personal install, main integration, force push or release tag under this candidate task.
- TrackE is CLOSED; specialist value NOT TESTED. Do not reopen TEST B, reuse diagnostic designs/scores for tuning or resume TrackC BIO production. Real-project visual validation requires separately supplied approved material/assets and remains PENDING.
- Canonical current role map: docs/architecture/JOEDESIGN_OPERATING_MODEL_V1.md (v0.2 content). Earlier handoffs/doctrines and the labeled v0.1 roadmap body are historical, not instructions to restart completed work.
