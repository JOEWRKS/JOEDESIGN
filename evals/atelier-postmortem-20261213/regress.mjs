// node evals/atelier-postmortem-20261213/regress.mjs : postmortem candidate vs the v2.0.2 tag on the 274
// regression reports (part14 list), the 2.0.2 fixtures and the synthetic postmortem reports (fixtures/postmortem-gates).
// check() = the form rules R1-R7 (R6, R6a, R6b removed with the JOENESS one-line report principle, so their
// counts drop to 0); analyze() = check() plus the new gates (R8-R16, P1-P3).
// v2.0.2's report-check.mjs is read from the tag into the OS temp folder. Writes regress-274.txt and
// regress-changes.tsv next to this file.
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { check, analyze, splitStamp } from '../../skills/joedesign/scripts/report-check.mjs';
const root = new URL('../../', import.meta.url);
const here = new URL('./', import.meta.url);
const dir = mkdtempSync(join(tmpdir(), 'rc202-'));
const oldPath = join(dir, 'report-check.mjs');
writeFileSync(oldPath, execFileSync('git', ['show', 'refs/tags/v2.0.2:skills/joedesign/scripts/report-check.mjs'], { cwd: root }));
const { check: oldCheck } = await import(pathToFileURL(oldPath).href);
const read = (f) => splitStamp(readFileSync(new URL(f, root), 'utf8').replace(/^\uFEFF/, '')).body;
const tally = (found) => found.reduce((m, x) => ({ ...m, [x[1]]: (m[x[1]] || 0) + 1 }), {});
const tag = (found) => found.map((x) => `${x[1]}@${x[0]}`).join(',') || 'ok';
const sum = (list, fn) => list.reduce((m, f) => { for (const [k, v] of Object.entries(tally(fn(read(f))))) m[k] = (m[k] || 0) + v; return m; }, {});
const files = readFileSync(new URL('evals/check-coverage-20261104/part14/regression/files-274.txt', root), 'utf8').trim().split(/\r?\n/);
const fixtures = readdirSync(new URL('fixtures/report-check-202/', root)).sort().map((f) => `fixtures/report-check-202/${f}`);
const synthetic = readdirSync(new URL('fixtures/postmortem-gates/reports/', root)).sort().map((f) => `fixtures/postmortem-gates/reports/${f}`);
const gates = (t) => analyze(t).findings;
const changes = [];
for (const f of [...files, ...fixtures]) {
  const a = tag(oldCheck(read(f)));
  const b = tag(check(read(f)));
  if (a !== b) changes.push(`${f}\tv2.0.2 ${a}\tcandidate check ${b}`);
}
const okOld = files.filter((f) => !oldCheck(read(f)).length);
const okNew = files.filter((f) => !gates(read(f)).length);
const openNew = okNew.filter((f) => analyze(read(f)).open.length);
const line = (name, list) => `${name}\n  v2.0.2: ${JSON.stringify(sum(list, oldCheck))}\n  candidate check(): ${JSON.stringify(sum(list, check))}\n  candidate analyze(): ${JSON.stringify(sum(list, gates))}\n`;
const out = `${line(`${files.length} reports`, files)}` +
  `  form-rule (check) files whose findings changed: ${changes.filter((c) => !c.startsWith('fixtures/')).length}\n` +
  `  clean under v2.0.2: ${okOld.length}; clean under candidate analyze(): ${okNew.length} (of which held open: ${openNew.length})\n` +
  `${line(`${fixtures.length} 2.0.2 fixtures`, fixtures)}${line(`${synthetic.length} synthetic postmortem defect reports`, synthetic)}`;
writeFileSync(new URL('regress-274.txt', here), out);
writeFileSync(new URL('regress-changes.tsv', here), `file\tv2.0.2\tcandidate\n${changes.join('\n')}\n`);
process.stdout.write(out + changes.join('\n') + '\n');
