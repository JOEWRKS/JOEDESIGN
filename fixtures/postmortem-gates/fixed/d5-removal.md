히어로 영상을 빼고 사진으로 바꿨고, 고정·카드 축소 연출은 사진에서도 유지된다: `src/routes/Home.tsx`, `src/ui/useHero.ts`, `media/hero.jpg`를 수정했다.
영상을 빼자 카드 축소가 같이 사라졌다(축소가 재생 훅에 묶여 있었음). 사진 모드에서도 고정·카드 축소가 돌도록 훅을 나눴다. 실제 기기는 미확인으로 남아 있다. 다음은 사용자 확인이다.

design check results:
- composition home | read | 390x844, 1440x900 full page | rendered | seen: the statement leads, the grid of six cards follows, the dark band closes the page above the footer (captures home-390x844-full.png, home-1440x900-full.png)
- page-audit home | 0 findings | 2 sizes x 2 scroll positions | rendered | work/audit/home-audit.json
- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)
- moved | 0 element(s) | 2 sizes | rendered | nothing moved or resized by 4px or more (before work/audit/before-audit.json, after work/audit/home-audit.json)
- motion watched hero hold and shrink | watched | 1440x900 x wheel 100px x 12 | rendered | seen: the photo holds for one screen, then the card shrinks evenly to its 28px inset (sheet hero-sheet.png; moved on 70 of 72 frames)
- H1 | 2/2 | 2 sizes x scroll 0-100%, light | rendered | 1440x900 q 0.5: check 14 / observed 14 in hero-q50.png

work kind: local repair
affected rows: H1

## Display before/after

- before: hero | clip, title, copy, Buy | `/` | pinned hold, card shrink (D12, D13)
- after: hero | still, title, copy, Buy | `/` | pinned hold, card shrink (D12, D13) — decided in rev5 DEC-020
