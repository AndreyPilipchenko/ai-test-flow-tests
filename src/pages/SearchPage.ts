import { type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectToBeHidden, expectToBeVisible } from '../utils/Expects';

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

  private contact_link(name: string, email: string): Locator {
    return this.page.getByRole('link', { name: `${name} ${email}`, exact: true });
  }

  private noResults_msg(term: string): Locator {
    return this.page.getByText(`No results found for query '${term}'`, { exact: true });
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

  /** Waits for the answers, so that a check for missing results does not come too early. */
  async searchFor(term: string): Promise<void> {
    await step(`Search for ${term}`, async () => {
      const answerTo = (kind: string) => this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return url.pathname.endsWith(`/search/${kind}`) && url.searchParams.get('q') === term;
      });
      const answers = [answerTo('contacts'), answerTo('conversations')];
      await this.search_input.fill(term);
      await Promise.all(answers);
    });
  }

  ///// Validations

  async verifyFound(name: string, email: string): Promise<void> {
    await step(`Verify the results show the contact ${name} and its conversation`, async () => {
      await expectToBeVisible('the contact', this.contact_link(name, email));
      await expectToBeVisible('the conversation', this.conversation_link(email));
    });
  }

  async verifyNothingFound(term: string, name: string, email: string): Promise<void> {
    await step(`Verify the search for ${term} finds nothing`, async () => {
      await expectToBeVisible('the message that nothing was found', this.noResults_msg(term));
      await expectToBeHidden('the contact', this.contact_link(name, email));
      await expectToBeHidden('the conversation', this.conversation_link(email));
    });
  }
}
