import { type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';

export class SearchPage {
  readonly page: Page;
  readonly url: string = `${applications.app.url}/app/accounts`;

  // Locators
  private readonly search_input: Locator;

  constructor(page: Page) {
    this.page = page;
    this.search_input = page.getByRole('searchbox', { name: 'Type 3 or more characters to search', exact: true });
  }

  /** The conversation result is the only result card with an "Email: <address>" heading. */
  private conversation_link(customerAddress: string): Locator {
    const customerAddress_header = this.page.getByRole('heading', { name: `Email: ${customerAddress}`, exact: true });
    return this.page.getByRole('link').filter({ has: customerAddress_header });
  }

  ///// Actions

  async navigate(accountId: number): Promise<void> {
    await step(`Navigate to the search page of account ${accountId}`, async () => {
      await this.page.goto(`${this.url}/${accountId}/search`);
    });
  }

  async openConversationWith(customerAddress: string): Promise<void> {
    await step(`Search for and open the conversation with ${customerAddress}`, async () => {
      await this.search_input.fill(customerAddress);
      await this.conversation_link(customerAddress).click();
    });
  }
}
