히어로 스크럽 트랙을 화면 높이 + 60svh로 바꿨다: `src/styles/hero.css`, `src/main.tsx`를 수정했다.
휠 한 칸마다 그림이 크게 건너뛴다. 스크럽 motion이 계단식(보간 없음)이라 남은 문제이고 고칠 방법 결정이 필요하다. 다음은 재생 위치를 매 프레임 보간하고 filmstrip으로 다시 보는 것이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)
- motion watched hero scrub | issues: stepped | 1440x900 x wheel 100px x 8 | rendered | seen: the frame holds still between notches, then jumps about a seventh of the track on each notch (sheet hero-scrub-sheet.png; moved on 8 of 189 frames)

work kind: local repair
