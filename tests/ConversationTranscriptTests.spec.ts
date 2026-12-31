import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ConversationPage } from '../src/pages/ConversationPage';
import { LoginPage } from '../src/pages/LoginPage';
import { SearchPage } from '../src/pages/SearchPage';
import { SideMenuPage } from '../src/pages/SideMenuPage';
import { ApisCapturedMail } from '../src/apis/ApisCapturedMail';
import { useSession } from '../src/utils/Sessions';
import * as fs from 'fs';
import * as path from 'path';

let loginPage: LoginPage;
let sideMenuPage: SideMenuPage;
let searchPage: SearchPage;
let conversationPage: ConversationPage;
let apisCapturedMail: ApisCapturedMail;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ConversationTranscriptTestJsonFile.json');

test.describe('Conversation transcripts', () => {

  test("TC-001: A transcript shows the support address, not the agent's sign-in address", {
    tag: ['@TC-001', '@regression'],
    annotation: { type: 'case', description: 'TC-001 39850cc5' },
  }, async () => {
    await allure.feature('Conversation transcripts');
    await allure.testCaseId('TC-001');

    const data = testData.tc001;
    const reply = data.reply + timestamp;
    const recipient = data.transcriptRecipient.name + timestamp + data.transcriptRecipient.domain;

    await sideMenuPage.verifySignedInAgent(data.agent.name, data.agent.signInAddress);
    await searchPage.navigate(data.accountId);
    await searchPage.openConversationWith(data.customerAddress);

    const sendResponse = await conversationPage.sendReply(reply);
    await conversationPage.verifyReplyAccepted(sendResponse, reply, data.acceptedReply.status, data.acceptedReply.state);

    await conversationPage.sendTranscriptTo(recipient);
    await apisCapturedMail.verifyEmailCount(recipient, data.transcriptEmails.count, data.transcriptEmails.settleSeconds);

    const transcriptEmail = await apisCapturedMail.readEmailTo(recipient);
    await apisCapturedMail.verifyTranscriptContent(transcriptEmail, data.customerQuestion, data.customerAddress, reply);
    await apisCapturedMail.verifyReplySender(transcriptEmail, reply, data.supportAddress);
    await apisCapturedMail.verifyAddressNotDisclosed(transcriptEmail, data.agent.signInAddress);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ConversationTranscriptTestJsonFile.json'), 'utf8'));
  });

  test.beforeEach(({ page, request }) => {
    loginPage = new LoginPage(page);
    sideMenuPage = new SideMenuPage(page);
    searchPage = new SearchPage(page);
    conversationPage = new ConversationPage(page);
    apisCapturedMail = new ApisCapturedMail(request);
  });

  // The reply and the captured emails are sent communication and stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach('Open the application as Agent A', async ({ context }) => {
    await useSession(context, 'agentA');
    // The login page sends a signed-in user on to the dashboard.
    await loginPage.navigate();
  });

});
