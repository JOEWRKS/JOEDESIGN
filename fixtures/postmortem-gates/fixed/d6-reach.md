모바일에서 헤더가 붐벼 카테고리 링크와 로그인을 768px 아래에서 숨김: `src/styles/header.css`를 수정했다.
좁은 화면에서 카테고리 5개와 로그인에 갈 길이 없어졌다. 남은 문제는 page-audit 도달 불가 12건(390·360)과 composition issues(좁은 헤더에 메뉴 없음)이고, 메뉴가 필요하다. 다음은 좁은 화면 메뉴(D20)를 만들고 page-audit을 다시 돌리는 것이다.

design check results:
- composition home | issues | 390x844, 1440x900 full page | rendered | seen: at 390 the header holds only the logo and the cart, no menu button, the category row is gone (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 12 findings | 3 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)
- header overflow | 0/4 | 4 sizes x default, light | rendered | 390x844 header scrollWidth: check 390 / observed 390

work kind: local repair
