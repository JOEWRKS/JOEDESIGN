- 작업: 모바일 히어로 카드 축소 여백을 28px·56px로
- 업데이트 파일: `src/styles/hero.css`
- 이슈: 390에서 축소 중 제목 앞 글자가 카드 가장자리에 잘림
- 해결: 없음
- 남은 문제: composition issues(제목 잘림), page-audit 1건, 제목 자리 결정 필요
- 다음 작업: 제목을 가장자리 안쪽 16px에 두고 다시 보기

design check results:
- composition hero | issues | 390x844, 1440x900 full page | rendered | seen: at 390 partway through the shrink the first two letters of the title sit under the card edge and are cut (captures hero-390x844-full.png, hero-1440x900-full.png)
- motion watched hero shrink | watched | 390x844 x wheel 100px x 6 | rendered | seen: the card inset grows evenly to 28px and 56px in about forty frames, the title x is constant through the shrink (sheet hero-shrink-sheet.png; moved on 41 of 42 frames)
- page-audit home | 1 finding | 2 sizes x 3 scroll positions | rendered | work/audit/home-audit.json

work kind: local repair
