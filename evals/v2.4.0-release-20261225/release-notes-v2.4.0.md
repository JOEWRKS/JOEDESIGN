# JOEDESIGN 2.4.0 (2026-12-25)

Screen changes join the motion pieces, and titles are no longer set in a default gothic by habit. Full detail (Korean): CHANGELOG 2.4.0.

## English

### Added

- **Screen changes.** `changeScreen()` in `assets/motion/transitions.js` moves from one screen to the next in nine ways: fade, dissolve, slide, push, zoom, wipe, reveal, flip and cube. Going back plays the other way round. Shared picture, bottom sheet and morph use the pieces that already existed. The guide asks for one decision at each place where a screen changes. Serve `assets/motion/` and open `gallery-transitions.html` to try the twelve.
- **Typefaces.** `references/typefaces.md` starts from variety: candidates by mood for titles, logos and decorative lettering. Hangul support matters only when the face will set Hangul.

### Changed

- The motion library is now the **effect catalog**, in three groups: main interactions, asset interactions and screen changes. `references/motion-library.md` moved to `references/effect-catalog.md`. Code folder and function names are the same.

### Verified

- The user tried the specimen page. The one defect reported, the old screen showing for a frame at the end of slide, zoom and reveal, is fixed and has a test.
- The node and python suites pass; the numbers are in the pull request checks.

### Not verified / limits

- Whether an agent picks screen changes and typefaces from this guidance, and makes them strong enough to notice, was not tested.
- Tried in Chrome only: not in Safari, Firefox or on a real phone. Without View Transitions support, or with reduced motion, the screen changes at once.
- While a whole page is changing it takes no presses. A change inside part of a page does not block the rest.

## 한국어

- 화면 전환 12가지를 넣었다. 되돌아갈 때는 반대로 움직인다. 화면이 바뀌는 곳마다 하나씩 정하도록 안내한다.
- 움직임 라이브러리의 이름을 효과 도감으로 바꾸고 메인 인터랙션, 에셋 인터랙션, 화면 전환으로 나눴다.
- 글꼴은 다양성을 먼저 본다. 한글 지원은 그 글꼴로 한글을 쓸 때만 따진다.
- 에이전트가 이 안내대로 골라 쓰는지, 효과가 눈에 띌 만큼 센지는 시험하지 않았다. Safari, Firefox, 실제 휴대전화에서는 확인하지 않았다.
