# JOEDESIGN 2.1.3 (2026-12-21)

Browser runs no longer leave folders in the system temporary folder. Full detail (Korean): CHANGELOG 2.1.3.

## English

### Changed

- **capture-cdp `launch()`** (also used by page-audit and filmstrip) asks the browser to quit and waits, then removes its profile. 2.1.2 killed the browser, tried once to delete the profile and hid the failure, so `joedesign-cdp-*` folders piled up.
- Chrome's own temporary files (`scoped_dir*`) are kept in the same folder and removed with it, also when the script ends early with an error.
- A folder that is still locked is reported, and the next run removes it. The same covers a run killed from outside. Folders of a running script are left alone.
- **capture.mjs with Playwright** does the same for Playwright's profile and artifacts.
- The browser gets 30 s to start (was 15 s).
- SKILL.md tells own measuring scripts to import `launch`.

### Verified

- `tests/browser-cleanup-213.tests.mjs` (3), with v2.1.2 as control: it leaves its profile for the same run. node 150 (128 pass, 22 skipped), python 150 OK (2 skipped). No new folder was left after the browser suites. The Playwright path was run 3 times with an existing package: no folder left by those runs.

### Not verified / limits

- On a very busy machine a folder can stay until the next run.
- Folders left by 2.1.2 and earlier are not removed: delete old `joedesign-cdp-*` folders by hand.
- Checked on Windows only; the macOS/Linux branch was not run.

## 한국어

- 브라우저를 쓰는 검사가 끝나면 프로필과 크롬 임시 파일을 지운다. Playwright 경로도 같다.
- 바로 지우지 못하면 알리고, 다음 실행이 치운다. 밖에서 강제로 끝낸 실행도 같다.
- 2.1.2까지 쌓인 폴더는 지우지 않는다.
