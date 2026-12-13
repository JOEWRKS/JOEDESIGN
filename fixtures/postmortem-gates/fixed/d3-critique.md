- 작업: 새 홈 방향 구현(사진 띠, 카드 레일, 타일 셋)
- 업데이트 파일: `src/routes/Home.tsx`, `src/styles/home.css`, `DESIGN.md`
- 이슈: 독립 비평 B 항목(섹션 이음) FAIL
- 해결: 없음
- 남은 문제: critique B FAIL, 수정 뒤 재비평 전이라 열린 상태
- 다음 작업: 수정본으로 재비평 한 번, 그 뒤 상세 페이지

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- critique home | A=PASS, B=FAIL, C=PASS | 4 sizes x home tour, light | rendered | work/reports/2026-12-01-home-critique.md
- impeccable | run | 4 sizes x home tour, light | rendered | skills/impeccable/SKILL.md sha256 0c1d2e3f
- ui-ux-pro-max | run | 4 sizes x home tour, light | rendered | skills/ui-ux-pro-max/SKILL.md sha256 1d2e3f40
- web-design-guidelines | run | 4 sizes x home tour, light | rendered | skills/web-design-guidelines/SKILL.md sha256 2e3f4051
- S1 | 8/8 | 4 sizes x default, light | rendered | 1440x900 band to rail: check 96 / observed 96

work kind: material
