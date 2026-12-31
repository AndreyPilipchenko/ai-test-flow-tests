import { type Page, type Locator, type Response } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectToBe, expectToBeHidden, expectToBeVisible, expectToContain } from '../utils/Expects';

export class ConversationPage {
  readonly page: Page;
  readonly url: string = `${applications.app.url}/app/accounts`;

  // Locators
  private readonly conversations_header: Locator;
  private readonly messages_list: Locator;
  private readonly reply_input: Locator;
  private readonly sendReply_button: Locator;
  private readonly moreActions_button: Locator;
  private readonly sendTranscript_button: Locator;
  private readonly transcript_modal: Locator;
  private readonly otherAddress_radio: Locator;
  private readonly transcriptRecipient_input: Locator;
  private readonly submitTranscript_button: Locator;

  constructor(page: Page) {
    this.page = page;
    this.conversations_header = page.getByRole('heading', { name: 'Conversations', exact: true });
    this.messages_list = page.locator('.message-bubble-container');
    this.reply_input = page.locator('.ProseMirror');
    this.sendReply_button = page.getByRole('button', { name: 'Send (CTRL + ↵)', exact: true });
    this.moreActions_button = page.locator('.actions--container button:has(.i-lucide-more-vertical)');
    this.sendTranscript_button = page.getByRole('button', { name: 'Send Transcript', exact: true });
    this.transcript_modal = page.locator('.modal-container');
    this.otherAddress_radio = page.locator('#other_email_address');
    this.transcriptRecipient_input = this.transcript_modal.locator('input[type="text"]');
    this.submitTranscript_button = this.transcript_modal.getByRole('button', { name: 'Submit', exact: true });
  }

  private message_section(messageText: string): Locator {
    return this.messages_list.filter({ hasText: messageText });
  }

  ///// Actions

  /** Waits until the page stops loading, so that a later check for missing data does not come too early. */
  async navigate(accountId: number, conversationNumber: number): Promise<void> {
    await step(`Open conversation ${conversationNumber} with the address of account ${accountId}`, async () => {
      await this.page.goto(`${this.url}/${accountId}/conversations/${conversationNumber}`, { waitUntil: 'networkidle' });
    });
  }

  /** Returns Chatwoot's answer to the send, which tells whether it accepted the reply. */
  async sendReply(replyText: string): Promise<Response> {
    return await step(`Send the reply: ${replyText}`, async () => {
      const sendResponse = this.page.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith('/messages'));
      await this.reply_input.fill(replyText);
      await this.sendReply_button.click();
      return await sendResponse;
    });
  }

  async sendTranscriptTo(recipient: string): Promise<void> {
    await step(`Send the conversation transcript to ${recipient}`, async () => {
      await this.moreActions_button.click();
      await this.sendTranscript_button.click();
      await this.otherAddress_radio.check();
      await this.transcriptRecipient_input.fill(recipient);
      await this.submitTranscript_button.click();
    });
  }

  ///// Validations

  async verifyMessageShown(messageText: string): Promise<void> {
    await step(`Verify the conversation shows the message: ${messageText}`, async () => {
      await expectToBeVisible('the message', this.message_section(messageText));
    });
  }

  async verifyNoConversationOpen(): Promise<void> {
    await step('Verify no conversation is open', async () => {
      await expectToBeVisible('the list of conversations', this.conversations_header);
      await expectToBeHidden('the reply field', this.reply_input);
      await expectToBeHidden('any message', this.messages_list.first());
    });
  }

  /**
   * Accepted = Chatwoot stored the text as a sent public reply and the conversation shows it.
   * The bubble's sent mark is not used: Chatwoot can put it back to "pending" for a reply it has sent.
   */
  async verifyReplyAccepted(sendResponse: Response, replyText: string, expectedStatus: number, expectedState: string): Promise<void> {
    await step(`Verify Chatwoot accepted the reply: ${replyText}`, async () => {
      expectToBe('the send reply response status', sendResponse.status(), expectedStatus);
      const message = await sendResponse.json();
      expectToContain('the stored reply text', message.content, replyText);
      expectToBe('the stored reply state', message.status, expectedState);
      expectToBe('the private note flag of the stored reply', message.private, false);
      await expectToBeVisible('the reply in the conversation', this.message_section(replyText));
    });
  }
}
