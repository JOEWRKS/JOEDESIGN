# JOEDESIGN 2.2.0 (2026-12-22)

A motion library the agent picks from by situation, two stricter report rules and a fix for scripts that started when they were only imported. Full detail (Korean): CHANGELOG 2.2.0.

## English

### Added

- **Motion library.** `references/motion-library.md` is a short dictionary: the moment or control, the piece for it, and when not to use it, with easing and duration values. `assets/motion/` holds the working code without dependencies: 23 icon responses, 12 ordinary components, 20 screen pieces and 7 scenes the visitor drives. Serve that folder and open `gallery-parts.html`, `gallery.html` or `gallery-scenes.html` to try them.
- It is read only when transitions, interactions or easing are decided. At most one showpiece for a page.

### Changed

- **report-check P5:** a value JOEFLOW hands to design with a stated bound needs a live rule row that names its ID. Projects without that table are unaffected.
- **report-check R17:** content that was on screen and no longer is cannot be reported as a `local repair`. page-audit's `moved` line gives the count (`N no longer shown`).
- Projects under a Windows 8.3 short path are accepted.
- Importing a script no longer starts it. 2.1.3 compared only the end of the file name, so a caller named `p.mjs` made `capture-cdp.mjs` wait for input.
- GitHub Actions runs all tests on `main` and pull requests.

### Verified

- The user tried and accepted all 62 pieces. In two pages made from requests that never mentioned motion, the agent found the dictionary and used it both times.
- The node and python suites pass; the numbers are in the pull request checks.

### Not verified / limits

- How much better a page gets than without the library was not measured. An earlier, longer guide missed its adoption bar in a blind comparison and was replaced by this dictionary.
- Tried in Chrome only: not in Safari, Firefox or on a real phone.
- Whether P5 and R17 change what agents do was not tested.
- 2.1.4 was not released; its changes are in this version.

## 한국어

- 상황에 맞는 움직임을 골라 쓰는 사전과 바로 쓰는 코드 62가지를 넣었다. 움직임을 정할 때만 읽는다.
- JOEFLOW가 지킬 것과 함께 디자인에 맡긴 값은 규칙 표에 행이 있어야 한다. 보이던 내용이 사라졌으면 작은 수정으로 적을 수 없다.
- 다른 스크립트가 불러오기만 해도 검사 스크립트가 실행되어 멈추던 것을 고쳤다.
- 라이브러리가 없을 때보다 얼마나 나은지는 재지 않았다. Safari, Firefox, 실제 휴대전화에서는 확인하지 않았다.
