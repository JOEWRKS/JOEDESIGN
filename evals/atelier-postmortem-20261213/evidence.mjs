// node evals/atelier-postmortem-20261213/evidence.mjs : per-defect control (v2.0.2 tag) vs candidate on the synthetic
// fixtures (fixtures/postmortem-gates) and, when present, on the local project material (local/atelier-postmortem,
// gitignored; its output goes to that folder, never into the repo). Writes evidence.txt next to this file.
// The browser cases (page-audit, filmstrip, JPEG) are in tests/postmortem-gates.tests.mjs.
import { readFileSync, writeFileSync, mkdtempSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { analyze, stamp, auditTask } from '../../skills/joedesign/scripts/report-check.mjs';
const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'rc202-'));
writeFileSync(join(dir, 'rc.mjs'), execFileSync('git', ['show', 'refs/tags/v2.0.2:skills/joedesign/scripts/report-check.mjs'], { cwd: root }));
const old = await import(pathToFileURL(join(dir, 'rc.mjs')).href);
const rules = (f) => [...new Set(f.map((x) => x[1]))].sort().join(',') || '-';
function table(fx, label) {
  const read = (...p) => readFileSync(join(fx, ...p), 'utf8');
  const out = [`${label}`, 'report | v2.0.2 | candidate on defect report | candidate on fixed report (stamp suffix; open items)'];
  for (const f of readdirSync(join(fx, 'reports')).sort()) {
    const a = read('reports', f), b = read('fixed', f);
    const fixed = analyze(b);
    out.push(`${f} | ${old.check(a).length ? rules(old.check(a)) : 'ok (stamped)'} | ${rules(analyze(a).findings)} | ` +
      `${fixed.findings.length ? rules(fixed.findings) : 'ok'}${stamp(b).replace(/^.*[0-9a-f]{8}/, '')}; ${fixed.open.map((o) => o[0]).join(', ') || 'none'}`);
  }
  const project = join(fx, 'project');
  const au = auditTask(join(project, 'TASK.md'));
  out.push(`--audit project/TASK.md: ${au.entries} entries, ${au.findings.length} finding(s)`, ...au.findings.map((f) => `  ${f[1]} [${f[0]}]`));
  return out.join('\n');
}
const synthetic = table(join(root, 'fixtures', 'postmortem-gates'), 'synthetic fixtures (fixtures/postmortem-gates)') +
  '\n\nv2.0.2 has no --audit, no --project and no open suffix; its --verify exits 0 on every stamp above.\n';
writeFileSync(new URL('evidence.txt', import.meta.url), synthetic);
process.stdout.write(synthetic);
const local = join(root, 'local', 'atelier-postmortem');
if (existsSync(join(local, 'reports'))) {
  const t = table(local, 'local project material (local/atelier-postmortem, not committed)');
  writeFileSync(join(local, 'evidence-local.txt'), `${t}\n`);
  process.stdout.write(`\n${t}\n(local table written to local/atelier-postmortem/evidence-local.txt)\n`);
} else process.stdout.write('\nlocal project material absent: local table skipped\n');
