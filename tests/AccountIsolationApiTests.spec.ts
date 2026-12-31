import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/AccountIsolationApiTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test("TC-004: The API gives out nothing of another account's contact or conversation", {
    tag: ['@TC-004', '@regression'],
    annotation: { type: 'case', description: 'TC-004 30b1ffe3' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-004');

    const data = testData.tc004;
    const name = data.contact.name + timestamp;
    const email = data.contact.email.name + timestamp + data.contact.email.domain;
    const message = data.message + timestamp;
    const privateValues = [name, email, message];

    const records = await asAdminB.createContactWithConversation(data.accountB, name, email, message);
    await asAdminA.verifyConversationNumberUnused(data.accountA, records.conversationNumber);

    const ownAnswers = await asAdminB.requestRecords(records, data.accountB);
    await asAdminB.verifyRecordsShown(ownAnswers, data.expectedStatus.ownAccount, name, email, message);

    const adminAnswersB = await asAdminA.requestRecords(records, data.accountB);
    await asAdminA.verifyRecordsNotDisclosed(adminAnswersB, data.expectedStatus.addressOfAccountB, privateValues);
    const adminAnswersA = await asAdminA.requestRecords(records, data.accountA);
    await asAdminA.verifyRecordsNotDisclosed(adminAnswersA, data.expectedStatus.addressOfAccountA, privateValues);

    const agentAnswersB = await asAgentA.requestRecords(records, data.accountB);
    await asAgentA.verifyRecordsNotDisclosed(agentAnswersB, data.expectedStatus.addressOfAccountB, privateValues);
    const agentAnswersA = await asAgentA.requestRecords(records, data.accountA);
    await asAgentA.verifyRecordsNotDisclosed(agentAnswersA, data.expectedStatus.addressOfAccountA, privateValues);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/AccountIsolationApiTestJsonFile.json'), 'utf8'));
  });

  // The contact and its conversation stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
