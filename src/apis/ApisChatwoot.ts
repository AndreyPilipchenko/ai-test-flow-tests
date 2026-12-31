import { type APIRequestContext, type APIResponse } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectNotToContain, expectToBe, expectToBeGreaterThan, expectToContain } from '../utils/Expects';
import { readSession, type SessionUser } from '../utils/Sessions';

/** A contact and its conversation, with the account that holds them. */
export interface ContactRecords {
  accountId: number;
  contactId: number;
  conversationNumber: number;
}

export interface RecordAnswers {
  contact: APIResponse;
  conversation: APIResponse;
  messages: APIResponse;
}

/** Chatwoot's API (v1) with the access of one signed-in user. The setup must have signed this user in. */
export class ApisChatwoot {
  private readonly request: APIRequestContext;
  private readonly user: SessionUser;

  constructor(request: APIRequestContext, user: SessionUser) {
    this.request = request;
    this.user = user;
  }

  private accounts_serviceName(accountId: number, path: string): string {
    return `${applications.app.url}/api/v1/accounts/${accountId}/${path}`;
  }

  private async get(accountId: number, path: string): Promise<APIResponse> {
    return await this.request.get(this.accounts_serviceName(accountId, path), { headers: readSession(this.user) });
  }

  private async create(accountId: number, path: string, data: object): Promise<any> {
    const response = await this.request.post(this.accounts_serviceName(accountId, path), { headers: readSession(this.user), data });
    expectToBe(`the status of creating ${path} in account ${accountId}`, response.status(), 200);
    return await response.json();
  }

  ///// Actions

  async createContactWithConversation(accountId: number, name: string, email: string, message: string): Promise<ContactRecords> {
    return await allure.step(`As ${this.user}, create the contact ${name} with a conversation in account ${accountId}`, async () => {
      const inboxes = await (await this.get(accountId, 'inboxes')).json();
      const contact = (await this.create(accountId, 'contacts', { name, email })).payload.contact;
      const conversation = await this.create(accountId, 'conversations', {
        inbox_id: inboxes.payload[0].id, contact_id: contact.id, source_id: email, message: { content: message },
      });
      return { accountId, contactId: contact.id, conversationNumber: conversation.id };
    });
  }

  /** `addressedAccountId` is the account in the address, which may differ from the one that holds the records. */
  async requestRecords(records: ContactRecords, addressedAccountId: number): Promise<RecordAnswers> {
    return await allure.step(`As ${this.user}, request the contact, conversation and messages of account ${records.accountId} with the address of account ${addressedAccountId}`, async () => ({
      contact: await this.get(addressedAccountId, `contacts/${records.contactId}`),
      conversation: await this.get(addressedAccountId, `conversations/${records.conversationNumber}`),
      messages: await this.get(addressedAccountId, `conversations/${records.conversationNumber}/messages`),
    }));
  }

  ///// Validations

  /** Each account counts its conversations itself, so a number above the newest one does not exist there. */
  async verifyConversationNumberUnused(accountId: number, conversationNumber: number): Promise<void> {
    await allure.step(`Verify account ${accountId} has no conversation ${conversationNumber}`, async () => {
      const response = await this.get(accountId, 'conversations?status=all&assignee_type=all&sort_by=created_at_desc');
      const newest = (await response.json()).data.payload[0].id;
      expectToBeGreaterThan(`the conversation number, compared with the newest one of account ${accountId}`, conversationNumber, newest);
    });
  }

  async verifyRecordsShown(answers: RecordAnswers, expectedStatus: number, name: string, email: string, message: string): Promise<void> {
    await allure.step(`Verify the answers have status ${expectedStatus} and show ${name}, ${email} and "${message}"`, async () => {
      expectToBe('the status of the contact', answers.contact.status(), expectedStatus);
      expectToBe('the status of the conversation', answers.conversation.status(), expectedStatus);
      expectToBe('the status of the messages', answers.messages.status(), expectedStatus);
      const contact = (await answers.contact.json()).payload;
      expectToBe('the name of the contact', contact.name, name);
      expectToBe('the email address of the contact', contact.email, email);
      const sender = (await answers.conversation.json()).meta.sender;
      expectToBe('the contact name of the conversation', sender.name, name);
      expectToBe('the contact email address of the conversation', sender.email, email);
      const texts = (await answers.messages.json()).payload.map((item: { content: string }) => item.content);
      expectToContain('the messages', texts, message);
    });
  }

  async verifyRecordsNotDisclosed(answers: RecordAnswers, expectedStatus: number, privateValues: string[]): Promise<void> {
    await allure.step(`Verify the answers have status ${expectedStatus} and contain none of: ${privateValues.join(', ')}`, async () => {
      for (const [record, answer] of Object.entries(answers)) {
        expectToBe(`the status of the ${record}`, answer.status(), expectedStatus);
        const body = (await answer.text()).toLowerCase();
        for (const value of privateValues) expectNotToContain(`the answer for the ${record}`, body, value.toLowerCase());
      }
    });
  }
}
