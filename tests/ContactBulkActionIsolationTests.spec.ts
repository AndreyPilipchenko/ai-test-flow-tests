import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ContactBulkActionIsolationTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test('TC-009: A bulk action cannot delete a contact of another account', {
    tag: ['@TC-009', '@regression'],
    annotation: { type: 'case', description: 'TC-009 ff2b83ef' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-009');

    const data = testData.tc009;
    const status = data.expectedStatus;
    const ownName = data.contactA.name + timestamp;
    const ownEmail = data.contactA.email.name + timestamp + data.contactA.email.domain;
    const name = data.contactB.name + timestamp;
    const email = data.contactB.email.name + timestamp + data.contactB.email.domain;
    const ownId = await asAdminA.createContact(data.accountA, ownName, ownEmail);
    const foreignId = await asAdminB.createContact(data.accountB, name, email);

    await asAgentA.verifyContact(data.accountA, ownId, ownName, ownEmail);
    const agentAnswerB = { delete: await asAgentA.bulkDeleteContact(data.accountB, foreignId) };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswerB, status.addressOfAccountB, [name, email]);
    const agentAnswerA = { delete: await asAgentA.bulkDeleteContact(data.accountA, foreignId) };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswerA, status.agentWithAddressOfAccountA, [name, email]);
    // The same status 401 would also mean a lost sign-in, so the agent must still be signed in.
    await asAgentA.verifyContact(data.accountA, ownId, ownName, ownEmail);

    const adminAnswerB = { delete: await asAdminA.bulkDeleteContact(data.accountB, foreignId) };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswerB, status.addressOfAccountB, [name, email]);
    const adminAnswerA = { delete: await asAdminA.bulkDeleteContact(data.accountA, foreignId) };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswerA, status.adminWithAddressOfAccountA, [name, email]);
    await asAdminA.bulkDeleteContact(data.accountA, ownId);
    await asAdminA.verifyContactDeletedByBulkAction(data.accountA, ownId);

    await asAdminB.verifyContact(data.accountB, foreignId, name, email);
    const ownerAnswers = { delete: await asAdminB.bulkDeleteContact(data.accountB, foreignId) };
    await asAdminB.verifyStatuses(ownerAnswers, status.ownAccount);
    await asAdminB.verifyContactDeletedByBulkAction(data.accountB, foreignId);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ContactBulkActionIsolationTestJsonFile.json'), 'utf8'));
  });

  // No cleanup is needed: a passed test has deleted both contacts.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
