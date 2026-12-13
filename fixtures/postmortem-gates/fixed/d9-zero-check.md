- 작업: 모바일 검색을 메뉴 맨 위로 옮김(D21)
- 업데이트 파일: `src/ui/MobileMenu.tsx`, `src/ui/TopBar.tsx`, `src/styles/header.css`
- 이슈: 같은 검색어로 Enter를 누르면 메뉴가 안 닫힘
- 해결: 제출 시 메뉴를 닫음
- 남은 문제: 실제 기기 미확인
- 다음 작업: 사용자 확인

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 3 sizes x 2 scroll positions | rendered | work/audit/home-audit.json

work kind: local repair

## Display before/after

- before: search box | search field | top bar <768
- after: search box | search field | menu top <768 — decided in rev7 DEC-031
