import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ContactChangeIsolationTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test('TC-005: Nobody can edit, merge or delete a contact of another account', {
    tag: ['@TC-005', '@regression'],
    annotation: { type: 'case', description: 'TC-005 3361dc2c' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-005');

    const data = testData.tc005;
    const statuses = data.expectedStatuses;
    const firstName = data.firstContactB.name + timestamp;
    const firstEmail = data.firstContactB.email.name + timestamp + data.firstContactB.email.domain;
    const secondEmail = data.secondContactB.email.name + timestamp + data.secondContactB.email.domain;
    const ownName = data.contactA.name + timestamp;
    const ownEmail = data.contactA.email.name + timestamp + data.contactA.email.domain;

    const firstId = await asAdminB.createContact(data.accountB, firstName, firstEmail);
    const secondId = await asAdminB.createContact(data.accountB, data.secondContactB.name + timestamp, secondEmail);
    const ownId = await asAdminA.createContact(data.accountA, ownName, ownEmail);

    const adminAnswersB = await asAdminA.tryToChangeContact(data.accountB, firstId, ownId, data.newNames.adminAWithAddressB + timestamp);
    await asAdminA.verifyStatuses(adminAnswersB, statuses.addressOfAccountB);
    const adminAnswersA = await asAdminA.tryToChangeContact(data.accountA, firstId, ownId, data.newNames.adminAWithAddressA + timestamp);
    await asAdminA.verifyStatuses(adminAnswersA, statuses.adminWithAddressOfAccountA);

    const agentAnswersB = await asAgentA.tryToChangeContact(data.accountB, firstId, ownId, data.newNames.agentAWithAddressB + timestamp);
    await asAgentA.verifyStatuses(agentAnswersB, statuses.addressOfAccountB);
    const agentAnswersA = await asAgentA.tryToChangeContact(data.accountA, firstId, ownId, data.newNames.agentAWithAddressA + timestamp);
    await asAgentA.verifyStatuses(agentAnswersA, statuses.agentWithAddressOfAccountA);

    await asAdminB.verifyContact(data.accountB, firstId, firstName, firstEmail);
    await asAdminA.verifyContact(data.accountA, ownId, ownName, ownEmail);

    const ownerAnswers = {
      rename: await asAdminB.renameContact(data.accountB, firstId, data.newNames.adminB + timestamp),
      merge: await asAdminB.mergeContacts(data.accountB, firstId, secondId),
      delete: await asAdminB.deleteContact(data.accountB, firstId),
    };
    await asAdminB.verifyStatuses(ownerAnswers, statuses.ownAccount);
    await asAdminB.verifyContactGone(data.accountB, firstId);
    await asAdminB.verifyContactGone(data.accountB, secondId);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ContactChangeIsolationTestJsonFile.json'), 'utf8'));
  });

  // The contact of account A stays: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
