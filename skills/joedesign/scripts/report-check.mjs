#!/usr/bin/env node
// Check a design report draft against the JOEDESIGN result-form contract.
//
// usage: node report-check.mjs REPORT.md
//
// Exit 0: no findings. Exit 1: findings (one per line, with the report line number).
// Exit 2: usage or read error.
//
// It reads the text only; it does not judge whether a number is true.
//   R1  a results list exists: at least one line in the form
//       check | result | sizes x states, mode | rendered or code | spot check
//   R2  a fix line's result is `fixed` or `changed`; `fixed` needs an observation
//       in its spot check cell
//   R3  outside the list, a sentence that states a design-check outcome (pass, count,
//       no failures) also carries, in that same sentence, the scope (sizes x states),
//       rendered or code, and the spot check outcome. Not design-check outcomes, so not
//       read by R3 (2.0.2): product acceptance (AC) results, on a line that starts with
//       `AC:` (`AC-004:`, `AC-004, AC-007:`, `수용 기준:`) or under a heading that names AC
//       (`## AC-004`, `## AC observation`, `## 수용 기준`) down to the next heading of the
//       same or a higher level; and technical checks (tests, type check, build, lint,
//       validators). Either is read by R3 again when the sentence names a design check
//       (spacing, overflow, S1 ...).
//   R4 a fix whose list line says `changed` is not named in the report's 해결 (resolved)
//       line; an unconfirmed fix belongs under 남은 문제 (remaining)
//   R5  a report that says it moved, overlapped, hid or merged an existing element
//       carries `before: element | content shown | route` and `after: ...` lines for
//       each element (or one `display unchanged` line); when a pair differs, the report
//       records it as `product decision pending` (제품 결정 대기). A pair the approved product
//       definition already decided ends its before or after line with `decided in rev N
//       DEC-xxx` (a revision and a decision or record ID: `decided in JOEFLOW rev19 DEC-061`,
//       `decided in rev20 (SCR-004)`, `rev19 DEC-061에서 결정`) and needs no pending record
//       (2.0.2); a pair line that itself says `product decision pending` is recorded too.
//   R6  in a report with the JOENESS six lines (작업, 업데이트 파일, 이슈, 해결, 남은 문제,
//       다음 작업), no results line comes above the first of them (a list nested inside
//       them, as some 1.3.0 reports have, is tolerated); the order of the parts is set by
//       the DESIGN template's Report Form section (six lines, results list, explanation,
//       stamp last; --verify already requires the stamp to be the last line)
//   R6a in such a report, no prose line comes above the first of the six lines. Allowed
//       there: `#` headings, a rule line, quote-mark-only lines and one title line (the
//       Report Form says "a one-line title may precede (1)"): the first content line,
//       at most 80 characters, not a sentence (no . ? ! 。 inside or at the end, and not
//       ending in 다). A summary paragraph belongs after the list.
//   R6b in such a report, no prose paragraph comes between the end of the six lines and
//       the results list (the `design check results:` line, or the first results line
//       when that label is missing). The six lines end at the last-starting label's item:
//       lines right below it (no blank line) and indented lines (sub-items) belong to it.
//       Allowed there: a label line (at most 40 characters, not a sentence: `상세 보고`),
//       a line ending in `:` right above a results line (`결과 목록 (preview 빌드):`), and
//       R5 records (`before:`/`after:` lines, `display unchanged`). A sentence or paragraph
//       (a question, a summary, a note) is not.
//   R7  a report that says the measurement injected CSS (the preview could not load the
//       page's linked CSS) marks the rendered lines measured that way
//       `rendered (injected css)`; plain `rendered` means the page loaded its own CSS.
//       Lines with `rendered`, `code` or `rendered (<what differed>)` are all accepted.
//       The report says so when a sentence has an inject word (주입, inject(ed), `--inject`)
//       not negated and a CSS word (css, 스타일, style, stylesheet) anywhere in it; `--inject`
//       alone (also in a code block), or CSS put in with 넣어/넣고 (`style.css를 넣어 쟀다`),
//       is enough. In such a report each bare `rendered` line is flagged, since it cannot
//       tell which measurement it was. It passes when written `rendered (own css)`, or when
//       a clause outside the list says the page loaded its own CSS (own css, 자기 CSS,
//       링크 CSS를 읽었다 ...) and names that line's check (its first word, such as `C1`) or
//       its page (the line's parenthesis or the words after its comma, such as `요청 화면`).
//       A clause is a sentence part between commas, semicolons or slashes, so
//       `rendered: 요청 화면 own css, 확인 화면 injected css` covers the 요청 화면 lines; a
//       clause naming another line's page and not this one's does not cover this line.
//       Negation is read by word form (읽지, 못해, 않, 막아/막혀, 차단, not, blocked ...);
//       `마지막` and the template's own `not spot-checked` are not negation.
//   A report with no design check run says so in one line, `design checks: none ran`
//   (or `디자인 검사: 실행 안 함`); that line satisfies R1 instead of a results list.
//
// On `ok` the output carries a stamp: `report-check: ok <chars> chars <sha8>`, the
// length and SHA-256 prefix of the checked text. The sent report ends with that stamp
// line so a reader can confirm the checked text is the sent text:
//   node report-check.mjs --verify SENT.md   (exit 0 when the stamp matches the text above it)
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';

const NONE_RAN = /design checks?:\s*none ran|디자인 검사\s*[:：]\s*(?:실행\s*안\s*함|없음|돌리지\s*않음)/i;
const RESOLVED_LINE = /^\s*(?:[-*+]\s*)?\**\s*해결\s*\**\s*[:：]\s*(.*)$/;
const STAMP_LINE = /^report-check: ok (\d[\d,]*) chars ([0-9a-f]{8})(?: none-ran)?(?: open \d+)?\s*$/;
// R6: the JOENESS six report lines
const SIX_LINE = /^\s*(?:[-*+]\s*)?\**\s*(작업|업데이트\s*파일|이슈|해결|남은\s*문제|다음\s*작업)\s*\**\s*[:：]/;
const RESULTS_LABEL = /^\s*(?:[-*+]\s*)?\**\s*design check results\s*\**\s*[:：]/i;
const HR_LINE = /^(?:[-*_]\s*){3,}$/;
const QUOTE_ONLY = /^[\s>"'“”‘’`]*$/;

export function normalize(text) {
  return text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').replace(/\s+$/, '');
}

// the stamp: length and SHA-256 prefix of the checked text, then ` none-ran` when no design check ran
// and ` open <n>` when completion-blocking items remain (2.1.0)
export function stamp(text, options = {}) {
  const t = normalize(text);
  const sha8 = createHash('sha256').update(t, 'utf8').digest('hex').slice(0, 8);
  const a = analyze(t, options);
  return `report-check: ok ${t.length.toLocaleString('en-US')} chars ${sha8}${a.noneRan ? ' none-ran' : ''}${a.open.length ? ` open ${a.open.length}` : ''}`;
}

// split a sent report into the text above the stamp and the stamp line (null when absent)
export function splitStamp(text) {
  const lines = normalize(text).split('\n');
  const last = lines[lines.length - 1];
  if (!STAMP_LINE.test(last)) return { body: normalize(text), stampLine: null };
  return { body: normalize(lines.slice(0, -1).join('\n')), stampLine: last };
}

const PASS = new RegExp(
  '통과|\\bpass(?:es|ed)?\\b|no failures|0 failures|' +
  '(?:위반|실패|넘침|잘림|문제|어긋남)[은이도가]?\\s*(?:0\\s*건|없)|' +
  '규칙대로|모두 맞|전부 맞|이상[은이]?\\s*없|\\ball (?:checks )?(?:pass|green)', 'i');
// describing how a check behaves, a plan, a condition or a denial is not an outcome claim
const NOT_CLAIM = new RegExp(
  '통과(?:하지|되지|시키지)|통과\\s*못|통과로\\s*(?:나오|나옵|잡|기록|처리|적|치)|' +
  '통과(?:하는지|했는지|할지|하면|해야|시켜)|' +
  '(?:0\\s*건|없)(?:이면|으면|는지|음을\\s*확인하겠|는\\s*것을\\s*확인하겠)|' +
  '(?:0\\s*건|없음)[을를]\\s*확인(?:하겠|할)|' +
  '(?:did|does|do) not pass|not passed|fail(?:s|ed)? to pass|' +
  '\\b(?:if|once|until|whether)\\b[^.]{0,40}\\bpass', 'i');
const COUNT = /(?<![\d.×x/])(\d{1,6})\s*\/\s*(\d{1,6})(?![\d/×x])/g;
const TECH = new RegExp(
  '\\btsc\\b|타입\\s*검사|type\\s*-?check|vitest|단위\\s*테스트|unit tests?|빌드|\\bbuild\\b|' +
  'E2E|playwright|\\blint\\b|npm (?:run )?test|node --test|unittest|' +
  // 2.0.2: more technical checks (ATELIER Stage 3: `npm run typecheck`, `validate-products`)
  'typecheck|validate-[\\w-]+|pytest|cargo test|go test|integration tests?|통합\\s*테스트|서버\\s*테스트', 'i');
// 2.0.2: product acceptance results are not design-check outcomes
const AC_PREFIX = /^\s*(?:[-*+]\s*)?\**\s*(?:AC(?:-\d+)?(?:\s*[,·/&]\s*AC-\d+)*|수용\s*기준)\s*\**\s*[:：]/i;
const AC_HEADING = /\bAC\b|\bAC-\d|수용\s*기준|\bacceptance\b/i;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*)$/;
// a technical-check sentence is exempt unless it also names a design check
const DESIGN = new RegExp(
  'spacing|간격\\s*검사|넘침|overflow|잘림|clipp|규칙\\s*검사|design[- ]check|' +
  '\\bS\\d(?![\\w가-힣])|capture-matrix|감사|audit', 'i');
const SCOPE = new RegExp(
  '\\d+\\s*(?:개\\s*)?(?:화면\\s*)?(?:크기|sizes?)|\\d+\\s*(?:개\\s*)?(?:상태|states?)|' +
  '\\d{3,4}\\s*[x×]\\s*\\d{3,4}|문맥|contexts?', 'i');
const MODE = /렌더|render|코드|\bcode\b|CSS/i;
const SPOT = new RegExp(
  'not spot-checked|spot check|spot-check|대조|직접\\s*(?:비교|확인|재|관찰|측정)|' +
  '검사값|observed|check\\s*\\d+\\s*/|검사\\s*\\d+\\s*/\\s*(?:실제|캡처|관찰)|' +
  '(?:확인|재|보|대조)(?:하지|지)\\s*(?:못|않)', 'i');
// "the outcome is in the list below" is a pointer, not the outcome
const SPOT_POINTER = /(?:대조|spot check)[^.]{0,12}(?:아래|목록|below|list)/i;
const FIX_NAME = /수정(?!\s*전)|고침|\bfix(?:e[sd])?\b(?!\s+before)/i;
const BEFORE_FIX = /수정\s*전|before (?:the )?fix/i;
const NO_OBS = new RegExp(
  '^\\s*[-—]?\\s*$|not spot-checked|대조\\s*안|직접\\s*(?:비교|확인)\\s*안|확인\\s*안\\s*함|' +
  '(?:확인|대조)(?:하지|지)\\s*(?:못|않)', 'i');
const RULE_ROW = /^[\s:\-|]+$/;
// R5: words that say this work moved, overlapped, hid, merged or removed an element
const RELOCATE = new RegExp([
  /옮겼|옮김|옮겨\s*(?:놓|두|넣|달|붙|배치)|이동(?:시켰|했|함)|재배치/.source,
  /겹쳤|겹치게|겹칩니다|겹치는데|겹쳐\s*(?:띄|놓|두|배치|올|표시|얹|있)/.source,
  /숨겼|숨김\s*처리|숨기도록|합쳤|합침|병합/.source,
  /\b(?:moved(?!\s+on\s+\d)|relocated|repositioned|overlaid|merged|hid)\b|made\s+\S+\s+overlap/.source, // not filmstrip's `moved on N of M frames`
].join('|'), 'i');
// moving a file, a token, a CSS value, a check or a record is not moving something the user sees;
// nor is a rule that already did so
const RELOCATE_NOT_UI = new RegExp([
  /파일|폴더|스크립트|토큰|token|변수|variable|\bfiles?\b|\bfolders?\b/.source,
  /기록|문서|이력|DESIGN|ROADMAP|TASK|ISSUES|캡처|screenshot|기준\s*(?:값|선)?|덮어쓰|선언/.source,
  /검사|\bchecks?\b|테스트|\btests?\b|포커스|초점|focus|[+-]\s*\d+\s*px|되어\s*있|돼\s*있/.source,
].join('|'), 'i');
// R7: prose saying CSS was injected for the measurement
// an inject word that is not negated (주입하지 않고, did not inject, --inject 없이)
const INJECT_CMD = /--inject\b(?!\S*\s*(?:없이|안\s|않|쓰지|하지))/i;
const INJECT_WORD = new RegExp([
  /주입(?!\s*(?:하지|안\s*|없|않|은\s*(?:하지|안|없)))/.source,
  /(?<!\b(?:not|never|without|no|didn't|don't)\s+(?:\w+\s+)?)\binject(?:ed|ing|s|ion)?\b/.source,
].join('|'), 'i');
const CSS_WORD = /css|스타일|\bstyles?(?:heets?)?\b/i;
// CSS put in with 넣어 (`style.css를 넣어 쟀다`); 넣어 alone (200자를 넣어) is not
const CSS_PUT = /(?:css|스타일|stylesheet)[^\s,.;:。]*\s*(?:파일|내용)?\s*(?:을|를)?\s*(?:직접\s*|그대로\s*|\S+로\s*)?넣(?:어|고|은)/i;
function saysInjected(sentence) {
  return INJECT_CMD.test(sentence) || CSS_PUT.test(sentence) ||
    (INJECT_WORD.test(sentence) && CSS_WORD.test(sentence));
}
// R7: a sentence saying the page read its own CSS (not 읽지 못해, loaded=false)
const OWN_CSS = new RegExp([
  /\bown\s+(?:linked\s+)?(?:css|stylesheet)/.source,
  /(?:자기|자체)\s*(?:CSS|스타일)/.source,
  /(?:링크|연결|link(?:ed)?)\s*(?:된\s*)?(?:CSS|style\.css|스타일)[^.。\n]{0,12}(?:읽었|읽힘|읽혔|읽음|로드됐|로드되었|로드됨|불러왔|\bloaded\b(?!\s*[=:]))/.source,
].join('|'), 'i');
// negation by word form: 못 and 막 only as verb stems (못해, 못했다, 막아, 막혀, 막힌; not 마지막),
// `not` except the template's own `not spot-checked` / `not checked`
const OWN_CSS_NOT = new RegExp([
  /읽지|않|차단|n't|\bfailed\b|[=:]\s*false|\bblocked\b|\bwithout\b/.source,
  /못(?=\s|$|해|했|함|한|할|하|합)/.source,
  /막(?=아|혀|힌|힘|음|았|혔|히|는|고|다|은|을|기)/.source,
  /\bnot\b(?!\s*(?:spot[- ]?checked|checked|measured))/.source,
].join('|'), 'i');
// clauses of a sentence: parts between commas, semicolons and slashes; a parenthesis stays
// with its clause (`rendered (own css) 요청 화면` is one clause)
function clauses(sentence) {
  return sentence.replace(/[()（）[\]]/g, ' ').split(/[,;，；/]/).map((c) => c.trim()).filter(Boolean);
}
// a result line's names: its check id (first word) and its page phrase (the text in its
// parenthesis, after its comma, or the words after the first one), lowercased
function rowNames(cell) {
  const low = cell.toLowerCase().replace(/\s+/g, ' ').trim();
  const id = low.split(/[\s(（:：,，]/)[0];
  const paren = low.match(/[(（]([^)）]+)[)）]/);
  const comma = low.match(/[,，]\s*([^,，]+)$/);
  let page = (paren ? paren[1] : comma ? comma[1] : low.slice(id.length)).replace(/[(（)）]/g, '').trim();
  if (page.length < 2) page = '';
  return { id: id.length >= 2 ? id : '', page };
}
function ownClauses(sentence) {
  return clauses(sentence).filter((c) => OWN_CSS.test(c) && !OWN_CSS_NOT.test(c)).map((c) => c.toLowerCase());
}
const BA_LINE = /^\s*(?:[-*+]\s*)?\**\s*(before|after)\s*\**\s*[:：]\s*(.*)$/i;
const DISPLAY_SAME = /display unchanged|표시\s*(?:변화|변경)\s*없음/i;
const PENDING = /product decision pending|제품\s*결정\s*대기/i;
// "no pending item" is not a pending record
// 2.0.2: a pair the approved definition already decided: `decided in rev N DEC-xxx`
const DECIDED = new RegExp([
  /\bdecided in\b[^|]{0,40}?\brev\s*\.?\s*\d+[^|]{0,12}?\b[A-Z]{2,6}-\d{1,5}\b/.source,
  /\brev\s*\.?\s*\d+\s*[(（]?\s*[A-Z]{2,6}-\d{1,5}\s*[)）]?\s*(?:에서\s*)?결정/.source,
].join('|'));
const DECIDED_TAIL = /\s*(?:[—–-]+\s*|[(（]\s*)?(?:decided in\b.*|rev\s*\.?\s*\d+\s*[(（]?\s*[A-Z]{2,6}-\d{1,5}.*결정.*|product decision pending.*|제품\s*결정\s*대기.*)$/i;
// 2.1.0 (ATELIER friction 2026-12-06): the tail DESIGN.md's own pairs use is a note, not content
const SAME_TAIL = /\s*(?:[—–-]+\s*|[(（]\s*)(?:same content|design decision|같은 내용|디자인 결정)[^|]*$/i;
const NO_PENDING =/\b(?:no|not)\s+(?:a\s+)?product decision pending|(?:product decision pending|제품\s*결정\s*대기)[^.。\n]{0,12}(?:없|아님|아니|\bnone\b|\bno\b|\b0\b)/i;

function baKey(s) {
  return s.replaceAll('`', '').replace(/["'“”‘’]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function cellsOf(line) {
  let body = line.trim().replace(/^(?:[-*+]|\d+[.)])\s+/, '');
  body = body.replaceAll('`', '').replaceAll('**', '');
  if ((body.match(/\|/g) || []).length < 4) return null;
  if (RULE_ROW.test(body)) return null;
  const parts = body.replace(/^\|+|\|+$/g, '').split('|').map((p) => p.trim());
  return parts.length < 5 ? null : parts;
}

function sentences(text) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(' || ch === '[') depth += 1;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if ('.?!'.includes(ch) && depth === 0) {
      const next = text[i + 1];
      if (next === undefined || /\s/.test(next)) {
        out.push(text.slice(start, i + 1).trim());
        start = i + 1;
      }
    }
  }
  out.push(text.slice(start).trim());
  return out.filter(Boolean);
}

function isCount(sentence) {
  for (const m of sentence.matchAll(COUNT)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a <= b && b >= 30) return true;
  }
  return false;
}

// R6a/R6b: what sits above the six lines and between them and the results list
const ORDER_HINT = 'the six lines (작업 … 다음 작업) open the report, then `design check results:` and its list, ' +
  'then explanation, stamp last (DESIGN.md Report Form)';
function isTitle(line) {
  const t = line.trim().replace(/^\*\*|\*\*$/g, '').trim();
  return t.length <= 80 && !/[.?!。]/.test(t.replace(/\d\.\d/g, '')) && !/다$/.test(t);
}

function placement(text, sixStart, sixLast) {
  const out = [];
  const lines = text.split(/\r?\n/);
  let code = false;
  const kind = lines.map((raw) => {
    const t = raw.trim();
    if (t.startsWith('```')) { code = !code; return 'skip'; }
    if (code || !t) return code ? 'skip' : 'blank';
    if (STAMP_LINE.test(t) || t.startsWith('#') || HR_LINE.test(t) || QUOTE_ONLY.test(t)) return 'skip';
    if (cellsOf(raw)) return 'row';
    if (t.startsWith('|') || (raw.match(/\|/g) || []).length >= 3) return 'skip'; // a table is not prose
    if (RESULTS_LABEL.test(raw) || NONE_RAN.test(raw)) return 'results';
    if (BA_LINE.test(raw.replaceAll('**', '')) || DISPLAY_SAME.test(raw)) return 'skip'; // a display record (R5)
    return 'prose';
  });
  const nextKind = (i) => kind.slice(i + 1).find((k) => k !== 'blank');
  // R6a: above the first six line, one title line at most
  const above = [];
  for (let i = 0; i < sixStart - 1; i += 1) if (kind[i] === 'prose') above.push(i);
  const firstContent = kind.findIndex((k) => k !== 'blank' && k !== 'skip');
  let bad = above.find((i, n) => !(n === 0 && i === firstContent && isTitle(lines[i])));
  if (bad !== undefined) {
    out.push([bad + 1, 'R6a', '',
      `prose above the six report lines (which start on line ${sixStart}): only a one-line title may come ` +
      `before them; move a summary or note below the results list. ${ORDER_HINT}`]);
  }
  // R6b: between the end of the six lines and the results list
  let i = sixLast; // index of the line after the last-starting six line
  while (i < lines.length && kind[i] === 'prose') i += 1; // lines right below an item belong to it
  let candidate;
  for (; i < lines.length; i += 1) {
    const k = kind[i];
    if (k === 'row' || k === 'results') {
      if (candidate !== undefined) {
        out.push([candidate + 1, 'R6b', '',
          `prose between the six report lines (ending on line ${sixLast}) and the results list (line ${i + 1}): ` +
          `move it below the list. ${ORDER_HINT}`]);
      }
      break;
    }
    if (k !== 'prose' || candidate !== undefined) continue;
    if (/^\s/.test(lines[i])) continue; // an indented sub-item or continuation belongs to the item
    if (lines[i].trim().length <= 40 && isTitle(lines[i])) continue; // a label such as `상세 보고`
    if (/[:：]\s*\**$/.test(lines[i]) && nextKind(i) === 'row') continue; // the list's own label line
    candidate = i;
  }
  return out;
}

export function check(text) {
  const findings = [];
  let listLines = 0;
  let inCode = false;
  let shortRow = null;
  let noneRan = false;
  const changedFixes = []; // [lineNo, name]
  const resolvedLines = []; // [lineNo, text]
  const baLines = []; // [lineNo, 'before'|'after', cells]
  let relocateAt = 0;
  let displaySame = false;
  let pending = false;
  let acLevel = 0; // heading level of the AC section the line is in (0: none)
  const sixFirst = new Map(); // label -> first line number
  const rowLines = []; // line numbers of results lines outside code blocks
  let injectedAt = 0; // first line saying CSS was injected
  const renderedRows = []; // bare `rendered` lines: [lineNo, check, own css said in the line]
  const rowPages = new Set(); // page phrases named by every result line (R7 tells one page's clause from another's)
  const ownCss = []; // clauses outside the list saying the page read its own CSS
  text.split(/\r?\n/).forEach((raw, index) => {
    const no = index + 1;
    if (raw.trim().startsWith('```')) { inCode = !inCode; return; }
    if (!raw.trim()) return;
    if (inCode && !injectedAt && INJECT_CMD.test(raw)) injectedAt = no; // a `--inject` command shown in a code block
    if (STAMP_LINE.test(raw.trim())) return; // a stamp from an earlier run is not part of the report
    if (NONE_RAN.test(raw)) noneRan = true;
    if (!inCode) {
      const heading = raw.match(HEADING);
      if (heading) {
        const level = heading[1].length;
        if (acLevel && level <= acLevel) acLevel = 0;
        if (!acLevel && AC_HEADING.test(heading[2])) acLevel = level;
      }
      const ba = raw.replaceAll('**', '').match(BA_LINE);
      if (ba) {
        const cells = ba[2].split('|').map((c) => c.trim());
        const last = cells.length - 1;
        const recorded = DECIDED.test(ba[2]) ? 'decided' : PENDING.test(ba[2]) && !NO_PENDING.test(ba[2]) ? 'pending' : '';
        if (recorded) cells[last] = cells[last].replace(DECIDED_TAIL, '').trim();
        cells[last] = cells[last].replace(SAME_TAIL, '').trim(); // 2.1.0: `— same content, design decision`
        baLines.push([no, ba[1].toLowerCase(), cells, recorded]);
        return; // a before/after line is a record, not prose or a result row
      }
      if (DISPLAY_SAME.test(raw)) displaySame = true;
      if (PENDING.test(raw) && !NO_PENDING.test(raw)) pending = true;
      if (!relocateAt && sentences(raw.replaceAll('`', '')).some((x) => RELOCATE.test(x) && !RELOCATE_NOT_UI.test(x))) relocateAt = no;
    }
    if (!inCode) {
      const six = raw.match(SIX_LINE);
      if (six) {
        const label = six[1].replace(/\s+/g, ' ');
        if (!sixFirst.has(label)) sixFirst.set(label, no);
      }
    }
    const resolved = raw.match(RESOLVED_LINE);
    if (resolved) resolvedLines.push([no, resolved[1]]);
    const cells = cellsOf(raw);
    if (cells) {
      listLines += 1;
      if (!inCode) rowLines.push(no);
      if (!inCode) { const { page } = rowNames(cells[0]); if (page) rowPages.add(page); }
      if (!inCode && /^rendered\s*$/i.test(cells[3])) {
        renderedRows.push([no, cells[0], cells.some((c) => ownClauses(c).length > 0)]);
      }
      if (FIX_NAME.test(cells[0]) && !BEFORE_FIX.test(cells[0])) {
        const word = cells[1].trim().toLowerCase();
        if (word === 'changed') changedFixes.push([no, cells[0]]);
        if (word !== 'fixed' && word !== 'changed') {
          findings.push([no, 'R2', cells[0],
            `a fix line's result is \`fixed\` or \`changed\`, not \`${cells[1]}\``]);
        } else if (word === 'fixed' && NO_OBS.test(cells[cells.length - 1])) {
          findings.push([no, 'R2', cells[0],
            '`fixed` needs the direct observation in its spot check cell; without it the word is `changed`']);
        }
      }
      return;
    }
    if (inCode) return;
    if (raw.trim().startsWith('|') || (raw.match(/\|/g) || []).length >= 3) {
      // a table or short result row is not prose; one that states an outcome in
      // fewer than five cells is reported once
      if (RULE_ROW.test(raw.trim())) return;
      if (shortRow === null && (PASS.test(raw) || isCount(raw))) shortRow = no;
      return;
    }
    const acLine = acLevel > 0 || AC_PREFIX.test(raw.replaceAll('`', ''));
    const plain = raw.replaceAll('`', '').replaceAll('**', '')
      .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '');
    for (const s of sentences(plain)) {
      if (!injectedAt && saysInjected(s)) injectedAt = no;
      ownCss.push(...ownClauses(s));
    }
    for (const s of sentences(plain)) {
      const claim = (PASS.test(s) && !NOT_CLAIM.test(s)) || isCount(s);
      if (!claim) continue;
      if (/report-check/i.test(s)) continue; // a note about this script is not a design-check outcome
      if ((acLine || TECH.test(s)) && !DESIGN.test(s)) continue; // AC or technical result, not a design check
      const missing = [];
      if (!SCOPE.test(s)) missing.push('sizes x states');
      if (!MODE.test(s)) missing.push('rendered or code');
      if (!SPOT.test(s) || SPOT_POINTER.test(s)) missing.push('spot check outcome');
      if (missing.length) {
        const short = s.length <= 90 ? s : `${s.slice(0, 87)}...`;
        findings.push([no, 'R3', short,
          `check outcome without ${missing.join(', ')}: add the parenthesis copied from ` +
          'its result line, or name the check and leave the outcome to the line (a product acceptance result is ' +
          'not a design check: start its line with `AC:` or put it under an AC heading)']);
      }
    }
  });
  if (shortRow !== null) {
    findings.push([shortRow, 'R1', '',
      'a row states a check outcome in fewer than five cells: use ' +
      '`check | result | sizes x states, mode | rendered or code | spot check`']);
  }
  if (listLines === 0 && !noneRan) {
    findings.unshift([0, 'R1', '',
      'no results list: give each check that ran one line ' +
      '`check | result | sizes x states, mode | rendered or code | spot check`, ' +
      'or say `design checks: none ran`']);
  }
  // R4: a `changed` fix named in the 해결 line
  for (const [fixNo, name] of changedFixes) {
    const tokens = name.replace(/\bfix\b|수정|고침|변경/gi, ' ').split(/[^\p{L}\p{N}]+/u)
      .filter((t) => t.length >= 2);
    for (const [no, resolvedText] of resolvedLines) {
      if (/^\s*없음/.test(resolvedText)) continue;
      if (tokens.some((t) => resolvedText.includes(t))) {
        findings.push([no, 'R4', name,
          `this fix is \`changed\` on line ${fixNo} (no direct observation yet); an unconfirmed fix ` +
          'goes under 남은 문제, not 해결']);
        break;
      }
    }
  }
  // R6: results lines above the six lines
  if (sixFirst.size >= 4) {
    const sixStart = Math.min(...sixFirst.values());
    const early = rowLines.find((n) => n < sixStart);
    if (early !== undefined) {
      findings.push([early, 'R6', '',
        `a results line comes before the six report lines (which start on line ${sixStart}): the six lines ` +
        '(작업 … 다음 작업) open the report, then `design check results:` and its list, then explanation, ' +
        'stamp last (DESIGN.md Report Form)']);
    }
    findings.push(...placement(text, sixStart, Math.max(...sixFirst.values())));
  }
  // R7: the report says CSS was injected; a bare `rendered` line does not say which measurement it was
  if (injectedAt) {
    for (const [no, name, ownInRow] of renderedRows) {
      const { id, page } = rowNames(name);
      const covers = (c) => {
        const mine = (id && c.includes(id)) || (page && c.includes(page));
        if (!mine) return false;
        // a clause about another line's page, not this one's, is not about this line
        if (page && !c.includes(page) && [...rowPages].some((p) => p !== page && c.includes(p))) return false;
        return true;
      };
      if (ownInRow || ownCss.some(covers)) continue;
      findings.push([no, 'R7', name,
        `line ${injectedAt} says the measurement injected CSS, and this line says only \`rendered\`: ` +
        'mark it `rendered (injected css)` in its fourth cell when it was measured that way; when the page ' +
        'loaded its own CSS, write `rendered (own css)` or say so outside the list naming this check or its page']);
    }
  }
  // R5: display before/after for a move, overlap, hide or merge
  if (relocateAt && !baLines.length && !displaySame) {
    findings.push([relocateAt, 'R5', '',
      'this report moves, overlaps, hides or merges an element: add `before: element | content shown | route` ' +
      'and `after: element | content shown | route` lines for each element (`hidden` when it is no longer shown), ' +
      'or one `display unchanged` line']);
  }
  const pairs = new Map(); // element -> {before, after, no}
  for (const [no, side, cells, recorded] of baLines) {
    if (cells.length < 3 || !cells[0]) {
      findings.push([no, 'R5', cells.join(' | '),
        'a before/after line has three cells: `element | content shown | route to reach it`']);
      continue;
    }
    const key = baKey(cells[0]);
    const entry = pairs.get(key) || { name: cells[0], before: null, after: null, no, recorded: '' };
    entry[side] = cells.slice(1).map(baKey).join(' | ');
    if (recorded) entry.recorded = recorded;
    entry.no = no;
    pairs.set(key, entry);
  }
  const differs = [...pairs.values()].filter((e) => e.before !== e.after && !e.recorded);
  if (differs.length && !pending) {
    for (const e of differs) {
      const why = e.before === null ? 'no before line' : e.after === null ? 'no after line' : 'content or route differs';
      findings.push([e.no, 'R5', e.name,
        `before and after differ (${why}): what the user sees or how they reach it changed, so record it as ` +
        '`product decision pending` for JOEFLOW re-entry, or, when the approved product definition already decided ' +
        'it, end the after line of the pair with `decided in rev N DEC-xxx`; a pair that only moved has the same content and route']);
    }
  }
  return findings;
}

// ---------------------------------------------------------------------------------------------
// Completion gates (2.1.0, ATELIER postmortem 2026-12-13). The form rules above prove the shape of
// a report; these make the steps the postmortem found skipped impossible to skip silently. Each gate
// either finds an error (no stamp) or records an OPEN item: the report may be sent, its stamp says
// `open <n>`, the items must be named under \uB0A8\uC740 \uBB38\uC81C, and `--verify` exits 3 (not complete) until a
// later report closes them. See SKILL.md step 6 and the DESIGN template's Report Form.
const LABEL = (words) => new RegExp(`^\\s*(?:[-*+]\\s*)?\\**\\s*(?:${words})\\s*\\**\\s*[:\uFF1A]\\s*(.*)$`, 'i');
const CHANGED_LINE = LABEL('\uC5C5\uB370\uC774\uD2B8\\s*\uD30C\uC77C|\uBCC0\uACBD\\s*\uD30C\uC77C|\uBC14\uB010\\s*\uD30C\uC77C|changed(?:\\s+files)?|updated\\s+files|files\\s+changed');
const WORK_LINE = LABEL('\uC791\uC5C5');
const REMAINING_LINE = LABEL('\uB0A8\uC740\\s*\uBB38\uC81C|remaining(?:\\s+work)?');
const NEXT_LINE = LABEL('\uB2E4\uC74C\\s*\uC791\uC5C5|next(?:\\s+work)?');
const KIND_LINE = LABEL('work\\s*kind|\uC791\uC5C5\\s*\uC885\uB958');
const AFFECTED_LINE = LABEL('affected\\s+rows|\uC601\uD5A5\\s*(?:\uBC1B\uB294\\s*)?\uD589');
const VISUAL_FILE = /[\w@./{}*,-]*\.(?:css|scss|sass|less|tsx|jsx|vue|svelte|html?|svg|png|jpe?g|webp|avif|gif|mp4|webm|mov)\b/gi;
const NOT_PRODUCT = /(?:^|[/`\s(])(?:work|captures?|evals?|fixtures?|tests?|__tests__|scripts)\//i;
const MEDIA_WORD = /\uC601\uC0C1|\uC0AC\uC9C4|\uC774\uBBF8\uC9C0|\uD074\uB9BD|\uB8E9\uBD81|\b(?:clips?|videos?|images?|stills?|photos?)\b/i;
const KINDS = [
  ['none', /no visual change|\uD654\uBA74\s*\uBCC0\uACBD\s*\uC5C6\uC74C|visual\s*change\s*none|\uBE44\uC2DC\uAC01/i],
  ['review', /review only|\uAC80\uD1A0\uB9CC|\uB9AC\uBDF0\uB9CC/i],
  ['new', /new direction|\uC0C8\s*\uBC29\uD5A5|\uC2E0\uADDC\s*\uBC29\uD5A5/i],
  ['material', /material|\uBB3C\uC9C8\uC801|\uD655\uC7A5|redesign|\uC7AC\uC124\uACC4/i],
  ['local', /local repair|local|\uAD6D\uC18C|\uBD80\uBD84\s*\uC218\uC815|repair/i],
];
const MOTION_WORD = /\uC560\uB2C8\uBA54\uC774\uC158|\uBAA8\uC158|\uC6C0\uC9C1\uC784|\uC804\uD658|\uC2A4\uD06C\uB864|\uC2A4\uD06C\uB7FD|\uCD95\uC18C|\uC904\uC5B4|\uB4F1\uC7A5|\uD68C\uC804|\uC7AC\uC0DD|\uC601\uC0C1|\uD074\uB9BD|\uC774\uC9D5|\uD328\uB7F4\uB799\uC2A4|\uC2DC\uCC28|\b(?:animat\w*|transition\w*|keyframes?|motion|scrub\w*|scroll\w*|parallax|sticky|shrink\w*|reveal\w*|appear\w*|rotat\w*|video|clip|easing)\b/i;
const FRAME_ONLY = /\b(?:fps|frame\s*time|ms|jank|long\s*tasks?)\b|\uD504\uB808\uC784\s*\uC2DC\uAC04|\uD504\uB808\uC784\uB960/i;
const GEN_TOOL = /\b(?:Kling|Midjourney|MJ|Higgsfield|nano-banana(?:-pro)?|Runway|Sora|Veo|Pika|Luma|Seedance|Flux|DALL-?E|Imagen|Stable Diffusion)\b/i;
const GEN_MEDIA = /(?:\uC601\uC0C1|\uC0AC\uC9C4|\uC774\uBBF8\uC9C0|\uD074\uB9BD|\uCEF7|\uB8E9\uBD81|\uD0A4\uD504\uB808\uC784|\b(?:clips?|videos?|images?|stills?|frames?|shots?|keyframes?)\b)[^.\n|]{0,24}(?:\uC0DD\uC131|\uB9CC\uB4E4|\bgenerat\w*|\bcreat\w*|\brender\w*)|(?:\uC0DD\uC131|\bgenerat\w*)[^.\n|]{0,16}(?:\uC601\uC0C1|\uC0AC\uC9C4|\uC774\uBBF8\uC9C0|\uD074\uB9BD|\uB8E9\uBD81|\b(?:clips?|videos?|images?|stills?)\b)|(?:\uD06C\uB86D|\uC798\uB77C|\bcrop\w*|\bzoom\w*|\bKen Burns\b)[^.\n|]{0,30}(?:\uC601\uC0C1|\uC2DC\uC548|\bvideo|\bclip|\bmotion)/i;
const SHOT_HEAD = /^\s{0,3}#{2,4}\s*(?:shot map|\uC0F7\s*(?:\uB300\uC751\uD45C|\uB9F5)|\uCEF7\s*\uB300\uC751\uD45C)\b/i;
const NO_REF = /^(?:-|\u2014|\u2013|none|\uC5C6\uC74C|n\/?a|invented|new|\uC5C6\uB294\s*\uC7A5\uBA74|no reference|\uB808\uD37C\uB7F0\uC2A4\s*\uC5C6\uC74C)?$/i;
const REF_PLACE = /\.[a-z0-9]{3,4}\b|https?:\/\/|\//i;
const REF_TIME = /\d+(?:\.\d+)?\s*(?:s|\uCD08)\b|@\s*\d|#t=|\bframe\s*\d|\uD504\uB808\uC784\s*\d|\b\d{1,2}:\d{2}\b/i;
const REMOVE = /\uC5C6\uC574|\uC5C6\uC570|\uC5C6\uC560|\uC81C\uAC70|\uC0AD\uC81C(?:\uD588|\uD568|\uD558\uACE0)|\uAD50\uCCB4|\uBC14\uAFD4\s*\uB07C|\uB300\uCCB4(?:\uD588|\uD568|\uD558\uACE0)|\uBE90|\uBE7C\uACE0|\b(?:removed|replaced|swapped|dropped|deleted)\b/i;
const REMOVE_NOT_UI = /\uB85C\uADF8|\blogs?\b|\uCE90\uC2DC|\bcache\b|\uC8FC\uC11D|\bcomments?\b|\uC758\uC874|dependenc|\bimports?\b|\uCF54\uB4DC|\bcode\b|\uD328\uD0A4\uC9C0|\bpackages?\b|\uACBD\uACE0|\bwarnings?\b|\uC784\uC2DC|\btemp\b|\uC911\uBCF5|\bduplicat\w*|\uCF58\uC194|\bconsole\b|\uB300\uC0C1\uC5D0\uC11C|\uBC94\uC704\uC5D0\uC11C|\bfrom (?:the )?(?:scope|check|count)/i;
const COMPOSITION = /^(?:composition|\uAD6C\uC131)\b/i;
const PAGE_AUDIT = /^page[- ]?audit\b/i;
const MOTION_WATCHED = /^(?:motion\s+watched|\uBAA8\uC158\s*\uAD00\uCC30|\uC6C0\uC9C1\uC784\s*\uAD00\uCC30)\b/i;
const CRITIQUE = /^(?:re-?)?critique\b|^(?:\uC7AC)?\uBE44\uD3C9\b|^critic\b/i;
const RECRITIQUE = /^re-?critique\b|^\uC7AC\uBE44\uD3C9\b/i;
const SPECIALISTS = [
  ['impeccable', /impeccable/i, /craft|polish|visual quality|\uC2DC\uAC01\s*\uD488\uC9C8|\uC644\uC131\uB3C4/i],
  ['ui-ux-pro-max', /ui[- ]?ux[- ]?pro[- ]?max/i, /content|input|recovery|\uB0B4\uC6A9|\uC785\uB825|\uBCF5\uAD6C/i],
  ['web-design-guidelines', /web-design-guidelines/i, /accessib|a11y|responsive|\uC811\uADFC\uC131|\uBC18\uC751\uD615/i],
];
const NOT_RUN = /not run|\uBBF8\uC2E4\uD589|\uC548\s*\uB3CC\uB9BC|\uB3CC\uB9AC\uC9C0\s*\uC54A|\uBBF8\uC124\uCE58|not installed|missing/i;
const SEEN = /(?:seen|\uBCF4\uC784|\uBCF8\s*\uAC83|\uBD24|watched)\s*[:\uFF1A]\s*(.{12,})/i;
const CAPTURE_FILE = /[\w@./-]+\.(?:png|jpe?g|webp)\b/gi;
const MEDIA_FILE = /[\w@./-]+\.(?:png|jpe?g|webp|webm|mp4|gif)\b/i;
// what a `seen:` claim must hold: a named file and a concrete observation, not a verdict word
const SEEN_VAGUE = new RegExp([
  /looks?\s+(?:good|fine|ok(?:ay)?|right|great|correct|as expected)|as expected|as intended|no (?:issues?|problems?|defects?)/.source,
  /nothing (?:wrong|odd|off)|all good|\b(?:ok(?:ay)?|fine|good|great|correct|clean|checked|verified|confirmed|done|pass(?:ed)?)\b/.source,
  /\uC815\uC0C1|\uBB38\uC81C\s*\uC5C6|\uC774\uC0C1\s*\uC5C6|\uD655\uC778(?:\uD568|\uD588|\uB428|\uC644\uB8CC)?|\uC88B\uC74C|\uAD1C\uCC2E|\uC798\s*\uB428|\uD1B5\uACFC/.source,
].join('|'), 'gi');
export function seenProblem(cell) {
  const m = cell.match(SEEN);
  if (!m) return 'no `seen:` text';
  if (!MEDIA_FILE.test(cell)) return 'it names no capture or sheet file (`a.png`, `sheet.png`, `clip.webm`)';
  const said = m[1].replace(/\([^)]*\)/g, ' ').replace(new RegExp(MEDIA_FILE.source, 'gi'), ' ').replace(SEEN_VAGUE, ' ');
  const words = said.match(/[A-Za-z]{2,}|[\uAC00-\uD7A3]+|\d+(?:\.\d+)?\s*(?:px|ms|%)/g) || [];
  if (words.length < 5) return `\`seen:\` holds no concrete observation ("${m[1].trim().slice(0, 40)}"): say what the capture shows (what leads, what repeats, what is cut, how it moves)`;
  return null;
}
const RECORDING = /[\w@./-]+\.(?:webm|mp4|gif|png|jpe?g|webp)\b|filmstrip|contact sheet|sheet|recording|\uB179\uD654|\uC2DC\uD2B8/i;
const WAIVED = /(?:accepted|waived) by (?:the )?user\s*[:\uFF1A]?\s*["\u201C'\u2018]|\uC0AC\uC6A9\uC790\s*(?:\uC218\uC6A9|\uBA74\uC81C|\uD5C8\uC6A9)\s*[:\uFF1A]?\s*["\u201C'\u2018]/i;
const NOT_REMEASURED = new RegExp('(?:규칙\\s*(?:표|행)|rule\\s*(?:table|rows?|coverage))[^.\\n]{0,24}(?:' +
  '(?:재측정|다시\\s*(?:재|돌리))[가-힣]{0,3}\\s*(?:안|않|못)|\\bnot re-?(?:measured|run)\\b|' +
  're-?(?:measured|run)\\b[^.\\n]{0,3}\\bnot\\b(?![\\s-]*spot))', 'i');
const OPEN_KEYS = {
  composition: /composition|\uAD6C\uC131/i, 'page-audit': /page[- ]?audit|\uD398\uC774\uC9C0\s*\uAC10\uC0AC/i, motion: /motion|\uBAA8\uC158|\uC6C0\uC9C1\uC784/i,
  critique: /critique|critic|\uBE44\uD3C9/i, 'rule rows': /rule rows?|\uADDC\uCE59\s*(?:\uD45C|\uD589)|\uC7AC\uCE21\uC815/i, 'visual change': /unverified|\uBBF8\uAC80\uC99D|\uBBF8\uD655\uC778|\uAC80\uC0AC\s*\uC548/i,
  impeccable: /impeccable/i, 'ui-ux-pro-max': /ui[- ]?ux[- ]?pro[- ]?max/i, 'web-design-guidelines': /web-design-guidelines/i,
  'affected rows': /affected rows?|\uC601\uD5A5\s*\uD589|\uC7AC\uC2E4\uD589/i,
};

function visualFiles(lines) {
  const out = [];
  for (const raw of lines) {
    const m = raw.match(CHANGED_LINE);
    if (!m) continue;
    for (const f of m[1].replaceAll('`', ' ').match(VISUAL_FILE) || []) {
      const at = m[1].indexOf(f);
      const before = m[1].slice(Math.max(0, at - 30), at + f.length);
      if (!NOT_PRODUCT.test(before) && !NOT_PRODUCT.test(f)) out.push(f);
    }
    const rest = m[1].replace(VISUAL_FILE, '');
    if (!out.length && MEDIA_WORD.test(rest) && !/(?:코드|미디어|파일|화면)?\s*·?\s*(?:미디어\s*)?변경\s*없음|\bno (?:code|media|file|visual) change/i.test(rest)) out.push(rest.match(MEDIA_WORD)[0]);
  }
  return out;
}

// the text of one six-line item: its line and the lines under it, to the next label, blank line or list
function itemText(lines, re) {
  const parts = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(re);
    if (!m) continue;
    parts.push(m[1]);
    for (let j = i + 1; j < lines.length; j += 1) {
      const t = lines[j];
      if (!t.trim() || SIX_LINE.test(t) || RESULTS_LABEL.test(t) || NONE_RAN.test(t) || cellsOf(t) || /^\s{0,3}#/.test(t)) break;
      parts.push(t);
    }
  }
  return parts.join('\n');
}

function verdictFails(s) {
  return /\b[A-Z]\s*=\s*FAIL\b|\bFAIL(?:ED)?\b/.test(s);
}

// read a project's DESIGN.md and TASK.md once
const projectCache = new Map();
export function loadProject(dir) {
  if (!dir) return null;
  if (projectCache.has(dir)) return projectCache.get(dir);
  const read = (name) => { try { return readFileSync(join(dir, name), 'utf8'); } catch { return null; } };
  const p = { dir, design: read('DESIGN.md'), task: read('TASK.md') };
  if (!p.design && !p.task) { projectCache.set(dir, null); return null; }
  p.rows = [];
  if (p.design) {
    let inCov = false;
    for (const line of p.design.split(/\r?\n/)) {
      const h = line.match(HEADING);
      if (h) inCov = /rule coverage/i.test(h[2]);
      if (!inCov || !line.trim().startsWith('|') || RULE_ROW.test(line.trim())) continue;
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells.length >= 6 && !/^rule$/i.test(cells[0])) p.rows.push({ rule: cells[0], sizes: cells[4] || '' });
    }
  }
  projectCache.set(dir, p);
  return p;
}

// TASK.md entries: heading, stamp value, visual files named, saved report path
export function taskEntries(task) {
  const entries = [];
  let cur = null;
  for (const line of task.split(/\r?\n/)) {
    const h = line.match(/^##\s+(T\d+\w*)\b(.*)$/);
    if (h) { cur = { id: h[1], title: h[2].replace(/^\s*\/\s*/, '').trim(), lines: [] }; entries.push(cur); continue; }
    if (cur) cur.lines.push(line);
  }
  for (const e of entries) {
    const text = e.lines.join('\n');
    const st = text.match(/^Report stamp(?:\s*\([^)]*\))?\s*[:\uFF1A]\s*(.*)$/m);
    e.stamp = st ? st[1].trim() : '';
    e.noneRan = !st || /^(?:none ran|none|not stamped|\uC5C6\uC74C|\uC2E4\uD589\s*\uC548\s*\uD568)/i.test(e.stamp);
    const changed = e.lines.filter((l) => /^(?:Changed(?: files)?|Result|\uC5C5\uB370\uC774\uD2B8 \uD30C\uC77C|\uBCC0\uACBD \uD30C\uC77C)\s*[:\uFF1A]/i.test(l))
      .map((l) => l.replace(/^(?:Changed(?: files)?|Result|\uC5C5\uB370\uC774\uD2B8 \uD30C\uC77C|\uBCC0\uACBD \uD30C\uC77C)\s*[:\uFF1A]/i, '\uC5C5\uB370\uC774\uD2B8 \uD30C\uC77C:'));
    e.visual = visualFiles(changed);
    const rep = text.match(/^Report\s*[:\uFF1A]\s*`?([^`\s]+\.md)`?/m) || text.match(/\[(?:\uBCF4\uACE0|report)\]\(([^)]+\.md)\)/i);
    e.report = rep ? rep[1] : null;
  }
  return entries;
}

export function analyze(text, options = {}) {
  const findings = check(text);
  const open = []; // [name, why]
  const lines = text.split(/\r?\n/);
  const live = []; // lines outside code blocks
  let code = false;
  for (const l of lines) { if (l.trim().startsWith('```')) { code = !code; continue; } live.push(code ? '' : l); }
  const at = (re) => live.findIndex((l) => re.test(l)) + 1;
  const noneRan = live.some((l) => NONE_RAN.test(l));
  const rows = [];
  live.forEach((l, i) => { const c = cellsOf(l); if (c) rows.push({ no: i + 1, cells: c, name: c[0] }); });
  const project = options.project ? loadProject(options.project) : null;
  const prose = live.filter((l) => !cellsOf(l)).join('\n');
  const files = visualFiles(live);
  const kindLine = live.map((l) => l.match(KIND_LINE)).find(Boolean);
  const kind = kindLine ? (KINDS.find(([, re]) => re.test(kindLine[1])) || ['unknown'])[0] : null;
  const designRan = rows.length > 0;
  const visual = files.length > 0 || (kind && !['none', 'review'].includes(kind));
  let building = visual && kind !== 'review' && kind !== 'none';
  const add = (no, rule, quote, msg) => findings.push([no, rule, quote, msg]);
  const six = live.some((l) => SIX_LINE.test(l));

  // R8 the work kind decides which gates apply
  if ((visual || designRan) && !kind) {
    add(at(CHANGED_LINE) || 0, 'R8', files.slice(0, 3).join(', '),
      'this report changes or measures the screen: say which work it is in one line, `work kind: local repair`, ' +
      '`material`, `new direction`, `review only` or `no visual change` (SKILL.md, Decide the scope)');
  } else if (kind && ['none', 'review'].includes(kind) && files.length) {
    add(at(KIND_LINE), 'R8', files.slice(0, 3).join(', '),
      `the work kind says nothing visible changed, but the changed files include ${files.slice(0, 3).join(', ')}`);
  }

  // R15 zero-check: a visible change with no design check run
  if (noneRan && files.length) {
    const remaining = itemText(live, REMAINING_LINE);
    const resolved = itemText(live, RESOLVED_LINE);
    const honest = OPEN_KEYS['visual change'].test(remaining) && (!resolved.trim() || /^\s*\uC5C6\uC74C|^\s*none\b/i.test(resolved));
    // an honest zero-check turn is held open as one item; the per-check lines would only repeat it
    if (honest) { open.push(['visual change', `changed ${files.slice(0, 3).join(', ')} with no design check`]); building = false; }
    else {
      add(at(NONE_RAN), 'R15', files.slice(0, 3).join(', '),
        'design checks: none ran, but this turn changed what the screen shows: run the checks this change needs ' +
        '(composition, page-audit, the affected rule rows); or leave \uD574\uACB0 as \uC5C6\uC74C and list the change under \uB0A8\uC740 \uBB38\uC81C ' +
        'as unverified (\uBBF8\uAC80\uC99D), which keeps the work open');
    }
  }

  if (building) {
    // R9 whole-page composition, read by a person, at the narrowest and widest sizes
    const comps = rows.filter((r) => COMPOSITION.test(r.name));
    if (!comps.length) {
      add(at(CHANGED_LINE) || at(KIND_LINE) || 0, 'R9', '',
        'no `composition` line: capture each changed page whole at its narrowest and widest size, look at it as one ' +
        'page (what leads, what repeats, how the sections meet) and write `composition <page> | read | 390x844, ' +
        '1440x900 full page | rendered | seen: <what you saw> (captures a.png, b.png)`; rules measured one section at ' +
        'a time do not show the page');
    }
    const widths = [];
    for (const r of comps) {
      const sizes = r.cells[2].match(/\d{3,4}\s*[x\u00D7]\s*\d{3,4}/g) || [];
      widths.push(...sizes.map((s) => Number(s.split(/[x\u00D7]/)[0])));
      const caps = r.cells[r.cells.length - 1].match(CAPTURE_FILE) || [];
      const seenWhy = seenProblem(r.cells[r.cells.length - 1]);
      if (seenWhy) {
        add(r.no, 'R9', r.name, `a composition line says what was seen in the named capture: \`seen: <what leads, what repeats, ` +
          `what is cut or crowded> (captures a.png, b.png)\`; naming a capture is not reading it (${seenWhy})`);
      }
      if (caps.length < Math.max(1, sizes.length)) {
        add(r.no, 'R9', r.name, `name one full-page capture per size (${sizes.length || 1} size(s), ${caps.length} capture(s) named)`);
      }
      if (/issue|fail|\uBB38\uC81C/i.test(r.cells[1]) && !WAIVED.test(r.cells[r.cells.length - 1])) open.push(['composition', `${r.name}: ${r.cells[1]}`]);
    }
    if (comps.length && widths.length && !/desktop only|\uB370\uC2A4\uD06C\uD1B1\s*\uC804\uC6A9/i.test(comps.map((r) => r.cells[2]).join(' '))) {
      if (!widths.some((w) => w <= 480) || !widths.some((w) => w >= 1024)) {
        add(comps[0].no, 'R9', comps[0].name, 'composition is read at the narrowest (\u2264480) and the widest (\u22651024) size the page ' +
          'supports, each with its capture; or say `desktop only` in the sizes cell');
      }
    }
    // R10 page-audit: rhythm, clipped text, narrow reachability
    const audits = rows.filter((r) => PAGE_AUDIT.test(r.name));
    if (!audits.length) {
      add(at(CHANGED_LINE) || 0, 'R10', '',
        'no `page-audit` line: run `node <skill folder>/scripts/page-audit.mjs --url <local preview> --sizes ' +
        '<widest>,390x844,360x640 --scroll 0,<mid-scroll positions> --out <dir>` and copy its suggested line ' +
        '(`page-audit | not run | ... | <reason>` keeps the work open)');
    }
    for (const r of audits) {
      const n = Number((r.cells[1].match(/(\d+)\s*(?:finding|\uC9C0\uC801)/i) || [])[1]);
      if (NOT_RUN.test(r.cells[1]) || (Number.isFinite(n) && n > 0) || /fail/i.test(r.cells[1])) {
        if (!WAIVED.test(r.cells[r.cells.length - 1])) open.push(['page-audit', `${r.name}: ${r.cells[1]}`]);
      }
    }
  }

  // R11 motion is watched, not only timed
  const sixText = [itemText(live, WORK_LINE), itemText(live, CHANGED_LINE), itemText(live, RESOLVED_LINE)].join('\n');
  const motionRows = rows.filter((r) => MOTION_WORD.test(r.name) && !MOTION_WATCHED.test(r.name) && !PAGE_AUDIT.test(r.name));
  const motionChange = building && (MOTION_WORD.test(sixText) || motionRows.length > 0);
  const watched = rows.filter((r) => MOTION_WATCHED.test(r.name));
  if (motionChange && !watched.length) {
    const timed = motionRows.find((r) => FRAME_ONLY.test(r.cells.join(' ')));
    add(timed ? timed.no : at(WORK_LINE) || 0, 'R11', timed ? timed.name : '',
      'this change moves something (scroll, shrink, scrub, video, transition): frame times and state checks do not show ' +
      'how it moves. Run `scripts/filmstrip.mjs` on it, look at the sheet and write `motion watched <what> | watched | ' +
      '<size> x <gesture> | rendered | seen: <how it moves: even, stepped, stalls> (sheet <file>)`');
  }
  for (const r of watched) {
    const spot = r.cells[r.cells.length - 1];
    const seenWhy = seenProblem(spot);
    if (seenWhy) {
      add(r.no, 'R11', r.name, `a motion watched line names the recording or filmstrip sheet file and says what was seen in it (\`seen: ...\`; ${seenWhy})`);
    }
    if (/issue|uneven|stepped|fail|\uB04A|\uBB38\uC81C/i.test(r.cells[1]) && !WAIVED.test(spot)) open.push(['motion', `${r.name}: ${r.cells[1]}`]);
    else if (!WAIVED.test(spot)) {
      // the result cell says even, but the line's own reading says otherwise: the tool's verdict stands until watched again
      const rest = r.cells.slice(2).join(' ');
      const low = [...rest.matchAll(/moved\s+on\s+(\d+)\s+of\s+(\d+)|\b(\d+)\s*(?:of|\/)\s*(\d+)\s+frames/gi)]
        .find((m) => Number(m[1] ?? m[3]) < Number(m[2] ?? m[4]) / 2);
      if (/\buneven\b|\bstepped\b/i.test(rest) || low) open.push(['motion', `${r.name}: result ${r.cells[1]} but the line reads ${low ? low[0] : 'uneven'}`]);
    }
  }

  // R12 a critique FAIL stops the work until a re-critique passes or the user accepts it
  const crit = rows.filter((r) => CRITIQUE.test(r.name));
  const critProse = live.map((l, i) => [l, i + 1]).filter(([l]) => !cellsOf(l) && /(?:\uC7AC?\uBE44\uD3C9|re-?critique|critique)/i.test(l));
  if (building && ['material', 'new'].includes(kind) && !crit.length) {
    add(at(KIND_LINE), 'R12', '', 'material or new-direction work needs a fresh-context critique: `critique | A=PASS, B=..., C=... | ' +
      '<sizes x states> | rendered | <critique file>` (or `critique | not run | ... | <reason>`, which keeps the work open)');
  }
  if (!crit.length && critProse.length) {
    add(critProse[0][1], 'R12', '', 'the report mentions a critique: give it a results line with its verdict ' +
      '(`critique | A=PASS, B=FAIL, C=PASS | ... | <critique file>`), then a `re-critique` line once fixes are critiqued again');
  }
  const critiqueFiles = [];
  if (project) for (const [l] of critProse) for (const m of l.matchAll(/[\w./-]*critique[\w.-]*\.md/gi)) critiqueFiles.push(m[0]);
  let critOpen = null;
  for (const r of crit) {
    const failed = verdictFails(r.cells[1]) || NOT_RUN.test(r.cells[1]);
    const waived = WAIVED.test(r.cells[r.cells.length - 1]);
    if (RECRITIQUE.test(r.name) && !failed) critOpen = null;
    else if (failed && !waived) critOpen = `${r.name}: ${r.cells[1]}`;
    for (const m of r.cells.join(' ').matchAll(/[\w./-]*critique[\w.-]*\.md/gi)) critiqueFiles.push(m[0]);
  }
  if (!crit.length && critProse.some(([l]) => verdictFails(l) && !/\bPASS\b[^.]*$/.test(l))) critOpen = 'critique FAIL in the text';
  if (project && !critOpen && !crit.some((r) => RECRITIQUE.test(r.name))) {
    for (const f of new Set(critiqueFiles)) {
      let body = null;
      for (const base of [project.dir, join(project.dir, 'work', 'reports')]) {
        try { body = readFileSync(join(base, f.replace(/^.*work\/reports\//, f.startsWith('work/') ? 'work/reports/' : '')), 'utf8'); break; } catch { /* next */ }
      }
      const v = body && body.match(/^\s*\**Verdict\**\s*[:\uFF1A]\s*(.*)$/mi);
      if (v && verdictFails(v[1])) critOpen = `${f}: ${v[1].trim()} (no re-critique)`;
    }
  }
  if (critOpen) {
    open.push(['critique', critOpen]);
    const next = itemText(live, NEXT_LINE);
    if (six && !/re-?critique|\uC7AC\uBE44\uD3C9|\uBE44\uD3C9/i.test(next)) {
      add(at(NEXT_LINE) || 0, 'R12', critOpen, 'a critique is open (FAIL, or not run): the next work is the fix and a (re-)critique ' +
        '(or the user\'s explicit acceptance of the failed items), named in \uB2E4\uC74C \uC791\uC5C5, not further expansion or acceptance');
    }
  }

  // R13 generated or re-cut media: every shot maps to a reference frame
  const genAt = live.findIndex((l) => !cellsOf(l) && (GEN_TOOL.test(l) || GEN_MEDIA.test(l))) + 1;
  if (genAt && (building || kind === null)) {
    const start = live.findIndex((l) => SHOT_HEAD.test(l));
    const shotRows = [];
    if (start >= 0) {
      for (let i = start + 1; i < live.length && !/^\s{0,3}#/.test(live[i]); i += 1) {
        const t = live[i].trim();
        if (!t.startsWith('|') || RULE_ROW.test(t)) continue;
        const c = t.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
        if (/^shot$|^\uC0F7$|^\uCEF7$/i.test(c[0])) continue;
        shotRows.push({ no: i + 1, cells: c });
      }
    }
    const pointer = /shot map\s*[:\uFF1A]?\s*(?:in\s+)?DESIGN\.md|\uC0F7\s*\uB300\uC751\uD45C\s*[:\uFF1A]?\s*DESIGN\.md/i.test(prose) && project?.design && SHOT_HEAD.test(project.design.split(/\r?\n/).find((l) => SHOT_HEAD.test(l)) || '');
    if (!shotRows.length && !pointer) {
      add(genAt, 'R13', '', 'this turn generated or re-cut media: before generating, write `## Shot map` with one row per shot: ' +
        '`shot | reference frame (file or URL + time) | what matches | camera`. A shot with no reference frame is not made: ' +
        'invented scenes and crop-zooms of stills were rejected ("\uAD6C\uB2E5\uB2E4\uB9AC PPT", "\uBC24\uD2F0")');
    }
    for (const s of shotRows) {
      const ref = (s.cells[1] || '').trim();
      if (s.cells.length < 4 || NO_REF.test(ref) || !REF_PLACE.test(ref) || !REF_TIME.test(ref)) {
        add(s.no, 'R13', s.cells[0], 'this shot has no reference frame (a file or URL and a time or frame number): map it to a ' +
          'frame of the collected references, or drop the shot');
      }
    }
  }

  // R5+ removal or replacement: behaviour and affected rule rows travel with the element
  const removeAt = live.findIndex((l) => !cellsOf(l) && !BA_LINE.test(l.replaceAll('**', '')) &&
    sentences(l.replaceAll('`', '')).some((s) => REMOVE.test(s) && !REMOVE_NOT_UI.test(s) && !RELOCATE_NOT_UI.test(s))) + 1;
  if (removeAt && (building || visual)) {
    const ba = live.map((l, i) => [l.replaceAll('**', '').match(BA_LINE), i + 1]).filter(([m]) => m);
    if (!ba.length) {
      add(removeAt, 'R5', '', 'this report removes or replaces an element: add `before: element | content shown | route | behaviour` and ' +
        '`after: ...` lines (behaviour = the motion, scroll effect or interaction attached to it, or `none`), so an effect ' +
        'that lived on the removed element is not lost silently');
    }
    for (const [m, no] of ba) {
      const cells = m[2].replace(DECIDED_TAIL, '').split('|').map((c) => c.trim());
      if (cells.length < 4) {
        add(no, 'R5', cells[0], 'a removed or replaced element lists its behaviour in a fourth cell (motion, scroll effect, ' +
          'interaction; `none` when it had none)');
      }
    }
    const aff = live.map((l) => l.match(AFFECTED_LINE)).find(Boolean);
    if (!aff) {
      add(removeAt, 'R5', '', 'name the rule-coverage rows that render the removed or replaced element: `affected rows: H1, H2, ...` ' +
        '(each re-run, with its results line) or `affected rows: none (<why>)`');
    } else if (!/^\s*(?:none|\uC5C6\uC74C)\b/i.test(aff[1])) {
      for (const id of aff[1].split(/[\s,\u00B7\u3001;]+/).map((x) => x.replace(/[^\w-]/g, '')).filter((x) => /^[A-Z][A-Z0-9-]{1,14}$/.test(x))) {
        if (!rows.some((r) => r.name.split(/[\s(]/).includes(id) || r.name.startsWith(id))) open.push(['affected rows', `${id} not re-run`]);
      }
    }
  }

  // R14 specialist reviews: run with a named file, or not run and open
  const spec = new Map();
  for (const r of rows) for (const [name, re] of SPECIALISTS) if (re.test(r.name)) spec.set(name, r);
  if (building && ['material', 'new'].includes(kind)) {
    for (const [name] of SPECIALISTS) {
      if (!spec.has(name)) {
        add(at(KIND_LINE), 'R14', name, `material or new-direction work names each specialist review: \`${name} | run | ... | <SKILL.md path> sha256 <hex>\`, ` +
          `or \`${name} | not run | ... | <why>\` (doctor says which are installed); a missing specialist is never a pass`);
      }
    }
  }
  for (const [name, r] of spec) {
    const spot = r.cells[r.cells.length - 1];
    if (NOT_RUN.test(r.cells[1])) { if (!WAIVED.test(spot)) open.push([name, `${name} not run`]); continue; }
    if (!/SKILL\.md/i.test(spot) || !/\b[0-9a-f]{8,64}\b/i.test(spot)) {
      add(r.no, 'R14', name, 'a specialist review that ran names the SKILL.md it applied and its SHA-256 prefix (doctor prints both)');
    }
  }
  for (const [name, re, claim] of SPECIALISTS) {
    const r = spec.get(name);
    if (r && !NOT_RUN.test(r.cells[1])) continue;
    for (const s of prose.split('\n').flatMap((l) => sentences(l))) {
      if ((re.test(s) || (claim.test(s) && /review|\uB9AC\uBDF0|\uAC80\uD1A0/i.test(s))) && PASS.test(s) && !NOT_CLAIM.test(s) && !NOT_RUN.test(s)) {
        add(at(new RegExp(s.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) || 0, 'R14', s.slice(0, 60),
          `${name} did not run in this report, so its review cannot pass: say \`not run\` and keep the claim open`);
        break;
      }
    }
  }

  // rule rows admitted not re-run
  if (building && NOT_REMEASURED.test(prose)) open.push(['rule rows', 'rule-coverage rows not re-run after this change']);

  // project rules
  if (project) {
    if (building && project.design && project.rows.length && !project.rows.some((r) => /^REACH\b|\breach\b|\uB3C4\uB2EC/i.test(r.rule) &&
        (r.sizes.match(/\d{3,4}/g) || []).some((w) => Number(w) <= 480))) {
      add(0, 'P1', 'DESIGN.md', 'Rule coverage has no reachability row: add `REACH every destination linked from the header or navigation ' +
        'is reachable at every covered width (visible link or a menu a visible toggle opens)` with the narrow sizes (360, 390) ' +
        'and run it with page-audit; box and overflow rows do not show that a page can be reached');
    }
    if (project.design) {
      const named = new Set();
      for (const s of sentences(prose)) for (const m of s.matchAll(/(?<![\w-])D(\d{1,4})(?![\w-])/g)) named.add(`D${m[1]}`);
      for (const d of named) {
        if (!project.design.match(new RegExp(`^${d}\\b`, 'm'))) continue; // not a decision of this DESIGN.md
        const row = project.rows.some((r) => new RegExp(`(?<![\\w-])${d}(?![\\w-])`).test(r.rule));
        const para = project.design.split(/\r?\n/).find((l) => new RegExp(`^${d}\\b`).test(l)) || '';
        if (!row && !/no rule row|\uADDC\uCE59\s*\uD589\s*\uC5C6\uC74C|no measurable rule|\uCE21\uC815\s*\uADDC\uCE59\s*\uC5C6\uC74C/i.test(para)) {
          add(0, 'P2', d, `${d} has no rule-coverage row: add a row naming ${d} (check, sizes, states) or say in the decision ` +
            '`no rule row: <why>`; a decision with no row is unmeasured and its change is not checked again');
        }
      }
    }
    if (project.task && noneRan) {
      const entries = taskEntries(project.task);
      let streak = 0;
      for (let i = entries.length - 1; i >= 0 && entries[i].noneRan && entries[i].visual.length; i -= 1) streak += 1;
      if (streak >= 1) {
        const ids = entries.slice(entries.length - streak).map((e) => e.id);
        add(at(NONE_RAN), 'P3', ids.join(', '), `this is turn ${streak + 1} in a row with no design check after visible changes ` +
          `(${ids.join(', ')}): run the checks those changes need before another unchecked turn`);
      }
    }
  }

  // R16 open items are named under \uB0A8\uC740 \uBB38\uC81C and never under \uD574\uACB0
  if (six && open.length) {
    const remaining = itemText(live, REMAINING_LINE);
    const resolved = itemText(live, RESOLVED_LINE);
    for (const [name, why] of open) {
      const key = OPEN_KEYS[name] || new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (!key.test(remaining)) {
        add(at(REMAINING_LINE) || 0, 'R16', name, `open item not under \uB0A8\uC740 \uBB38\uC81C: ${why}. It blocks completion until a later report closes it`);
      }
      if (key.test(resolved) && name !== 'visual change') {
        add(at(RESOLVED_LINE), 'R16', name, `${name} is open (${why}); it cannot be listed under \uD574\uACB0`);
      }
    }
  }
  return { findings, open, noneRan, kind, visual: files };
}


// the project folder whose DESIGN.md / TASK.md the gates read: --project, else the current folder
function projectDir(explicit) {
  const dir = resolve(explicit || process.cwd());
  return loadProject(dir) ? dir : null;
}

function printFindings(findings) {
  const lines = [`report-check: ${findings.length} finding(s)`];
  for (const [no, rule, quote, msg] of findings) {
    lines.push(`${no ? `line ${no}` : 'report'} [${rule}] ${quote ? `${quote} -- ` : ''}${msg}`);
  }
  process.stdout.write(`${lines.join('\n')}\n`);
}

function verify(path, options) {
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    process.stderr.write(`report-check: cannot read ${path}: ${error.message}\n`);
    return 2;
  }
  const { body, stampLine } = splitStamp(text);
  if (!stampLine) {
    process.stdout.write('stamp: missing (the sent report does not end with a report-check stamp)\n');
    return 1;
  }
  const a = analyze(body, options);
  const expected = stamp(body, options);
  if (expected !== stampLine) {
    process.stdout.write(`stamp: mismatch (stamp says ${stampLine.slice(17)}; the text above it is ${expected.slice(17)})\n`);
    return 1;
  }
  if (a.findings.length) {
    process.stdout.write(`stamp: match (${expected.slice(17)}); text ${a.findings.length} finding(s)\n`);
    return 1;
  }
  if (a.open.length) {
    process.stdout.write(`stamp: match (${expected.slice(17)}); text ok; open ${a.open.length}: ` +
      `${a.open.map(([n, why]) => `${n} (${why})`).join('; ')} -- not complete\n`);
    return 3;
  }
  process.stdout.write(`stamp: match (${expected.slice(17)}); text ok\n`);
  return 0;
}

// --audit TASK.md: zero-check turns after visible changes, streaks, and stamps nobody can verify
export function auditTask(taskPath) {
  const task = readFileSync(taskPath, 'utf8');
  const dir = dirname(taskPath);
  const entries = taskEntries(task);
  const out = [];
  let streak = [];
  const flush = () => { if (streak.length >= 2) out.push(['A2', streak.join(', '), `${streak.length} turns in a row changed visible files with no design check`]); streak = []; };
  for (const e of entries) {
    if (e.noneRan && e.visual.length) {
      out.push(['A1', e.id, `stamp "${e.stamp || 'missing'}" but changed ${e.visual.slice(0, 3).join(', ')}`]);
      streak.push(e.id);
      continue;
    }
    flush();
    if (e.noneRan) continue;
    if (!e.report) { out.push(['A3', e.id, `stamp "${e.stamp}" has no saved report to verify it against`]); continue; }
    let body;
    try { body = readFileSync(join(dir, e.report), 'utf8'); } catch {
      out.push(['A3', e.id, `stamp "${e.stamp}": saved report ${e.report} not found`]);
      continue;
    }
    const { body: text, stampLine } = splitStamp(body);
    const stated = (e.stamp.match(/report-check: ok [\d,]+ chars [0-9a-f]{8}/) || [''])[0];
    if (!stampLine) out.push(['A4', e.id, `${e.report} does not end with a stamp`]);
    else if (stated && !stampLine.startsWith(stated)) out.push(['A4', e.id, `TASK stamp ${stated.slice(17)} differs from the report's ${stampLine.slice(17)}`]);
    else if (stamp(text, { project: dir }).slice(0, stampLine.length) !== stampLine && stamp(text).split(' ').slice(0, 6).join(' ') !== stampLine.split(' ').slice(0, 6).join(' ')) {
      out.push(['A4', e.id, `${e.report}: its stamp does not match its text (edited after the check, or typed by hand)`]);
    }
  }
  flush();
  return { entries: entries.length, findings: out };
}

function main(argv) {
  const args = [...argv];
  let project;
  const pi = args.indexOf('--project');
  if (pi >= 0) { project = args[pi + 1]; args.splice(pi, 2); if (!project) { process.stderr.write('report-check: --project needs a folder\n'); return 2; } }
  if (args.length === 2 && args[0] === '--audit') {
    let result;
    try { result = auditTask(args[1]); } catch (error) {
      process.stderr.write(`report-check: cannot read ${args[1]}: ${error.message}\n`);
      return 2;
    }
    const lines = [`report-check audit: ${result.entries} entries, ${result.findings.length} finding(s)`];
    for (const [rule, id, msg] of result.findings) lines.push(`${id} [${rule}] ${msg}`);
    process.stdout.write(`${lines.join('\n')}\n`);
    return result.findings.length ? 1 : 0;
  }
  const options = { project: projectDir(project) };
  if (args.length === 2 && args[0] === '--verify') return verify(args[1], options);
  if (args.length !== 1) {
    process.stderr.write('usage: node report-check.mjs [--project DIR] REPORT.md | --verify SENT.md | --audit TASK.md\n');
    return 2;
  }
  let text;
  try {
    text = readFileSync(args[0], 'utf8').replace(/^﻿/, '');
  } catch (error) {
    process.stderr.write(`report-check: cannot read ${args[0]}: ${error.message}\n`);
    return 2;
  }
  const body = splitStamp(text).body;
  const a = analyze(body, options);
  if (!a.findings.length) {
    process.stdout.write(`${stamp(body, options)}\n`);
    if (a.open.length) process.stdout.write(`open (name each under 남은 문제; not complete): ${a.open.map(([n, why]) => `${n} (${why})`).join('; ')}\n`);
    return 0;
  }
  printFindings(a.findings);
  return 1;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  process.exitCode = main(process.argv.slice(2));
}
