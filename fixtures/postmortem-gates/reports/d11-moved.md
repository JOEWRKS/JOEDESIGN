홈 섹션 제목(Categories, Stories)을 한 스타일 48px/700으로 맞췄다. 바꾼 곳은 `src/styles/home.css`의 제목 규칙 한 줄이다. Volume 포스터 제목 96px는 그대로다.
다음은 사용자 확인이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the hero title leads, the Volume 04 poster title is still the largest type, the two section titles now match (captures titles-after-390x844-full.png, titles-after-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 1 scroll position | rendered | audits/titles-after-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before audits/titles-before-audit.json, after audits/titles-after-audit.json)
- assets | unchanged | 2 sizes | rendered | same as before (before audits/titles-before-audit.json, after audits/titles-after-audit.json)
- tokens | unchanged | 2 sizes | rendered | same as before (before audits/titles-before-audit.json, after audits/titles-after-audit.json)
- moved | 2 element(s) | 2 sizes | rendered | "Categories" section resized 1440x180 -> 1440x192 at 1440x900; "Categories" h2 resized 1376x60 -> 1376x72 at 1440x900; "Stories" section moved down 12px at 1440x900, 390x844 (+4 after it); "Categories" section resized 390x180 -> 390x192 at 390x844; "Categories" h2 resized 326x60 -> 326x72 at 390x844 (before audits/titles-before-audit.json, after audits/titles-after-audit.json)
- display unchanged: every element stays where it was and shows the same content. Only title size and weight differ. Line height, spacing and the hero are as before.

work kind: local repair
