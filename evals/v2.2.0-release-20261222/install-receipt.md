# JOEDESIGN 2.2.0 personal install receipt (2026-12-22)

- Approval: "2.2.0 게시·설치", then "마저 게시" after the checks (user, said directly, 2026-12-22).
- Checks on `082a631`: GitHub Actions python and node both passed. The review finding on PR 1 (R17 read the approved decision only on the `after:` line) was fixed in that commit.
- Release: tag `v2.2.0` at `082a631`, GitHub Release https://github.com/JOEWRKS/JOEDESIGN/releases/tag/v2.2.0.
- Codex install `~/.codex/skills/joedesign`: before the change it matched the v2.1.3 tag tree. Backup `~/Documents/JOEDESIGN-backups/20261222-v2.2.0-082a631/joedesign` (holds 2.1.3).
- After: install matches the `v2.2.0` `skills/joedesign` tree (47 files; 11 replaced, 12 added, none deleted).
- Claude Code: clone `.local/joe-latest-20261029/JOEDESIGN` fast-forwarded to `082a631`. 23 files unchanged since the first checkout keep CRLF line endings; their text is the same.
- From both installs: `harness_cli.py version` → `2.2.0`, and one capture of `assets/motion/gallery-parts.html` ran.
