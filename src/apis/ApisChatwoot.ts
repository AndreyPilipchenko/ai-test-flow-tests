import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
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

export interface ConversationState {
  status: string;
  assigneeId: number | undefined;
  messages: string[];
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

  private async send(method: string, accountId: number, path: string, data?: object): Promise<APIResponse> {
    return await this.request.fetch(this.accounts_serviceName(accountId, path), { method, headers: readSession(this.user), data });
  }

  private async get(accountId: number, path: string): Promise<APIResponse> {
    return await this.send('GET', accountId, path);
  }

  private async create(accountId: number, path: string, data: object): Promise<any> {
    const response = await this.send('POST', accountId, path, data);
    expectToBe(`the status of creating ${path} in account ${accountId}`, response.status(), 200);
    return await response.json();
  }

  /** Each account counts its conversations itself. */
  private async newestConversationNumber(accountId: number): Promise<number> {
    const response = await this.get(accountId, 'conversations?status=all&assignee_type=all&sort_by=created_at_desc');
    return (await response.json()).data.payload[0].id;
  }

  ///// Actions

  async findAgentId(accountId: number, email: string): Promise<number> {
    return await allure.step(`As ${this.user}, find the user ID of ${email} in account ${accountId}`, async () => {
      const agents: { id: number; email: string }[] = await (await this.get(accountId, 'agents')).json();
      return agents.filter((agent) => agent.email === email)[0].id;
    });
  }

  async createContact(accountId: number, name: string, email: string): Promise<number> {
    return await allure.step(`As ${this.user}, create the contact ${name} in account ${accountId}`, async () =>
      (await this.create(accountId, 'contacts', { name, email })).payload.contact.id);
  }

  async createContactWithConversation(accountId: number, name: string, email: string, message: string, assigneeId?: number): Promise<ContactRecords> {
    return await allure.step(`As ${this.user}, create the contact ${name} with a conversation in account ${accountId}`, async () => {
      const inboxes = await (await this.get(accountId, 'inboxes')).json();
      const contactId = await this.createContact(accountId, name, email);
      const conversation = await this.create(accountId, 'conversations', {
        inbox_id: inboxes.payload[0].id, contact_id: contactId, source_id: email, message: { content: message }, assignee_id: assigneeId,
      });
      return { accountId, contactId, conversationNumber: conversation.id };
    });
  }

  async search(accountId: number, term: string): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, search for ${term} in account ${accountId}`, async () =>
      await this.get(accountId, `search?q=${encodeURIComponent(term)}`));
  }

  async renameContact(accountId: number, contactId: number, newName: string): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, rename contact ${contactId} to ${newName} with the address of account ${accountId}`, async () =>
      await this.send('PATCH', accountId, `contacts/${contactId}`, { name: newName }));
  }

  /** The base contact stays, and the other one is merged into it. */
  async mergeContacts(accountId: number, baseContactId: number, mergedContactId: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, merge contact ${mergedContactId} into ${baseContactId} with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, 'actions/contact_merge', { base_contact_id: baseContactId, mergee_contact_id: mergedContactId }));
  }

  async deleteContact(accountId: number, contactId: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, delete contact ${contactId} with the address of account ${accountId}`, async () =>
      await this.send('DELETE', accountId, `contacts/${contactId}`));
  }

  async sendMessage(accountId: number, conversationNumber: number, message: string): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, send "${message}" in conversation ${conversationNumber} with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, `conversations/${conversationNumber}/messages`, { content: message }));
  }

  async setStatus(accountId: number, conversationNumber: number, status: string): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, set conversation ${conversationNumber} to ${status} with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, `conversations/${conversationNumber}/toggle_status`, { status }));
  }

  async assignConversation(accountId: number, conversationNumber: number, assigneeId: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, assign conversation ${conversationNumber} to user ${assigneeId} with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, `conversations/${conversationNumber}/assignments`, { assignee_id: assigneeId }));
  }

  async deleteConversation(accountId: number, conversationNumber: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, delete conversation ${conversationNumber} with the address of account ${accountId}`, async () =>
      await this.send('DELETE', accountId, `conversations/${conversationNumber}`));
  }

  /** `addressedAccountId` is the account in the address, which may differ from the one that holds the records. */
  async requestRecords(records: ContactRecords, addressedAccountId: number): Promise<RecordAnswers> {
    return await allure.step(`As ${this.user}, request the contact, conversation and messages of account ${records.accountId} with the address of account ${addressedAccountId}`, async () => ({
      contact: await this.get(addressedAccountId, `contacts/${records.contactId}`),
      conversation: await this.get(addressedAccountId, `conversations/${records.conversationNumber}`),
      messages: await this.get(addressedAccountId, `conversations/${records.conversationNumber}/messages`),
    }));
  }

  /** For the setup. Without a message, so that no email is sent. */
  async raiseConversationNumbersAbove(accountId: number, limit: number, name: string, email: string): Promise<void> {
    await allure.step(`As ${this.user}, create conversations in account ${accountId} until their number is above ${limit}`, async () => {
      if (await this.newestConversationNumber(accountId) > limit) return;
      const inboxes = await (await this.get(accountId, 'inboxes')).json();
      const contactId = await this.createContact(accountId, name, email);
      let number: number;
      do {
        number = (await this.create(accountId, 'conversations', { inbox_id: inboxes.payload[0].id, contact_id: contactId, source_id: email })).id;
      } while (number <= limit);
    });
  }

  async readNewestConversationNumber(accountId: number): Promise<number> {
    return await allure.step(`As ${this.user}, read the newest conversation number of account ${accountId}`, async () =>
      await this.newestConversationNumber(accountId));
  }

  async bulkSetStatus(accountId: number, conversationNumber: number, status: string): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, set conversation ${conversationNumber} to ${status} by bulk action with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, 'bulk_actions', { type: 'Conversation', ids: [conversationNumber], fields: { status } }));
  }

  async bulkAssign(accountId: number, conversationNumber: number, assigneeId: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, assign conversation ${conversationNumber} to user ${assigneeId} by bulk action with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, 'bulk_actions', { type: 'Conversation', ids: [conversationNumber], fields: { assignee_id: assigneeId } }));
  }

  async bulkDeleteContact(accountId: number, contactId: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, delete contact ${contactId} by bulk action with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, 'bulk_actions', { type: 'Contact', ids: [contactId], action_name: 'delete' }));
  }

  /** A public macro that sends a message, assigns the conversation and resolves it. */
  async createMacro(accountId: number, name: string, message: string, assigneeId: number): Promise<number> {
    return await allure.step(`As ${this.user}, create the macro ${name} in account ${accountId}`, async () =>
      (await this.create(accountId, 'macros', {
        name,
        visibility: 'global',
        actions: [
          { action_name: 'send_message', action_params: [message] },
          { action_name: 'assign_agent', action_params: [assigneeId] },
          { action_name: 'resolve_conversation', action_params: [] },
        ],
      })).payload.id);
  }

  async runMacro(accountId: number, macroId: number, conversationNumber: number): Promise<APIResponse> {
    return await allure.step(`As ${this.user}, run macro ${macroId} for conversation ${conversationNumber} with the address of account ${accountId}`, async () =>
      await this.send('POST', accountId, `macros/${macroId}/execute`, { conversation_ids: [conversationNumber] }));
  }

  /** Merges in both directions, because each one would change the foreign contact in another way. */
  async tryToChangeContact(accountId: number, foreignContactId: number, ownContactId: number, newName: string) {
    return await allure.step(`As ${this.user}, try to rename, merge and delete contact ${foreignContactId} with the address of account ${accountId}`, async () => ({
      rename: await this.renameContact(accountId, foreignContactId, newName),
      mergeIntoOwn: await this.mergeContacts(accountId, ownContactId, foreignContactId),
      mergeOwnIntoIt: await this.mergeContacts(accountId, foreignContactId, ownContactId),
      delete: await this.deleteContact(accountId, foreignContactId),
    }));
  }

  async tryToChangeConversation(accountId: number, conversationNumber: number, message: string, status: string, ownUserId: number, foreignUserId: number) {
    return await allure.step(`As ${this.user}, try to change and delete conversation ${conversationNumber} with the address of account ${accountId}`, async () => ({
      sendMessage: await this.sendMessage(accountId, conversationNumber, message),
      setStatus: await this.setStatus(accountId, conversationNumber, status),
      assignToOwnUser: await this.assignConversation(accountId, conversationNumber, ownUserId),
      assignToForeignUser: await this.assignConversation(accountId, conversationNumber, foreignUserId),
      delete: await this.deleteConversation(accountId, conversationNumber),
    }));
  }

  /** Chatwoot adds its note about the assignment a little later, so the messages count only once all of them are there. */
  async readConversation(records: ContactRecords, expectedMessageCount: number): Promise<ConversationState> {
    return await allure.step(`As ${this.user}, read conversation ${records.conversationNumber} once it has ${expectedMessageCount} messages`, async () => {
      const found = await this.get(records.accountId, `conversations/${records.conversationNumber}`);
      expectToBe(`the status of conversation ${records.conversationNumber}`, found.status(), 200);
      let state!: ConversationState;
      await expect.poll(async () => {
        const conversation = await (await this.get(records.accountId, `conversations/${records.conversationNumber}`)).json();
        const messages = await (await this.get(records.accountId, `conversations/${records.conversationNumber}/messages`)).json();
        state = {
          status: conversation.status,
          assigneeId: conversation.meta.assignee?.id,
          messages: messages.payload.map((item: { content: string }) => item.content),
        };
        return state.messages.length;
      }, { message: `Expect conversation ${records.conversationNumber} to have ${expectedMessageCount} messages`, timeout: 30_000 }).toBe(expectedMessageCount);
      return state;
    });
  }

  ///// Validations

  async verifySearchFinds(answer: APIResponse, records: ContactRecords, expectedStatus: number): Promise<void> {
    await allure.step(`Verify the search finds contact ${records.contactId} and conversation ${records.conversationNumber}`, async () => {
      expectToBe('the status of the search', answer.status(), expectedStatus);
      const found = (await answer.json()).payload;
      expectToContain('the found contacts', found.contacts.map((contact: { id: number }) => contact.id), records.contactId);
      expectToContain('the found conversations', found.conversations.map((conversation: { id: number }) => conversation.id), records.conversationNumber);
    });
  }

  async verifyStatuses<Action extends string>(answers: Record<Action, APIResponse>, expectedStatuses: Record<Action, number>): Promise<void> {
    await allure.step(`Verify the statuses of the answers: ${JSON.stringify(expectedStatuses)}`, async () => {
      for (const action of Object.keys(answers) as Action[]) {
        expectToBe(`the status of the answer to "${action}"`, answers[action].status(), expectedStatuses[action]);
      }
    });
  }

  async verifyContact(accountId: number, contactId: number, name: string, email: string): Promise<void> {
    await allure.step(`Verify account ${accountId} still has contact ${contactId} as ${name}, ${email}`, async () => {
      const response = await this.get(accountId, `contacts/${contactId}`);
      expectToBe('the status of the contact', response.status(), 200);
      const contact = (await response.json()).payload;
      expectToBe('the name of the contact', contact.name, name);
      expectToBe('the email address of the contact', contact.email, email);
    });
  }

  async verifyContactGone(accountId: number, contactId: number): Promise<void> {
    await allure.step(`Verify account ${accountId} has no contact ${contactId}`, async () => {
      expectToBe('the status of the contact', (await this.get(accountId, `contacts/${contactId}`)).status(), 404);
    });
  }

  /** Bulk actions delete in the background. */
  async verifyContactDeletedByBulkAction(accountId: number, contactId: number): Promise<void> {
    await allure.step(`Verify contact ${contactId} disappears from account ${accountId}`, async () => {
      await expect.poll(async () => (await this.get(accountId, `contacts/${contactId}`)).status(), {
        message: `Expect contact ${contactId} of account ${accountId} to be gone`, timeout: 30_000,
      }).toBe(404);
    });
  }

  /** Bulk actions and macros work in the background. */
  async verifyConversationBecomes(accountId: number, conversationNumber: number, status: string, assigneeId: number): Promise<void> {
    await allure.step(`Verify conversation ${conversationNumber} of account ${accountId} becomes ${status} and assigned to user ${assigneeId}`, async () => {
      await expect.poll(async () => {
        const conversation = await (await this.get(accountId, `conversations/${conversationNumber}`)).json();
        return { status: conversation.status, assigneeId: conversation.meta?.assignee?.id };
      }, { message: `Expect conversation ${conversationNumber} to be changed`, timeout: 30_000 }).toEqual({ status, assigneeId });
    });
  }

  async verifyMessageArrives(accountId: number, conversationNumber: number, message: string): Promise<void> {
    await allure.step(`Verify conversation ${conversationNumber} of account ${accountId} gets the message "${message}"`, async () => {
      await expect.poll(async () => {
        const messages = await (await this.get(accountId, `conversations/${conversationNumber}/messages`)).json();
        return messages.payload.map((item: { content: string }) => item.content);
      }, { message: `Expect "${message}" in conversation ${conversationNumber}`, timeout: 30_000 }).toContain(message);
    });
  }

  /** Chatwoot deletes a conversation in the background. */
  async verifyConversationGone(accountId: number, conversationNumber: number): Promise<void> {
    await allure.step(`Verify account ${accountId} has no conversation ${conversationNumber}`, async () => {
      await expect.poll(async () => (await this.get(accountId, `conversations/${conversationNumber}`)).status(), {
        message: `Expect conversation ${conversationNumber} of account ${accountId} to be gone`, timeout: 30_000,
      }).toBe(404);
    });
  }

  async verifyConversation(actual: ConversationState, status: string, assigneeId: number, messages: string[]): Promise<void> {
    await allure.step(`Verify the conversation is ${status}, assigned to user ${assigneeId} and has ${messages.length} messages`, async () => {
      expectToBe('the status of the conversation', actual.status, status);
      expectToBe('the assigned agent', actual.assigneeId, assigneeId);
      expectToBe('the messages', JSON.stringify(actual.messages), JSON.stringify(messages));
    });
  }

  /** A number above the newest one does not exist there. */
  async verifyConversationNumberUnused(accountId: number, conversationNumber: number): Promise<void> {
    await allure.step(`Verify account ${accountId} has no conversation ${conversationNumber}`, async () => {
      const newest = await this.newestConversationNumber(accountId);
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

  async verifyRecordsNotDisclosed(answers: RecordAnswers | Record<string, APIResponse>, expectedStatus: number, privateValues: string[]): Promise<void> {
    await allure.step(`Verify the answers have status ${expectedStatus} and contain none of: ${privateValues.join(', ')}`, async () => {
      for (const [record, answer] of Object.entries(answers)) {
        expectToBe(`the status of the ${record}`, answer.status(), expectedStatus);
        const body = (await answer.text()).toLowerCase();
        for (const value of privateValues) expectNotToContain(`the answer for the ${record}`, body, value.toLowerCase());
      }
    });
  }
}
