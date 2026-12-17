모바일 검색을 메뉴 맨 위로 옮겼다(D21): `src/ui/MobileMenu.tsx`, `src/ui/TopBar.tsx`, `src/styles/header.css`를 수정했다.
같은 검색어로 Enter를 누르면 메뉴가 안 닫히던 것은 제출 시 메뉴를 닫게 했다. 실제 기기는 미확인으로 남아 있다. 다음은 사용자 확인이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 3 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)

work kind: local repair

## Display before/after

- before: search box | search field | top bar <768
- after: search box | search field | menu top <768 — decided in rev7 DEC-031
