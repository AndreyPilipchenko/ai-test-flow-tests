import { expect, type APIRequestContext } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectNotToContain, expectToBe, expectToContain } from '../utils/Expects';

/** One captured email as the recipient got it: decoded parts, header block and undecoded source. */
export interface CapturedEmail {
  headers: string;
  html: string;
  text: string;
  /** Mailpit's decoded view, which also holds the decoded sender, recipients and subject. */
  decoded: string;
  source: string;
}

/** Reads outgoing email that Mailpit captured (Mailpit API v1). */
export class ApisCapturedMail {
  private readonly request: APIRequestContext;

  readonly searchEmails_serviceName = `${applications.mailpit.url}/api/v1/search`;
  readonly readEmail_serviceName = `${applications.mailpit.url}/api/v1/message`;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /** Splits the text into its blank-line separated blocks: a sender block, then the message, then its time. */
  private transcriptBlocks(email: CapturedEmail): string[] {
    return email.text.split(/\r?\n\s*\r?\n/).map((block) => block.trim());
  }

  /** The address on the "From:" line of the block directly above the message; undefined when there is none. */
  private senderAddressOf(email: CapturedEmail, messageText: string): string | undefined {
    const blocks = this.transcriptBlocks(email);
    const sender = /^From: (.*)$/m.exec(blocks[blocks.indexOf(messageText) - 1] ?? '')?.[1];
    return sender?.replace(/^.*<(.*)>$/, '$1');
  }

  /** Lower-cases the content and decodes the URL and HTML forms of "@", so that an encoded address is found too. */
  private searchableContent(content: string): string {
    return content.toLowerCase().replace(/%40|&#0*64;|&#x0*40;|&commat;/g, '@');
  }

  ///// Actions

  async readEmailTo(recipient: string): Promise<CapturedEmail> {
    return await allure.step(`Read the captured email to ${recipient}`, async () => {
      const found = await this.request.get(this.searchEmails_serviceName, { params: { query: `to:"${recipient}"` } });
      const email_serviceName = `${this.readEmail_serviceName}/${(await found.json()).messages[0].ID}`;
      const message = await (await this.request.get(email_serviceName)).json();
      const headers = await this.request.get(`${email_serviceName}/headers`);
      const source = await this.request.get(`${email_serviceName}/raw`);
      return {
        headers: JSON.stringify(await headers.json()),
        html: message.HTML,
        text: message.Text,
        decoded: JSON.stringify(message),
        source: await source.text(),
      };
    });
  }

  ///// Validations

  /** The count must still hold once the newest email is `settleSeconds` old (both times are Mailpit's), so a late duplicate fails. */
  async verifyEmailCount(recipient: string, expectedCount: number, settleSeconds: number): Promise<void> {
    await allure.step(`Verify exactly ${expectedCount} email(s) arrived for ${recipient}`, async () => {
      await expect.poll(async () => {
        const response = await this.request.get(this.searchEmails_serviceName, { params: { query: `to:"${recipient}"` } });
        const { messages_count: count, messages } = await response.json();
        const newestAgeSeconds = (Date.parse(response.headers()['date']) - Date.parse(messages[0]?.Created)) / 1000;
        return { count, settled: newestAgeSeconds >= settleSeconds };
      }, {
        message: `Expect exactly ${expectedCount} email(s) for ${recipient}, unchanged for ${settleSeconds} seconds`,
        timeout: 30_000,
        intervals: [1_000],
      }).toEqual({ count: expectedCount, settled: true });
    });
  }

  async verifyTranscriptContent(email: CapturedEmail, question: string, customerAddress: string, reply: string): Promise<void> {
    await allure.step(`Verify the transcript contains the customer question "${question}" and the agent reply "${reply}"`, async () => {
      expectToContain('the transcript messages', this.transcriptBlocks(email), question);
      expectToBe('the sender address of the customer question', this.senderAddressOf(email, question), customerAddress);
      expectToContain('the transcript messages', this.transcriptBlocks(email), reply);
      expectToContain('the transcript HTML', email.html, question);
      expectToContain('the transcript HTML', email.html, reply);
    });
  }

  async verifyReplySender(email: CapturedEmail, reply: string, expectedAddress: string): Promise<void> {
    await allure.step(`Verify the agent reply "${reply}" shows ${expectedAddress} as its sender`, async () => {
      expectToBe('the sender address of the agent reply', this.senderAddressOf(email, reply), expectedAddress);
    });
  }

  async verifyAddressNotDisclosed(email: CapturedEmail, privateAddress: string): Promise<void> {
    await allure.step(`Verify the email does not contain the address ${privateAddress}`, async () => {
      const address = privateAddress.toLowerCase();
      expectNotToContain('the email headers', this.searchableContent(email.headers), address);
      expectNotToContain('the email HTML', this.searchableContent(email.html), address);
      expectNotToContain('the email text', this.searchableContent(email.text), address);
      expectNotToContain('the decoded email', this.searchableContent(email.decoded), address);
      expectNotToContain('the email source', this.searchableContent(email.source), address);
    });
  }
}
