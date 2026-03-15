import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  private readonly firstNameInput = '#first-name';
  private readonly lastNameInput = '#last-name';
  private readonly zipInput = '#postal-code';
  private readonly continueButton = '#continue';
  private readonly cancelButton = '[data-test="cancel"]';
  private readonly finishButton = '#finish';
  private readonly summaryItems = '.cart_item';
  private readonly totalPrice = '.summary_total_label';
  private readonly confirmationHeader = '.complete-header';
  private readonly errorMessage = '[data-test="error"]';

  constructor(page: Page) {
    super(page);
  }

  async fillShippingInfo(firstName: string, lastName: string, zip: string): Promise<void> {
    await this.page.fill(this.firstNameInput, firstName);
    await this.page.fill(this.lastNameInput, lastName);
    await this.page.fill(this.zipInput, zip);
  }

  async clickContinue(): Promise<void> {
    await this.page.click(this.continueButton);
  }

  async clickFinish(): Promise<void> {
    await this.page.click(this.finishButton);
  }

  async clickCancel(): Promise<void> {
    await this.page.click(this.cancelButton);
  }

  async getOrderTotal(): Promise<string> {
    await this.page.waitForSelector(this.totalPrice);
    return (await this.page.textContent(this.totalPrice)) ?? '';
  }

  async getConfirmationMessage(): Promise<string> {
    await this.page.waitForSelector(this.confirmationHeader);
    return (await this.page.textContent(this.confirmationHeader)) ?? '';
  }

  async isOrderComplete(): Promise<boolean> {
    return this.page.locator(this.confirmationHeader).isVisible();
  }

  async getErrorMessage(): Promise<string> {
    await this.page.waitForSelector(this.errorMessage);
    return (await this.page.textContent(this.errorMessage)) ?? '';
  }

  async getSummaryItemCount(): Promise<number> {
    return this.page.locator(this.summaryItems).count();
  }
}
