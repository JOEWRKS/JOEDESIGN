- 작업: 모바일 검색을 메뉴 맨 위로 옮김(D21)
- 업데이트 파일: `src/ui/MobileMenu.tsx`, `src/ui/TopBar.tsx`, `src/styles/header.css`
- 이슈: 같은 검색어로 Enter를 누르면 메뉴가 안 닫힘
- 해결: 제출 시 메뉴를 닫음
- 남은 문제: 실제 기기 미확인
- 다음 작업: 사용자 확인

design checks: none ran

## Display before/after

- before: search box | search field | top bar <768
- after: search box | search field | menu top <768 — decided in rev7 DEC-031
