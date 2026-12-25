import { type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { applications } from '../config/applications';

export class LoginPage {
  readonly page: Page;
  readonly url: string = `${applications.app.url}/app/login`;

  // Locators
  private readonly loginEmail_input: Locator;
  private readonly loginPassword_input: Locator;
  private readonly login_button: Locator;

  constructor(page: Page) {
    this.page = page;
    this.loginEmail_input = page.getByTestId('email_input');
    this.loginPassword_input = page.getByTestId('password_input');
    this.login_button = page.getByRole('button', { name: 'Login', exact: true });
  }

  ///// Actions

  async navigate(): Promise<void> {
    await step('Navigate to Login Page', async () => {
      await this.page.goto(this.url);
    });
  }

  async login(username: string, password: string): Promise<void> {
    await step('Log in with configured credentials', async () => {
      await this.loginEmail_input.fill(username);
      await this.loginPassword_input.fill(password);
      await this.login_button.click();
    });
  }
}
