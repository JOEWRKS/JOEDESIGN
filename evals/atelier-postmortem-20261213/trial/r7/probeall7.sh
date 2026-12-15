#!/bin/bash
# usage: probeall7.sh r73 r74 ...   (cwd = trial)
export JD_CAPTURE="file:///$(cygpath -m /d/JOEWRKS/JOEDESIGN/.claude/worktrees/atelier-postmortem-fixes-030ded/skills/joedesign/scripts/capture-cdp.mjs)"
for r in "$@"; do
  sc=$(python -c "import json;print(json.load(open('key.json'))['$r']['scenario'])")
  n=${r#r}; port=$((8900+n))
  node probe789.mjs "$(cygpath -w runs/$r/project)" $sc $r $port > /dev/null 2> probe/$r.err && echo "$r ok" || echo "$r FAIL"
done
