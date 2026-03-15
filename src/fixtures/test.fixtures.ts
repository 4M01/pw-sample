import { test as base, Page } from '@playwright/test';
import { LoginPage }      from '../pages/LoginPage';
import { InventoryPage }  from '../pages/InventoryPage';
import { ItemDetailPage } from '../pages/ItemDetailPage';
import { CartPage }       from '../pages/CartPage';
import { CheckoutPage }   from '../pages/CheckoutPage';
import { USERS }          from '../utils/test.data';

type PageFixtures = {
  loginPage:      LoginPage;
  inventoryPage:  InventoryPage;
  itemDetailPage: ItemDetailPage;
  cartPage:       CartPage;
  checkoutPage:   CheckoutPage;

  /** Ready-to-use fixture that lands on /inventory.html as a logged-in user. */
  authenticatedPage: {
    page:           Page;
    inventoryPage:  InventoryPage;
    itemDetailPage: ItemDetailPage;
    cartPage:       CartPage;
    checkoutPage:   CheckoutPage;
  };
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  itemDetailPage: async ({ page }, use) => {
    await use(new ItemDetailPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await page.waitForURL('**/inventory.html');

    await use({
      page,
      inventoryPage:  new InventoryPage(page),
      itemDetailPage: new ItemDetailPage(page),
      cartPage:       new CartPage(page),
      checkoutPage:   new CheckoutPage(page),
    });
  },
});

export { expect } from '@playwright/test';
