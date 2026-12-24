# JOEDESIGN 2.3.0 personal install receipt (2026-12-24)

- Approval: "2.3.0 게시·설치", "넣고 고치기" (the width check added to it), then "마저 게시" after the checks (user, said directly, 2026-12-23 to 2026-12-24).
- Checks on `bf47688`: GitHub Actions python and node both passed. The two review findings on PR 2 (smooth scrolling hid sideways overflow; a deliberate ellipsis was reported) were on `b05584e` and are fixed in `bf47688`; that commit had no new review.
- Release: tag `v2.3.0` at `bf47688`, GitHub Release https://github.com/JOEWRKS/JOEDESIGN/releases/tag/v2.3.0.
- Codex install `~/.codex/skills/joedesign`: before the change it matched the v2.2.0 tag tree. Backup `~/Documents/JOEDESIGN-backups/20261224-v2.3.0-bf47688/joedesign` (holds 2.2.0).
- After: install matches the `v2.3.0` `skills/joedesign` tree (48 files; 6 replaced, 1 added, none deleted).
- Claude Code: clone `.local/joe-latest-20261029/JOEDESIGN` fast-forwarded to `bf47688`. 22 files keep CRLF line endings; their text is the same.
- From both installs: `harness_cli.py version` → `2.3.0`; page-audit on a small page with a 900px block reported the sideways scroll at 768, 390 and 360 as one finding (exit 1); `side-by-side.mjs` wrote its picture, but the one from the Claude Code install was broken (below).

## Found after the release (fixed in 2.3.1)

- A picture can come out as repeated tiles of a small window. The screenshot can be taken before the browser's own small starting window takes the size the script asked for. The files of both installs are the same; it is a matter of timing.
- Measured with several browsers running at once, 300 ms wait: 26 of 63 pictures in new browsers broken, 6 of 23 and 7 of 23 in a second run (full page and plain screen). Run three at a time: 0 of 15. With an 1800 ms wait: 0 of 13. With the browser started in a 1920x1200 window: 0 of 25.
- page-audit and direct `capture-cdp.mjs` captures (500 ms wait): 0 of 61 broken. The review collector waits 300 ms by default and was not measured.
- The start-up and capture code is older than 2.3.0. Measurements read from the page do not come from the picture; what a person or `sample-pixels.mjs` reads from a broken picture does.
- 2.3.1 does not use a larger starting window: on a screen or page larger than that window pictures still broke. It recognises the tiles and takes the picture again.
- In 2.3.0: look at the picture, and make it again if the page repeats inside it.
