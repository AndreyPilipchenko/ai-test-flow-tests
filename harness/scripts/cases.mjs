#!/usr/bin/env node
// Checks and writes the test cases of one spec in specs/. Needs only Node, no tracker and no saved state.
// The form of a draft is described in docs/test-case-design.md.
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';

const USAGE = `cases check <spec.md>                check the cases next to a spec
cases check <spec.md> <draft.json>   check new cases that are not written yet
cases write <spec.md> <draft.json>   print the finished test-cases.md, and change nothing`;
const TEST_TYPES = ['Functional', 'Accessibility', 'Compatibility', 'UIUX', 'Security', 'Performance', 'Responsiveness', 'Localization'];
const SCENARIO_TYPES = ['Positive', 'Negative'];
const FILE = 'test-cases.md';

class Refused extends Error {}
const read = (file) => {try {return readFileSync(file, 'utf8');} catch {throw new Refused(`${file} cannot be read`);}};
const list = (value) => Array.isArray(value) ? value : [];
const filled = (value) => typeof value === 'string' && value.trim() !== '';
const numbers = (text) => [...text.matchAll(/^\| *(TC-\d+) *\|/gm)].map((row) => row[1]);

/** The cases of a finished file. */
function parse(text) {
  const cases = [];
  let row;
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const [first, ...cells] = line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
    if (/^TC-\d+$/.test(first)) {
      cases.push(row = {id: first, title: cells[0], criteria: (cells[1] ?? '').split(',').map((name) => name.trim()).filter(Boolean), testType: cells[2], scenarioType: cells[3], steps: []});
    } else if (!row) continue;
    else if (first === '**Prerequisites**') row.prerequisites = cells[0];
    else if (first === '**Test data**') row.testData = cells[0];
    else if (/^\*\*\d+\*\*$/.test(first)) row.steps.push({action: cells[0], expected: [cells[1]]});
    else if (first === '**+**') row.steps.at(-1)?.expected.push(cells[1]);
  }
  return cases;
}

function caseProblems(entry, criteria) {
  const problems = [];
  if (!TEST_TYPES.includes(entry.testType)) problems.push(`the test type must be one of ${TEST_TYPES.join(', ')}`);
  if (!SCENARIO_TYPES.includes(entry.scenarioType)) problems.push(`the scenario type must be ${SCENARIO_TYPES.join(' or ')}`);
  for (const [name, value] of [['title', entry.title], ['prerequisites', entry.prerequisites], ['test data', entry.testData]]) if (!filled(value)) problems.push(`${name} is empty`);
  if (!list(entry.steps).length) problems.push('it has no steps');
  list(entry.steps).forEach((step, index) => {
    if (!filled(step?.action)) problems.push(`step ${index + 1} has no action`);
    if (!list(step?.expected).length || !step.expected.every(filled)) problems.push(`step ${index + 1} has no expected result, or an empty one`);
  });
  if (!list(entry.criteria).length) problems.push('it names no criterion');
  for (const name of list(entry.criteria)) if (!criteria.includes(name)) problems.push(`${name} is not in the spec`);
  return problems.map((problem) => `${entry.id}: ${problem}`);
}

function draftProblems(draft, existing, criteria, first) {
  const {cases, proofs, questions} = draft, problems = [];
  cases.forEach((entry, index) => {
    const id = `TC-${String(first + index).padStart(3, '0')}`;
    if (entry.id !== id) problems.push(`${entry.id}: the next free number is ${id}`);
    problems.push(...caseProblems(entry, criteria));
    const texts = [entry.title, entry.prerequisites, entry.testData, ...list(entry.steps).flatMap((step) => [step?.action, ...list(step?.expected)])];
    if (texts.some((text) => /[|\r\n]/.test(text ?? ''))) problems.push(`${entry.id}: | and line breaks would break the table`);
    if (texts.some((text) => /<[a-z/!]/i.test((text ?? '').replace(/`[^`]*`/g, '')))) problems.push(`${entry.id}: put <...> into backticks, or the rendered table hides it`);
    for (const name of list(entry.criteria)) if (!proofs.some((proof) => proof.case === entry.id && proof.criterion === name)) problems.push(`${entry.id}: names ${name}, but no proof shows the step`);
  });
  for (const proof of proofs) {
    const entry = cases.find((one) => one.id === proof.case);
    const where = `proof of ${proof.criterion} in ${proof.case}, step ${proof.step}`;
    if (!list(entry?.criteria).includes(proof.criterion) || !list(entry.steps)[proof.step - 1]) problems.push(`${where}: there is no such place`);
    if (!filled(proof.notices)) problems.push(`${where}: names no fault that the step would notice`);
  }
  for (const question of questions) {
    if (!criteria.includes(question.criterion)) problems.push(`question about ${question.criterion}: it is not in the spec`);
    if (!filled(question.question)) problems.push(`question about ${question.criterion}: it is empty`);
  }
  const named = new Set([...existing.flatMap((entry) => entry.criteria), ...proofs.map((proof) => proof.criterion), ...questions.map((question) => question.criterion)]);
  return [...problems, ...criteria.filter((name) => !named.has(name)).map((name) => `${name}: neither a case nor a question`)];
}

const table = (entry) => [
  '| **1. CASE DETAILS** |  |  |  |  |', '|---|---|---|---|---|',
  '| **ID** | **Title** | **Coverage reference** | **Test type** | **Scenario type** |',
  `| ${entry.id} | ${entry.title} | ${entry.criteria.join(', ')} | ${entry.testType} | ${entry.scenarioType} |`,
  '| **2. SETUP** |  |  |  |  |', `| **Prerequisites** | ${entry.prerequisites} |  |  |  |`, `| **Test data** | ${entry.testData} |  |  |  |`,
  '| **3. STEPS** | **Step action** | **Step expected result** |  |  |',
  ...entry.steps.flatMap((step, index) => step.expected.map((result, more) => more ? `| **+** |  | ${result} |  |  |` : `| **${index + 1}** | ${step.action} | ${result} |  |  |`)),
];

function finished(existing, number, cases) {
  // What is approved stays exactly as it is, with its line endings.
  const newline = existing.includes('\r\n') ? '\r\n' : '\n';
  const start = existing ? existing.replace(/(\r?\n)*$/, '') : `# Test cases for ${number}`;
  return [start, ...cases.map((entry) => table(entry).join(newline))].join(newline + newline) + newline;
}

function main([command, specPath, draftPath, ...rest]) {
  if (['help', '--help', '-h'].includes(command)) return console.log(USAGE);
  if (!['check', 'write'].includes(command) || !specPath || rest.length || (command === 'write' && !draftPath)) throw new Refused(`Use:\n${USAGE}`);
  const file = resolve(specPath), spec = read(file), folder = dirname(file), root = dirname(folder);
  const number = /^# (SPEC-\d+): /.exec(spec)?.[1];
  const criteria = [...spec.matchAll(/^- \*\*(AC-\d+):\*\* \S/gm)].map((match) => match[1]);
  if (!number || !criteria.length) throw new Refused(`${specPath} is not a spec in the format of specs/README.md`);
  const own = existsSync(join(folder, FILE)) ? read(join(folder, FILE)) : '';
  const others = readdirSync(root).filter((name) => name !== basename(folder) && existsSync(join(root, name, FILE))).flatMap((name) => numbers(read(join(root, name, FILE))));
  const existing = parse(own);

  let problems, draft;
  if (draftPath) {
    try {draft = JSON.parse(read(resolve(draftPath)));} catch (error) {throw error instanceof Refused ? error : new Refused(`${draftPath} is not JSON`);}
    if (![draft?.cases, draft?.proofs, draft?.questions].every((part) => Array.isArray(part) && part.every((entry) => entry && typeof entry === 'object'))) throw new Refused(`${draftPath} needs the lists cases, proofs and questions`);
    const used = [...others, ...numbers(own)].map((id) => Number(id.slice(3)));
    problems = draftProblems(draft, existing, criteria, Math.max(0, ...used) + 1);
  } else {
    if (!own) throw new Refused(`There is no ${FILE} next to ${specPath}`);
    const ids = existing.map((entry) => entry.id), covered = new Set(existing.flatMap((entry) => entry.criteria));
    problems = [
      ...ids.filter((id, index) => others.includes(id) || ids.indexOf(id) !== index).map((id) => `${id}: this number is used twice`),
      ...existing.flatMap((entry) => caseProblems(entry, criteria)),
      ...criteria.filter((name) => !covered.has(name)).map((name) => `${name}: no case names it`),
    ];
  }
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  } else if (command === 'write') process.stdout.write(finished(own, number, draft.cases));
  else console.log(`${number}: no problem of form in ${draft ? `${draft.cases.length} new` : existing.length} case${(draft?.cases ?? existing).length === 1 ? '' : 's'}`);
}

try {main(process.argv.slice(2));} catch (error) {
  if (!(error instanceof Refused)) throw error;
  console.error(error.message);
  process.exitCode = 2;
}
