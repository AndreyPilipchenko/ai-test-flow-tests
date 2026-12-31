import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ConversationChangeIsolationTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test('TC-006: Nobody can change a conversation of another account', {
    tag: ['@TC-006', '@regression'],
    annotation: { type: 'case', description: 'TC-006 d4e746d0' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-006');

    const data = testData.tc006;
    const statuses = data.expectedStatuses;
    const email = data.contact.email.name + timestamp + data.contact.email.domain;
    const message = data.message + timestamp;

    const adminAId = await asAdminA.findAgentId(data.accountA, data.users.adminA);
    const agentAId = await asAdminA.findAgentId(data.accountA, data.users.agentA);
    const adminBId = await asAdminB.findAgentId(data.accountB, data.users.adminB);
    const agentBId = await asAdminB.findAgentId(data.accountB, data.users.agentB);
    const records = await asAdminB.createContactWithConversation(data.accountB, data.contact.name + timestamp, email, message, agentBId);
    const number = records.conversationNumber;
    await asAdminA.verifyConversationNumberUnused(data.accountA, number);
    // Before the attempts, so that Chatwoot's own note about the assignment is not taken for a change.
    const before = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(before, data.openStatus, agentBId, [message, data.assignmentNote]);

    const adminAnswersB = await asAdminA.tryToChangeConversation(data.accountB, number, data.newMessages.adminAWithAddressB + timestamp, data.newStatus, adminAId, adminBId);
    await asAdminA.verifyStatuses(adminAnswersB, statuses.addressOfAccountB);
    const adminAnswersA = await asAdminA.tryToChangeConversation(data.accountA, number, data.newMessages.adminAWithAddressA + timestamp, data.newStatus, adminAId, adminBId);
    await asAdminA.verifyStatuses(adminAnswersA, statuses.addressOfAccountA);

    const agentAnswersB = await asAgentA.tryToChangeConversation(data.accountB, number, data.newMessages.agentAWithAddressB + timestamp, data.newStatus, agentAId, adminBId);
    await asAgentA.verifyStatuses(agentAnswersB, statuses.addressOfAccountB);
    const agentAnswersA = await asAgentA.tryToChangeConversation(data.accountA, number, data.newMessages.agentAWithAddressA + timestamp, data.newStatus, agentAId, adminBId);
    await asAgentA.verifyStatuses(agentAnswersA, statuses.addressOfAccountA);

    const after = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(after, data.openStatus, agentBId, [message, data.assignmentNote]);

    const ownerAnswers = {
      sendMessage: await asAdminB.sendMessage(data.accountB, number, data.newMessages.adminB + timestamp),
      assign: await asAdminB.assignConversation(data.accountB, number, adminBId),
      setStatus: await asAdminB.setStatus(data.accountB, number, data.newStatus),
      delete: await asAdminB.deleteConversation(data.accountB, number),
    };
    await asAdminB.verifyStatuses(ownerAnswers, statuses.ownAccount);
    await asAdminB.verifyConversationGone(data.accountB, number);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ConversationChangeIsolationTestJsonFile.json'), 'utf8'));
  });

  // The contact stays: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
