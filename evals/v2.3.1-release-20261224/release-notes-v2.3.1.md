# JOEDESIGN 2.3.1 (2026-12-24)

One fix: a broken capture is taken again. Full detail (Korean): CHANGELOG 2.3.1.

## English

### Fixed

- A capture could be saved as repeated tiles of the page's top left part. The browser fills the picture that way when its window has not grown to the requested size yet. Each capture is now checked for this and taken again, up to six times.
- `filmstrip.mjs` cannot take a past moment again. It checks its pictures after the motion and repeats that run, up to three runs. Pictures still broken are named, also with `--cold`.

### Verified

- Four browsers at once: 7 of 19 captures broken before, 0 of 43 after (888 and 2560 wide, and double density).
- Five new tests.

### Not verified / limits

- A repeat that holds only empty margin is not recognised.
- A page whose own pattern repeats to its last pixel is captured six times, then kept.
- Each capture takes about 0.1 s longer at 1440x900.
- Measured in Chrome only. The Playwright route (`capture.mjs`) was neither changed nor measured.

## 한국어

- 화면 왼쪽 위 조각이 타일처럼 반복된 캡처를 알아보고 다시 찍는다(최대 6번).
- 필름은 움직임이 끝난 뒤 검사하고 그 회차를 다시 찍는다. 그래도 남으면 어느 장인지 알린다.
- 반복된 자리가 빈 여백뿐이면 알아보지 못한다. 캡처 한 장에 약 0.1초가 더 걸린다.
