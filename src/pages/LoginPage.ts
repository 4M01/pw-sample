import { Page, test } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly usernameInput = '#user-name';
  private readonly passwordInput = '#password';
  private readonly loginButton = '#login-button';
  private readonly errorMessage = '[data-test="error"]';

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await test.step('LoginPage: Navigate to login page', async () => {
      await this.navigate('/');
      await this.waitForPageLoad();
    });
  }

  async login(username: string, password: string): Promise<void> {
    await test.step(`LoginPage: Login as "${username}"`, async () => {
      await this.page.fill(this.usernameInput, username);
      await this.page.fill(this.passwordInput, password);
      await this.page.click(this.loginButton);
    });
  }

  async getErrorMessage(): Promise<string> {
    return test.step('LoginPage: Get error message', async () => {
      await this.page.waitForSelector(this.errorMessage);
      return (await this.page.textContent(this.errorMessage)) ?? '';
    });
  }

  async isLoginButtonVisible(): Promise<boolean> {
    return test.step('LoginPage: Check login button is visible', async () => {
      return this.page.locator(this.loginButton).isVisible();
    });
  }
}
