import { expect, type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectNotToContain } from '../utils/Expects';

/** What all pages of a signed-in user share. Its own page is the dashboard, which opens by itself for an address that is not allowed. */
export class AccountPage {
  readonly page: Page;
  readonly url: string = `${applications.app.url}/app/accounts`;

  // Locators
  private readonly allFields_input: Locator;

  constructor(page: Page) {
    this.page = page;
    this.allFields_input = page.locator('input, textarea');
  }

  ///// Validations

  async verifyDashboardOpen(accountId: number): Promise<void> {
    await step(`Verify the dashboard of account ${accountId} is open`, async () => {
      await expect(this.page, `Expect the dashboard of account ${accountId} to be open`).toHaveURL(`${this.url}/${accountId}/dashboard`);
    });
  }

  /** Also reads the fields, because the text of a page does not include what they hold. */
  async verifyNotDisclosed(privateValues: string[]): Promise<void> {
    await step(`Verify the page contains none of: ${privateValues.join(', ')}`, async () => {
      const text = await this.page.locator('body').innerText();
      const fields = await this.allFields_input.evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value));
      const content = [text, ...fields].join('\n').toLowerCase();
      for (const value of privateValues) expectNotToContain('the page', content, value.toLowerCase());
    });
  }
}
