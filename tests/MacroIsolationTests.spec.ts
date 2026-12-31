import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAgentA: ApisChatwoot;
let asAdminB: ApisChatwoot;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/MacroIsolationTestJsonFile.json');

test.describe('Account isolation in the API', () => {

  test('TC-010: A macro cannot change a conversation of another account', {
    tag: ['@TC-010', '@regression'],
    annotation: { type: 'case', description: 'TC-010 2151a964' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-010');

    const data = testData.tc010;
    const status = data.expectedStatus;
    const name = data.contactB.name + timestamp;
    const email = data.contactB.email.name + timestamp + data.contactB.email.domain;
    const message = data.messageB + timestamp;
    const privateValues = [name, email, message];

    const adminAId = await asAdminA.findAgentId(data.accountA, data.users.adminA);
    const adminBId = await asAdminB.findAgentId(data.accountB, data.users.adminB);
    const agentBId = await asAdminB.findAgentId(data.accountB, data.users.agentB);
    const records = await asAdminB.createContactWithConversation(data.accountB, name, email, message, agentBId);
    const foreign = records.conversationNumber;
    await asAdminA.verifyConversationNumberUnused(data.accountA, foreign);
    const { conversationNumber: adminsOwn } = await asAdminA.createContactWithConversation(data.accountA, data.contactForAdminA.name + timestamp,
      data.contactForAdminA.email.name + timestamp + data.contactForAdminA.email.domain, data.ownMessage + timestamp);
    const { conversationNumber: agentsOwn } = await asAdminA.createContactWithConversation(data.accountA, data.contactForAgentA.name + timestamp,
      data.contactForAgentA.email.name + timestamp + data.contactForAgentA.email.domain, data.ownMessage + timestamp);
    const macroMessageA = data.macroA.message + timestamp;
    const macroMessageB = data.macroB.message + timestamp;
    const macroA = await asAdminA.createMacro(data.accountA, data.macroA.name + timestamp, macroMessageA, adminAId);
    const macroB = await asAdminB.createMacro(data.accountB, data.macroB.name + timestamp, macroMessageB, adminBId);
    // Before the attempts, so that Chatwoot's own note about the assignment is not taken for a change.
    const before = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(before, data.openStatus, agentBId, [message, data.assignmentNote]);

    const adminAnswerB = { run: await asAdminA.runMacro(data.accountB, macroB, foreign) };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswerB, status.addressOfAccountB, privateValues);
    const adminAnswerA = { run: await asAdminA.runMacro(data.accountA, macroA, foreign) };
    await asAdminA.verifyRecordsNotDisclosed(adminAnswerA, status.addressOfAccountA, privateValues);
    await asAdminA.runMacro(data.accountA, macroA, adminsOwn);
    await asAdminA.verifyConversationBecomes(data.accountA, adminsOwn, data.newStatus, adminAId);
    await asAdminA.verifyMessageArrives(data.accountA, adminsOwn, macroMessageA);

    const agentAnswerB = { run: await asAgentA.runMacro(data.accountB, macroB, foreign) };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswerB, status.addressOfAccountB, privateValues);
    const agentAnswerA = { run: await asAgentA.runMacro(data.accountA, macroA, foreign) };
    await asAgentA.verifyRecordsNotDisclosed(agentAnswerA, status.addressOfAccountA, privateValues);
    await asAgentA.runMacro(data.accountA, macroA, agentsOwn);
    await asAgentA.verifyConversationBecomes(data.accountA, agentsOwn, data.newStatus, adminAId);
    await asAgentA.verifyMessageArrives(data.accountA, agentsOwn, macroMessageA);

    await asAdminB.verifyContact(data.accountB, records.contactId, name, email);
    const after = await asAdminB.readConversation(records, data.messageCount);
    await asAdminB.verifyConversation(after, data.openStatus, agentBId, [message, data.assignmentNote]);

    const ownerAnswers = { run: await asAdminB.runMacro(data.accountB, macroB, foreign) };
    await asAdminB.verifyStatuses(ownerAnswers, status.ownAccount);
    await asAdminB.verifyConversationBecomes(data.accountB, foreign, data.newStatus, adminBId);
    await asAdminB.verifyMessageArrives(data.accountB, foreign, macroMessageB);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/MacroIsolationTestJsonFile.json'), 'utf8'));
  });

  // The records and macros stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(({ request }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAgentA = new ApisChatwoot(request, 'agentA');
    asAdminB = new ApisChatwoot(request, 'adminB');
  });

});
