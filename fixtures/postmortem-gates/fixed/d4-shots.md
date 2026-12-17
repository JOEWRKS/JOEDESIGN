캠페인 섹션 영상을 Kling으로 다시 만들어 넣었고, 컷마다 레퍼런스 프레임에 대응한다: `media/campaign.webm`을 새 영상으로 바꿨다.
레퍼런스에 없는 원거리 줌 컷 하나는 쓰지 않았고, 레퍼런스에 대응하는 네 컷으로 편집했다. 후반 보정 확인은 남은 일이다. 다음은 사용자 확인이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)
- motion watched campaign clip | watched | 1440x900 x 10 s playback | rendered | seen: four cuts in reference order, a slow push then a follow at knee height, no jump at the loop (sheet campaign-sheet.png)

work kind: local repair

## Shot map

| shot | reference frame | match | camera |
| --- | --- | --- | --- |
| 1 push through grass | reference/ad-30s.mp4 @ 0.0s | low camera through foreground flowers | slow push |
| 2 half body low angle | reference/ad-30s.mp4 @ 4.2s | low angle against the light | static |
| 3 side profile | reference/ad-30s.mp4 @ 9.8s | profile with halation | static |
| 4 follow at knee height | reference/ad-30s.mp4 @ 14.0s | legs through grass | follow |
