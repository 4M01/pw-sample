import { Page, test } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ItemDetailPage – represents the individual product detail screen.
 * URL: /inventory-item.html?id=<n>
 */
export class ItemDetailPage extends BasePage {
  // ── Selectors ──────────────────────────────────────────────────────────────
  private readonly itemName        = '.inventory_details_name';
  private readonly itemDescription = '.inventory_details_desc';
  private readonly itemPrice       = '.inventory_details_price';
  private readonly itemImage       = '.inventory_details_img';
  private readonly addToCartBtn    = '[data-test^="add-to-cart"]';
  private readonly removeBtn       = '[data-test^="remove"]';
  private readonly backButton      = '[data-test="back-to-products"]';
  private readonly cartBadge       = '.shopping_cart_badge';
  private readonly cartLink        = '.shopping_cart_link';

  constructor(page: Page) {
    super(page);
  }

  // ── Getters ────────────────────────────────────────────────────────────────

  async getItemName(): Promise<string> {
    return test.step('ItemDetailPage: Get item name', async () => {
      await this.page.waitForSelector(this.itemName);
      return (await this.page.textContent(this.itemName)) ?? '';
    });
  }

  async getItemDescription(): Promise<string> {
    return test.step('ItemDetailPage: Get item description', async () => {
      await this.page.waitForSelector(this.itemDescription);
      return (await this.page.textContent(this.itemDescription)) ?? '';
    });
  }

  async getItemPrice(): Promise<string> {
    return test.step('ItemDetailPage: Get item price', async () => {
      await this.page.waitForSelector(this.itemPrice);
      return (await this.page.textContent(this.itemPrice)) ?? '';
    });
  }

  async isItemImageVisible(): Promise<boolean> {
    return test.step('ItemDetailPage: Check item image is visible', async () => {
      return this.page.locator(this.itemImage).isVisible();
    });
  }

  async isAddToCartVisible(): Promise<boolean> {
    return test.step('ItemDetailPage: Check "Add to Cart" button is visible', async () => {
      return this.page.locator(this.addToCartBtn).isVisible();
    });
  }

  async isRemoveButtonVisible(): Promise<boolean> {
    return test.step('ItemDetailPage: Check "Remove" button is visible', async () => {
      return this.page.locator(this.removeBtn).isVisible();
    });
  }

  async getCartItemCount(): Promise<number> {
    return test.step('ItemDetailPage: Get cart item count', async () => {
      const badge = this.page.locator(this.cartBadge);
      const isVisible = await badge.isVisible();
      if (!isVisible) return 0;
      return parseInt((await badge.textContent()) ?? '0', 10);
    });
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  /** Add the displayed item to the cart from the detail page. */
  async addToCart(): Promise<void> {
    await test.step('ItemDetailPage: Add item to cart', async () => {
      await this.page.click(this.addToCartBtn);
    });
  }

  /** Remove the displayed item from the cart while on the detail page. */
  async removeFromCart(): Promise<void> {
    await test.step('ItemDetailPage: Remove item from cart', async () => {
      await this.page.click(this.removeBtn);
    });
  }

  /** Go back to the Inventory list page. */
  async goBackToProducts(): Promise<void> {
    await test.step('ItemDetailPage: Go back to products list', async () => {
      await this.page.click(this.backButton);
      await this.page.waitForURL('**/inventory.html');
    });
  }

  /** Navigate directly to the cart from the detail page. */
  async goToCart(): Promise<void> {
    await test.step('ItemDetailPage: Navigate to cart', async () => {
      await this.page.click(this.cartLink);
      await this.page.waitForURL('**/cart.html');
    });
  }
}
