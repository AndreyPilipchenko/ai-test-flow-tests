import { type Page, type Locator } from '@playwright/test';
import { step } from 'allure-js-commons';
import { expectToBeVisible } from '../utils/Expects';

/** Shared side menu: it has no route of its own and is shown by every signed-in page. */
export class SideMenuPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private profile_button(agentName: string, signInAddress: string): Locator {
    return this.page.getByRole('button', { name: `${agentName} ${signInAddress}`, exact: true });
  }

  ///// Validations

  async verifySignedInAgent(agentName: string, signInAddress: string): Promise<void> {
    await step(`Verify ${agentName} is signed in with the address: ${signInAddress}`, async () => {
      await expectToBeVisible('the signed-in agent profile', this.profile_button(agentName, signInAddress));
    });
  }
}
