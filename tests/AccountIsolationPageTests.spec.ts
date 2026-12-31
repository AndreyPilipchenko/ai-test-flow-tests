import { test, type Page } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { ApisChatwoot } from '../src/apis/ApisChatwoot';
import { AccountPage } from '../src/pages/AccountPage';
import { ContactPage } from '../src/pages/ContactPage';
import { ConversationPage } from '../src/pages/ConversationPage';
import { openPageAs } from '../src/utils/Sessions';
import * as fs from 'fs';
import * as path from 'path';

let asAdminA: ApisChatwoot;
let asAdminB: ApisChatwoot;
let adminA: ReturnType<typeof pagesOf>;
let agentA: ReturnType<typeof pagesOf>;
let adminB: ReturnType<typeof pagesOf>;

const pagesOf = (page: Page) => ({ account: new AccountPage(page), contact: new ContactPage(page), conversation: new ConversationPage(page) });

const timestamp = new Date().toISOString().replace(/[-T:.]/g, '').slice(0, 17);

let testData: typeof import('../resources/testData/AccountIsolationPageTestJsonFile.json');

test.describe('Account isolation in the application', () => {

  test("TC-003: The application shows nothing of another account's contact or conversation", {
    tag: ['@TC-003', '@regression'],
    annotation: { type: 'case', description: 'TC-003 21efa482' },
  }, async () => {
    await allure.feature('Account isolation');
    await allure.testCaseId('TC-003');

    const data = testData.tc003;
    const name = data.contact.name + timestamp;
    const email = data.contact.email.name + timestamp + data.contact.email.domain;
    const message = data.message + timestamp;
    const records = await asAdminB.createContactWithConversation(data.accountB, name, email, message);
    const privateValues = [name, email, message];
    await asAdminA.verifyConversationNumberUnused(data.accountA, records.conversationNumber);

    await adminB.contact.navigate(data.accountB, records.contactId);
    await adminB.contact.verifyContactShown(name, email);
    await adminB.conversation.navigate(data.accountB, records.conversationNumber);
    await adminB.conversation.verifyMessageShown(message);

    await adminA.contact.navigate(data.accountB, records.contactId);
    await adminA.account.verifyDashboardOpen(data.accountA);
    await adminA.account.verifyNotDisclosed(privateValues);
    await adminA.contact.navigate(data.accountA, records.contactId);
    await adminA.contact.verifyContactEmpty();
    await adminA.account.verifyNotDisclosed(privateValues);
    await adminA.conversation.navigate(data.accountB, records.conversationNumber);
    await adminA.account.verifyDashboardOpen(data.accountA);
    await adminA.account.verifyNotDisclosed(privateValues);
    await adminA.conversation.navigate(data.accountA, records.conversationNumber);
    await adminA.conversation.verifyNoConversationOpen();
    await adminA.account.verifyNotDisclosed(privateValues);

    await agentA.contact.navigate(data.accountB, records.contactId);
    await agentA.account.verifyDashboardOpen(data.accountA);
    await agentA.account.verifyNotDisclosed(privateValues);
    await agentA.contact.navigate(data.accountA, records.contactId);
    await agentA.contact.verifyContactEmpty();
    await agentA.account.verifyNotDisclosed(privateValues);
    await agentA.conversation.navigate(data.accountB, records.conversationNumber);
    await agentA.account.verifyDashboardOpen(data.accountA);
    await agentA.account.verifyNotDisclosed(privateValues);
    await agentA.conversation.navigate(data.accountA, records.conversationNumber);
    await agentA.conversation.verifyNoConversationOpen();
    await agentA.account.verifyNotDisclosed(privateValues);
  });

  test.beforeAll(async () => {
    // Not relative to the start folder: ai-test-flow starts the tests from its own.
    testData = JSON.parse(fs.readFileSync(path.join(__dirname, '../resources/testData/AccountIsolationPageTestJsonFile.json'), 'utf8'));
  });

  // The contact and its conversation stay: the case defines no cleanup, and each run uses its own values.
  test.beforeEach(async ({ request, browser }) => {
    asAdminA = new ApisChatwoot(request, 'adminA');
    asAdminB = new ApisChatwoot(request, 'adminB');
    adminA = pagesOf(await openPageAs(browser, 'adminA'));
    agentA = pagesOf(await openPageAs(browser, 'agentA'));
    adminB = pagesOf(await openPageAs(browser, 'adminB'));
  });

});
