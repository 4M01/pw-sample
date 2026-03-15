import { Page, test } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  private readonly cartItems = '.cart_item';
  private readonly cartItemName = '.inventory_item_name';
  private readonly cartItemPrice = '.inventory_item_price';
  private readonly continueShoppingButton = '[data-test="continue-shopping"]';
  private readonly checkoutButton = '[data-test="checkout"]';

  constructor(page: Page) {
    super(page);
  }

  async getCartItems(): Promise<number> {
    return test.step('CartPage: Count cart items', async () => {
      return this.page.locator(this.cartItems).count();
    });
  }

  async getCartItemNames(): Promise<string[]> {
    return test.step('CartPage: Get cart item names', async () => {
      return this.page.locator(this.cartItemName).allTextContents();
    });
  }

  async removeItemByName(name: string): Promise<void> {
    await test.step(`CartPage: Remove "${name}" from cart`, async () => {
      const cartItem = this.page
        .locator(this.cartItems)
        .filter({ has: this.page.locator(this.cartItemName, { hasText: name }) });
      await cartItem.locator('button').click();
    });
  }

  async proceedToCheckout(): Promise<void> {
    await test.step('CartPage: Proceed to checkout', async () => {
      await this.page.click(this.checkoutButton);
    });
  }

  async continueShopping(): Promise<void> {
    await test.step('CartPage: Continue shopping', async () => {
      await this.page.click(this.continueShoppingButton);
    });
  }
}
