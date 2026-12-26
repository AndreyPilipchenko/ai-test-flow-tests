import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { applications } from '../src/config/applications';
import { ConversationPage } from '../src/pages/ConversationPage';
import { LoginPage } from '../src/pages/LoginPage';
import { SearchPage } from '../src/pages/SearchPage';
import { SideMenuPage } from '../src/pages/SideMenuPage';
import { ApisCapturedMail } from '../src/apis/ApisCapturedMail';
import * as fs from 'fs';
import * as path from 'path';

let loginPage: LoginPage;
let sideMenuPage: SideMenuPage;
let searchPage: SearchPage;
let conversationPage: ConversationPage;
let apisCapturedMail: ApisCapturedMail;

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/ProfessionalSenderTestJsonFile.json');

test.describe('Conversation transcripts with the professional sender name', () => {

  test('TC-002: A transcript from a professional inbox shows the business, not the agent', {
    tag: ['@TC-002', '@regression'],
    annotation: { type: 'case', description: 'TC-002 046e0576' },
  }, async () => {
    await allure.feature('Conversation transcripts');
    await allure.testCaseId('TC-002');

    const data = testData.tc002;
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
    await apisCapturedMail.verifyReplySenderName(transcriptEmail, reply, data.businessName, data.supportAddress);
    await apisCapturedMail.verifyAddressNotDisclosed(transcriptEmail, data.agent.signInAddress);
    await apisCapturedMail.verifyNameNotDisclosed(transcriptEmail, data.agent.name);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/ProfessionalSenderTestJsonFile.json'), 'utf8'));
  });

  test.beforeEach(({ page, request }) => {
    loginPage = new LoginPage(page);
    sideMenuPage = new SideMenuPage(page);
    searchPage = new SearchPage(page);
    conversationPage = new ConversationPage(page);
    apisCapturedMail = new ApisCapturedMail(request);
  });

  // The reply and the captured emails are sent communication and stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach('Sign in as Agent B', async () => {
    await loginPage.navigate();
    // All made-up users share one password.
    await loginPage.login(testData.tc002.agent.signInAddress, applications.app.login.password);
  });

});
// Trial line, never merged.
