import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/cases.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], {encoding: 'utf8'});
const SPEC = '# SPEC-002: Example\n\n## Acceptance criteria\n\n- **AC-1:** One.\n- **AC-2:** Two.\n';
const draftCase = (id, criteria) => ({
  id, title: 'A title', criteria, testType: 'Functional', scenarioType: 'Negative', prerequisites: 'Agent A exists', testData: 'agent.a@staff.example.test',
  steps: [{action: 'Do it', expected: ['First result', 'Second result']}, {action: 'Look again', expected: ['Unchanged']}],
});
const good = () => ({
  cases: [draftCase('TC-008', ['AC-1'])], proofs: [{criterion: 'AC-1', case: 'TC-008', step: 2, notices: 'It changes later'}],
  questions: [{criterion: 'AC-2', question: 'How many?'}],
});

/** Two specs. The other one has TC-007, so the next free number is TC-008. */
function project(t, own) {
  const root = mkdtempSync(join(tmpdir(), 'cases-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const put = (path, text) => {mkdirSync(dirname(join(root, path)), {recursive: true}); writeFileSync(join(root, path), text); return join(root, path);};
  put('specs/README.md', 'text');
  put('specs/SPEC-001-other/test-cases.md', '| TC-007 | Other | AC-1 | Functional | Positive |\n');
  const spec = put('specs/SPEC-002-example/spec.md', SPEC);
  if (own) put('specs/SPEC-002-example/test-cases.md', own);
  return {spec, put, draft: (value) => put('draft.json', JSON.stringify(value))};
}
function refuses(t, change, message, own) {
  const {spec, draft} = project(t, own), value = good();
  change(value);
  for (const command of ['check', 'write']) {
    const done = run(command, spec, draft(value));
    assert.equal(done.status, 1, done.stdout + done.stderr);
    assert.match(done.stderr, message);
    assert.equal(done.stdout, '');
  }
}

test('writes a draft in our format, and accepts its own output', (t) => {
  const {spec, put, draft} = project(t), value = good();
  value.cases[0].criteria.push('AC-2');
  value.proofs.push({criterion: 'AC-2', case: 'TC-008', step: 1, notices: 'Nothing happens'});
  assert.equal(run('check', spec, draft(value)).status, 0);
  const text = run('write', spec, draft(value)).stdout;
  assert.match(text, /^# Test cases for SPEC-002\n\n\| \*\*1\. CASE DETAILS\*\* /);
  assert.match(text, /\| TC-008 \| A title \| AC-1, AC-2 \| Functional \| Negative \|\n/);
  assert.match(text, /\| \*\*1\*\* \| Do it \| First result \|  \|  \|\n\| \*\*\+\*\* \|  \| Second result \|  \|  \|\n\| \*\*2\*\* \| Look again \| Unchanged \|  \|  \|\n$/);
  put('specs/SPEC-002-example/test-cases.md', text);
  assert.equal(run('check', spec).status, 0, run('check', spec).stderr);
});
test('adds to existing cases and keeps their text and line endings', (t) => {
  const first = project(t), before = run('write', first.spec, first.draft(good())).stdout.replaceAll('\n', '\r\n');
  const {spec, draft} = project(t, before), value = good();
  value.cases[0].id = value.proofs[0].case = 'TC-009';
  const text = run('write', spec, draft(value)).stdout;
  assert(text.startsWith(before));
  assert.match(text, /\| TC-009 \|/);
  assert(!/[^\r]\n/.test(text));
});
test('a question counts as an answer for a criterion, a missing one does not', (t) => {
  const {spec, draft} = project(t);
  assert.equal(run('check', spec, draft(good())).status, 0);
  refuses(t, (value) => {value.questions = [];}, /AC-2: neither a case nor a question/);
});
test('refuses wrong references', (t) => {
  refuses(t, (value) => {value.cases[0].criteria.push('AC-9');}, /TC-008: AC-9 is not in the spec/);
  refuses(t, (value) => {value.cases[0].criteria.push('AC-2');}, /TC-008: names AC-2, but no proof/);
  refuses(t, (value) => {value.proofs[0].step = 3;}, /step 3: there is no such place/);
  refuses(t, (value) => {value.proofs[0].notices = ' ';}, /names no fault/);
  refuses(t, (value) => {value.questions.push({criterion: 'AC-9', question: 'What?'});}, /question about AC-9/);
});
test('refuses a number that is used, skipped, or taken by a case of the same spec', (t) => {
  for (const id of ['TC-007', 'TC-010']) refuses(t, (value) => {value.cases[0].id = value.proofs[0].case = id;}, /the next free number is TC-008/);
  refuses(t, () => {}, /the next free number is TC-009/, '| TC-008 | Mine | AC-1 | Functional | Positive |\n');
});
test('refuses incomplete cases and texts that break the table', (t) => {
  refuses(t, (value) => {value.cases[0].steps[0].expected = [];}, /step 1 has no expected result/);
  refuses(t, (value) => {value.cases[0].steps = [];}, /it has no steps/);
  refuses(t, (value) => {delete value.cases[0].testData;}, /test data is empty/);
  refuses(t, (value) => {value.cases[0].testType = 'Other';}, /the test type must be one of/);
  refuses(t, (value) => {value.cases[0].testData = 'contacts/<id>';}, /put <\.\.\.> into backticks/);
  for (const text of ['a | b', 'a\nb']) refuses(t, (value) => {value.cases[0].steps[1].action = text;}, /would break the table/);
});
test('finds a wrong number, an unknown criterion and a missing case in a finished file', (t) => {
  const {spec, draft} = project(t);
  const text = run('write', spec, draft(good())).stdout;
  const done = run('check', project(t, text.replace('| AC-1 |', '| AC-9 |').replace('TC-008', 'TC-007')).spec);
  assert.equal(done.status, 1);
  for (const message of [/TC-007: this number is used twice/, /TC-007: AC-9 is not in the spec/, /AC-1: no case names it/]) assert.match(done.stderr, message);
});
test('refuses what is no spec or no draft with a plain reason', (t) => {
  const {spec, put} = project(t);
  for (const args of [[], ['check'], ['write', spec], ['publish', spec], ['check', spec], ['check', put('specs/SPEC-003-x/spec.md', 'text')], ['check', spec, put('a.json', '{')], ['check', spec, put('b.json', '{"cases": [null], "proofs": [], "questions": []}')]]) {
    const done = run(...args);
    assert.equal(done.status, 2, args.join(' '));
    assert(!done.stderr.includes('    at '), done.stderr);
  }
});
test('the approved cases of this project have no problem of form', (t) => {
  const specs = fileURLToPath(new URL('../../specs/', import.meta.url));
  for (const name of ['SPEC-001-transcript-privacy', 'SPEC-002-professional-sender-name', 'SPEC-003-account-isolation']) {
    let present = true;
    try {readFileSync(join(specs, name, 'test-cases.md'));} catch {present = false;}
    if (!present) return t.skip('only inside the test repository');
    const done = run('check', join(specs, name, 'spec.md'));
    assert.equal(done.status, 0, done.stderr);
  }
});
