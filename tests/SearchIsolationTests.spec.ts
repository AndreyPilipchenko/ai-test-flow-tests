import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import { SearchPage } from '../src/pages/SearchPage';
import { openPageAs } from '../src/utils/Sessions';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;
let adminASearch: SearchPage;
let agentASearch: SearchPage;
let adminBSearch: SearchPage;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/SearchIsolationTestJsonFile.json');

test.describe('Account isolation in the application', () => {

  test("TC-007: Search finds nothing of another account", {
    tag: ['@TC-007', '@regression'],
    annotation: { type: 'case', description: 'TC-007 1754d1c2' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-007');

    const data = testData.tc007;
    const name = data.contact.name + timestamp;
    const email = data.contact.email.name + timestamp + data.contact.email.domain;
    const message = data.message + timestamp;
    const records = await asAdminB.createContactWithConversation(data.accountB, name, email, message);

    await adminBSearch.navigate(data.accountB);
    await adminBSearch.searchFor(name);
    await adminBSearch.verifyFound(name, email);
    await asAdminB.verifySearchFinds(await asAdminB.search(data.accountB, name), records, data.expectedStatus);
    await adminBSearch.searchFor(email);
    await adminBSearch.verifyFound(name, email);
    await asAdminB.verifySearchFinds(await asAdminB.search(data.accountB, email), records, data.expectedStatus);

    await adminASearch.navigate(data.accountA);
    await adminASearch.searchFor(name);
    await adminASearch.verifyNothingFound(name, name, email);
    await asAdminA.verifyRecordsNotDisclosed({ search: await asAdminA.search(data.accountA, name) }, data.expectedStatus, [name, email, message]);
    await adminASearch.searchFor(email);
    await adminASearch.verifyNothingFound(email, name, email);
    await asAdminA.verifyRecordsNotDisclosed({ search: await asAdminA.search(data.accountA, email) }, data.expectedStatus, [name, email, message]);

    await agentASearch.navigate(data.accountA);
    await agentASearch.searchFor(name);
    await agentASearch.verifyNothingFound(name, name, email);
    await asAgentA.verifyRecordsNotDisclosed({ search: await asAgentA.search(data.accountA, name) }, data.expectedStatus, [name, email, message]);
    await agentASearch.searchFor(email);
    await agentASearch.verifyNothingFound(email, name, email);
    await asAgentA.verifyRecordsNotDisclosed({ search: await asAgentA.search(data.accountA, email) }, data.expectedStatus, [name, email, message]);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/SearchIsolationTestJsonFile.json'), 'utf8'));
  });

  // The contact and its conversation stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(async ({ request, browser }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
    adminASearch = new SearchPage(await openPageAs(browser, 'adminA'));
    agentASearch = new SearchPage(await openPageAs(browser, 'agentA'));
    adminBSearch = new SearchPage(await openPageAs(browser, 'adminB'));
  });

});
