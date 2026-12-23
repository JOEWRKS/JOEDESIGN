# JOEDESIGN 2.3.0 (2026-12-23)

Three checks: Korean words cut at a line end, larger text on a narrow screen, and a picture that puts a page next to earlier ones. Full detail (Korean): CHANGELOG 2.3.0.

## English

### Added

- **page-audit, Korean words.** A word cut in two at a line end in a title, button, label or other short text is a finding. Cuts with one cause are one finding per size. Long body text is only counted.
- **page-audit, larger text at 320px.** The page is read once more at 320x640 with text at 130%: sideways scroll, cut text, and text that runs out of its button or coloured box. What the other sizes already reported is not repeated. `--text 2` changes the factor, `--text 0` turns the reading off.
- **`side-by-side.mjs`.** One picture of this page and up to three earlier captures. A person or the critic reads whether the composition repeats. It gives no verdict and no report gate depends on it.

### Before you upgrade

- page-audit can now report findings, and exit with 1, on a page that had none.

### Verified

- Ten new tests, most pairing a page that shows a defect with one that does not. The node and python suites pass.
- Tried on six real pages. On two of them it found defects confirmed in captures: a button label and times running out of their coloured boxes.

### Not verified / limits

- Larger text is imitated by multiplying every text size; it is not a real phone setting. Tried in Chrome only.
- Overlapping text, and titles split into single letters for motion, are not read.
- Whether agents follow the side-by-side guidance was not tested.

## 한국어

- 제목·버튼·짧은 글의 한글 낱말이 줄 끝에서 갈라지면 지적한다.
- 320px에서 글자를 130%로 키워 옆으로 밀림, 잘린 글자, 버튼이나 색칠된 칸 밖으로 나간 글자를 찾는다.
- 지금 화면과 이전 화면을 한 그림으로 만든다. 닮았는지는 자동으로 판정하지 않는다.
- 전에 지적이 0건이던 페이지에서도 새 지적이 나올 수 있다.
- 글자 확대는 흉내이고, 겹친 글자와 낱자로 쪼갠 제목은 읽지 못한다.
