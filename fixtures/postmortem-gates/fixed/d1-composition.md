홈에 새 캠페인 섹션을 추가했고, 다음 섹션과 구성이 겹치지 않게 사진을 오른쪽에 뒀다. 바꾼 곳은 `src/routes/Home.tsx`와 `src/styles/home.css`를 수정한 것이다. 섹션 간격은 아래 목록의 S1 줄대로다.
실제 기기는 아직 확인하지 않았다(남은 일). 다음은 사용자 확인이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)
- S1 | 8/8 | 4 sizes x default, light | rendered | 1440x900 statement to campaign: check 96 / observed 96

work kind: local repair
