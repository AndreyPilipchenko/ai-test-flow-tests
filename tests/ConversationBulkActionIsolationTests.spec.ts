import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ConversationBulkActionIsolationTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test('TC-008: A bulk action cannot change a conversation of another account', {
    tag: ['@TC-008', '@regression'],
    annotation: { type: 'case', description: 'TC-008 5c48ef7e' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-008');

    const data = testData.tc008;
    const status = data.expectedStatus;
    const name = data.contactB.name + timestamp;
    const email = data.contactB.email.name + timestamp + data.contactB.email.domain;
    const message = data.messageB + timestamp;
    const privateValues = [name, email, message];

    const adminAId = await asAdminA.findAgentId(data.accountA, data.users.adminA);
    const agentAId = await asAdminA.findAgentId(data.accountA, data.users.agentA);
    const adminBId = await asAdminB.findAgentId(data.accountB, data.users.adminB);
    const agentBId = await asAdminB.findAgentId(data.accountB, data.users.agentB);
    const records = await asAdminB.createContactWithConversation(data.accountB, name, email, message, agentBId);
    const foreign = records.conversationNumber;
    await asAdminA.verifyConversationNumberUnused(data.accountA, foreign);
    const { conversationNumber: adminsOwn } = await asAdminA.createContactWithConversation(data.accountA, data.contactForAdminA.name + timestamp,
      data.contactForAdminA.email.name + timestamp + data.contactForAdminA.email.domain, data.ownMessage + timestamp);
    const { conversationNumber: agentsOwn } = await asAdminA.createContactWithConversation(data.accountA, data.contactForAgentA.name + timestamp,
      data.contactForAgentA.email.name + timestamp + data.contactForAgentA.email.domain, data.ownMessage + timestamp);
    // Before the attempts, so that Chatwoot's own note about the assignment is not taken for a change.
    const before = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(before, data.openStatus, agentBId, [message, data.assignmentNote]);

    const adminAnswersB = {
      setStatus: await asAdminA.bulkSetStatus(data.accountB, foreign, data.newStatus),
      assignToForeignUser: await asAdminA.bulkAssign(data.accountB, foreign, adminBId),
      assignToOwnUser: await asAdminA.bulkAssign(data.accountB, foreign, adminAId),
    };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswersB, status.addressOfAccountB, privateValues);
    const adminAnswersA = {
      setStatus: await asAdminA.bulkSetStatus(data.accountA, foreign, data.newStatus),
      assignToOwnUser: await asAdminA.bulkAssign(data.accountA, foreign, adminAId),
    };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswersA, status.addressOfAccountA, privateValues);
    await asAdminA.bulkSetStatus(data.accountA, adminsOwn, data.newStatus);
    await asAdminA.bulkAssign(data.accountA, adminsOwn, adminAId);
    await asAdminA.verifyConversationBecomes(data.accountA, adminsOwn, data.newStatus, adminAId);

    const agentAnswersB = {
      setStatus: await asAgentA.bulkSetStatus(data.accountB, foreign, data.newStatus),
      assignToForeignUser: await asAgentA.bulkAssign(data.accountB, foreign, adminBId),
      assignToOwnUser: await asAgentA.bulkAssign(data.accountB, foreign, agentAId),
    };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswersB, status.addressOfAccountB, privateValues);
    const agentAnswersA = {
      setStatus: await asAgentA.bulkSetStatus(data.accountA, foreign, data.newStatus),
      assignToOwnUser: await asAgentA.bulkAssign(data.accountA, foreign, agentAId),
    };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswersA, status.addressOfAccountA, privateValues);
    await asAgentA.bulkSetStatus(data.accountA, agentsOwn, data.newStatus);
    await asAgentA.bulkAssign(data.accountA, agentsOwn, agentAId);
    await asAgentA.verifyConversationBecomes(data.accountA, agentsOwn, data.newStatus, agentAId);

    await asAdminB.verifyContact(data.accountB, records.contactId, name, email);
    const after = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(after, data.openStatus, agentBId, [message, data.assignmentNote]);

    const ownerAnswers = {
      setStatus: await asAdminB.bulkSetStatus(data.accountB, foreign, data.newStatus),
      assign: await asAdminB.bulkAssign(data.accountB, foreign, adminBId),
    };
    await asAdminB.verifyStatuses(ownerAnswers, status.ownAccount);
    await asAdminB.verifyConversationBecomes(data.accountB, foreign, data.newStatus, adminBId);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ConversationBulkActionIsolationTestJsonFile.json'), 'utf8'));
  });

  // The contacts and conversations stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
