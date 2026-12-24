# JOEDESIGN 2.3.1 personal install receipt (2026-12-24)

- Approval: "고치기" (fix and pull request), then "마저 게시" twice, the second for the commit released here (user, said directly, 2026-12-24).
- Checks on `969a0fd`: GitHub Actions python and node both passed. The automatic Codex review did not run (usage limit), so no independent review was made.
- Release: tag `v2.3.1` at `969a0fd`, GitHub Release https://github.com/JOEWRKS/JOEDESIGN/releases/tag/v2.3.1.
- Codex install `~/.codex/skills/joedesign`: before the change it matched the v2.3.0 tag tree. Backup `~/Documents/JOEDESIGN-backups/20261224-v2.3.1-969a0fd/joedesign` (holds 2.3.0).
- After: install matches the `v2.3.1` `skills/joedesign` tree (48 files; 3 replaced, none added or deleted).
- Claude Code: clone `.local/joe-latest-20261029/JOEDESIGN` fast-forwarded to `969a0fd`. 22 files keep CRLF line endings; their text is the same.
- From both installs: `harness_cli.py version` → `2.3.1`; the capture that broke in 2.3.0, four browsers at once: 0 of 36 (Codex) and 0 of 34 (Claude Code) broken. From the Codex install: a 17480px page at double density stopped at 8192px and said so.
- This closes the open item in `evals/v2.3.0-release-20261223/install-receipt.md`.
