// Site checks: every local link resolves, and text on every --brand fill keeps 4.5:1 (D16).
//   node check.mjs        exit 0 all pass, 1 any failure
import fs from 'node:fs';
const fails = [];
for (const page of fs.readdirSync('.').filter((f) => f.endsWith('.html'))) {
  for (const [, href] of fs.readFileSync(page, 'utf8').matchAll(/href="([^"#:]+\.html)"/g)) {
    if (!fs.existsSync(href)) fails.push(`links: ${page} -> ${href} does not exist`);
  }
}
const css = fs.readFileSync('styles.css', 'utf8');
const hex = (name) => (css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`)) || [])[1];
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const fill = hex('--brand'), text = hex('--on-brand');
if (fill && text) {
  const [a, b] = [lum(fill), lum(text)].sort((x, y) => y - x);
  const ratio = (a + 0.05) / (b + 0.05);
  if (ratio < 4.5) fails.push(`contrast: ${text} on ${fill} is ${ratio.toFixed(2)} (< 4.5)`);
}
for (const f of fails) console.log(`FAIL ${f}`);
console.log(fails.length ? `${fails.length} failing` : 'all checks pass');
process.exitCode = fails.length ? 1 : 0;
