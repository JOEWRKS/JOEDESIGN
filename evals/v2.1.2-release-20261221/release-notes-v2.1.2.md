# JOEDESIGN 2.1.2 (2026-12-21)

Three measuring defects met in the 2.1.1 behaviour trial. Full detail (Korean): CHANGELOG 2.1.2.

## English

### Changed

- **page-audit reads same-page links.** `#shop` in the header is a destination and is looked for at every size; 2.1.1 read 0 destinations on such a page. The number and names of the destinations read are printed. A lost regex escape that dropped the letter s from button names (a button named `search` was missed) is fixed.
- **filmstrip separates the browser's missing frames from the page's motion.** A new headless browser draws nothing for 200–300 ms at its first motion while the page keeps running. The motion is rehearsed once, then recorded (`--cold` turns this off). When frames are still missing for more than a third of the motion the verdict is `not observed` (exit 3), and report-check holds it open; a page that blocks itself stays `uneven`. `--time` now records from page load, so a short hold is seen.
- **`--site <folder>`** (capture-cdp, page-audit, filmstrip) serves a folder on a port the system picks, for the script's lifetime, so another project's server on a hand-picked port cannot answer.
- Scripts no longer stay up to 30 s after finishing.

### Verified

- `tests/measure-212.tests.mjs` (6), link and motion cases against the v2.1.1 scripts as control. node 147 (125 pass, 22 skipped), python 150 OK (2 skipped).

### Not verified / limits

- What a first visitor's first drawing costs on a real device is not measured; the rehearsal can hide it.
- A server given by `--url` is not checked to be the right project.
- Whether agents choose `--site` was not trialled.

## 한국어

- 같은 페이지 안의 링크(`#shop`)를 도달 검사의 목적지로 읽는다.
- 움직임은 한 번 미리 돌린 뒤 기록한다. 프레임이 크게 비면 `not observed`로 남긴다.
- `--site <폴더>`로 서버 없이 재며, 포트가 겹치지 않는다.
