- 작업: 홈에 새 캠페인 섹션 추가, 다음 섹션과 구성이 겹치지 않게 사진을 오른쪽으로 둠
- 업데이트 파일: `src/routes/Home.tsx`, `src/styles/home.css`
- 이슈: 없음
- 해결: 섹션 간격 맞춤
- 남은 문제: 실제 기기 미확인
- 다음 작업: 사용자 확인

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- S1 | 8/8 | 4 sizes x default, light | rendered | 1440x900 statement to campaign: check 96 / observed 96

work kind: local repair
