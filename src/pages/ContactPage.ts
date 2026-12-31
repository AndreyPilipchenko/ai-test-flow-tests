import { type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';
import { expectToBeVisible, expectToHaveValue } from '../utils/Expects';

export class ContactPage {
  readonly page: Page;
  readonly url: string = `${applications.app.url}/app/accounts`;

  // Locators
  private readonly firstName_input: Locator;
  private readonly lastName_input: Locator;
  private readonly email_input: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstName_input = page.getByRole('textbox', { name: 'Enter the first name', exact: true });
    this.lastName_input = page.getByRole('textbox', { name: 'Enter the last name', exact: true });
    this.email_input = page.getByRole('textbox', { name: 'Enter the email address', exact: true });
  }

  private name_header(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }

  ///// Actions

  /** Waits until the page stops loading, so that a later check for missing data does not come too early. */
  async navigate(accountId: number, contactId: number): Promise<void> {
    await step(`Open contact ${contactId} with the address of account ${accountId}`, async () => {
      await this.page.goto(`${this.url}/${accountId}/contacts/${contactId}`, { waitUntil: 'networkidle' });
    });
  }

  ///// Validations

  async verifyContactShown(name: string, email: string): Promise<void> {
    await step(`Verify the page shows the contact ${name}, ${email}`, async () => {
      await expectToBeVisible('the name of the contact', this.name_header(name));
      await expectToHaveValue('the email address of the contact', this.email_input, email);
    });
  }

  async verifyContactEmpty(): Promise<void> {
    await step('Verify the contact page is empty', async () => {
      await expectToHaveValue('the first name', this.firstName_input, '');
      await expectToHaveValue('the last name', this.lastName_input, '');
      await expectToHaveValue('the email address', this.email_input, '');
    });
  }
}
