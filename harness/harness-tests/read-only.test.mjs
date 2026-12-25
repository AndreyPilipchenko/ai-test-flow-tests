// Our copy only reads Azure DevOps and Jira. Changes there belong to the test case sync.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createAdoClient} from '../scripts/lib/integrations/ado-client.mjs';
import {readOnlyFetch} from '../scripts/lib/integrations/read-only.mjs';

const script = name => fileURLToPath(new URL(`../scripts/${name}`, import.meta.url));
const ado = 'https://ado.example.test/demo/_apis/', jira = 'https://jira.example.test/rest/api/3/', xray = 'https://xray.cloud.getxray.app/api/v2/';

function recordFetch(t, reply = {}) {
  const sent = [], original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {sent.push([init?.method ?? 'GET', String(url)]); return Response.json(reply);};
  t.after(() => {globalThis.fetch = original;}); return sent;
}

test('reads and searches are sent', async t => {
  const sent = recordFetch(t);
  await readOnlyFetch(`${ado}wit/workitems/1?api-version=7.1`);
  await readOnlyFetch(`${ado}wit/wiql?api-version=7.1&$top=5`, {method: 'POST', body: '{}'});
  await readOnlyFetch(`${ado}wit/workitemsbatch?api-version=7.1`, {method: 'POST', body: '{}'});
  await readOnlyFetch(`${jira}search/jql`, {method: 'POST', body: '{}'});
  await readOnlyFetch(`${xray}authenticate`, {method: 'POST', body: '{}'});
  await readOnlyFetch(`${xray}graphql`, {method: 'POST', body: JSON.stringify({query: 'query($id: String!) { getTest(issueId: $id) { issueId } }'})});
  assert.equal(sent.length, 6);
});

for (const [name, url, init] of [
  ['an edited case', `${ado}wit/workitems/1?api-version=7.1`, {method: 'PATCH'}],
  ['a new bug', `${ado}wit/workitems/$Bug?api-version=7.1`, {method: 'POST'}],
  ['a validated bug', `${ado}wit/workitems/$Bug?validateOnly=true&api-version=7.1`, {method: 'POST'}],
  ['a test run', `${ado}test/runs?api-version=7.1`, {method: 'POST'}],
  ['a pull request', `${ado}git/repositories/1/pullrequests?api-version=7.1`, {method: 'POST'}],
  ['a search route in the query', `${ado}test/runs?x=/_apis/wit/wiql`, {method: 'POST'}],
  ['a Jira issue', `${jira}issue`, {method: 'POST'}],
  ['a Jira update', `${jira}issue/DEMO-1`, {method: 'PUT'}],
  ['an Xray mutation', `${xray}graphql`, {method: 'POST', body: JSON.stringify({query: 'mutation { deleteTest(issueId: "1") }'})}],
  ['a mutation after a query', `${xray}graphql`, {method: 'POST', body: JSON.stringify({query: 'query a { x } mutation b { y }'})}],
  ['an unreadable Xray request', `${xray}graphql`, {method: 'POST', body: 'mutation'}],
  ['a Zephyr case', 'https://api.zephyrscale.smartbear.com/v2/testcases', {method: 'POST'}],
  ['a deletion', 'https://api.zephyrscale.smartbear.com/v2/testcases/1', {method: 'DELETE'}],
]) test(`refuses ${name}`, async t => {
  const sent = recordFetch(t);
  await assert.rejects(readOnlyFetch(url, init), /only reads/); assert.equal(sent.length, 0);
});

test('every client refuses a write by default and says why', async t => {
  const sent = recordFetch(t);
  const azure = createAdoClient({configuration: {organizationUrl: 'https://ado.example.test', project: 'demo', credentialRef: 'ADO_PAT'}, resolveCredential: async () => 'synthetic'});
  await assert.rejects(azure.validateWorkItem('Bug', [], {fresh: true}), /only reads/);
  for (const name of ['ado', 'jira', 'plugin']) {
    const source = readFileSync(script(`lib/integrations/${name}-client.mjs`), 'utf8');
    assert.match(source, /fetchImpl = readOnlyFetch\b/); assert.doesNotMatch(source, /(?<![.\w])fetch\(/);
  }
  assert.equal(sent.length, 0);
});

const run = (name, ...args) => spawnSync(process.execPath, [script(name), ...args], {cwd: tmpdir(), encoding: 'utf8'});
test('commands that change a tracker are unknown', () => {
  const help = run('cli.mjs', 'help').stdout;
  for (const command of ['publish-results', 'tag-workitem', 'relink-story', 'pr', 'edit-cases']) {
    const result = run('cli.mjs', command); assert.equal(result.status, 1); assert.match(result.stderr, /Unknown command/);
    assert.doesNotMatch(help, new RegExp(`(^|[ ,])${command}(,|$)`, 'm'));
  }
  assert.doesNotMatch(help, /update-bug/);
  for (const name of ['ado-pr', 'publish-ado-results', 'tag-ado-workitem', 'relink-ado-story', 'edit-ado-cases']) assert(!existsSync(script(`${name}.mjs`)), name);
  for (const [name, ...args] of [['integration.mjs', 'edit-cases'], ['integration.mjs', 'ado-pr'], ['integration.mjs', 'publish-ado-results'],
    ['execute-test.mjs', 'file-bugs', 'x'], ['execute-test.mjs', 'publish-results', 'x'], ['execute-test.mjs', 'update-bug', 'x'],
    ['bug-report.mjs', 'file', 'x', '--approved', 'x', '--execute'], ['requirements-analysis.mjs', 'post', '--id', 'x', '--approval', 'x'],
    ['test-case-design.mjs', 'publish', '--id', 'x', '--approval', 'x'], ['test-case-design.mjs', 'reconcile', '--id', 'x', '--execute']]) {
    const result = run(name, ...args); assert.equal(result.status, 1, `${name} ${args[0]}`);
    assert.match(result.stderr, /unknown|Use bug-report|pom-harness (requirements|test-case-design) </i, `${name} ${args[0]}`);
  }
});
