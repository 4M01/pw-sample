import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  private readonly pageTitle = '.title';
  private readonly inventoryList = '.inventory_list';
  private readonly inventoryItems = '.inventory_item';
  private readonly itemTitle = '.inventory_item_name';
  private readonly itemPrice = '.inventory_item_price';
  private readonly cartBadge = '.shopping_cart_badge';
  private readonly cartLink = '.shopping_cart_link';
  private readonly sortDropdown = '.product_sort_container';
  private readonly burgerMenu = '#react-burger-menu-btn';
  private readonly logoutLink = '#logout_sidebar_link';

  constructor(page: Page) {
    super(page);
  }

  private slugify(name: string): string {
    // Matches saucedemo's data-test slug format:
    // dots and parentheses are removed, spaces become hyphens
    return name
      .toLowerCase()
      .replace(/[().]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }

  async getPageTitle(): Promise<string> {
    return (await this.page.textContent(this.pageTitle)) ?? '';
  }

  async getInventoryItems(): Promise<number> {
    await this.page.waitForSelector(this.inventoryList);
    return this.page.locator(this.inventoryItems).count();
  }

  async addItemToCartByName(name: string): Promise<void> {
    const slug = this.slugify(name);
    await this.page.click(`[data-test="add-to-cart-${slug}"]`);
  }

  async removeItemFromCartByName(name: string): Promise<void> {
    const slug = this.slugify(name);
    await this.page.click(`[data-test="remove-${slug}"]`);
  }

  async getCartItemCount(): Promise<number> {
    const badge = this.page.locator(this.cartBadge);
    const isVisible = await badge.isVisible();
    if (!isVisible) return 0;
    const text = await badge.textContent();
    return parseInt(text ?? '0', 10);
  }

  async sortItems(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    const valueMap: Record<string, string> = {
      az: 'az',
      za: 'za',
      lohi: 'lohi',
      hilo: 'hilo',
    };
    await this.page.selectOption(this.sortDropdown, valueMap[option]);
  }

  async getItemNames(): Promise<string[]> {
    await this.page.waitForSelector(this.itemTitle);
    return this.page.locator(this.itemTitle).allTextContents();
  }

  async getItemPrices(): Promise<number[]> {
    await this.page.waitForSelector(this.itemPrice);
    const priceTexts = await this.page.locator(this.itemPrice).allTextContents();
    return priceTexts.map((p) => parseFloat(p.replace('$', '')));
  }

  async openItemByName(name: string): Promise<void> {
    await this.page.locator(this.itemTitle).filter({ hasText: name }).click();
  }

  async goToCart(): Promise<void> {
    await this.page.click(this.cartLink);
  }

  async logout(): Promise<void> {
    await this.page.click(this.burgerMenu);
    await this.page.waitForSelector(this.logoutLink);
    await this.page.click(this.logoutLink);
  }
}
