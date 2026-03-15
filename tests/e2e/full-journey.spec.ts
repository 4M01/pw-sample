/**
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  Full End-to-End Journey – SauceDemo                                    │
 * │                                                                         │
 * │  Screens covered (in order):                                            │
 * │   1.  Login page              – credential entry & validation           │
 * │   2.  Inventory page          – list, sort (price & name), badge        │
 * │   3.  Item detail page        – name / price / image / add-to-cart      │
 * │   4.  Inventory page (again)  – multi-add, badge update, remove         │
 * │   5.  Cart page               – review, remove an item, resume shopping │
 * │   6.  Inventory page (again)  – re-add removed item, go to cart         │
 * │   7.  Cart page               – verify final basket, proceed            │
 * │   8.  Checkout step-1         – shipping info form + validation         │
 * │   9.  Checkout step-2         – order overview, item count, total       │
 * │  10.  Order confirmation      – thank-you screen, back-home navigation  │
 * │  11.  Inventory page          – verify clean state after order          │
 * │  12.  Logout                  – burger menu → login page                │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import { test, expect }    from '../../src/fixtures/test.fixtures';
import { LoginPage }        from '../../src/pages/LoginPage';
import { USERS, PRODUCTS, CHECKOUT_INFO, ERROR_MESSAGES } from '../../src/utils/test.data';

// ─── Items we'll work with throughout the journey ────────────────────────────
const ITEM_A = PRODUCTS[0]; // 'Sauce Labs Backpack'         – $29.99
const ITEM_B = PRODUCTS[1]; // 'Sauce Labs Bike Light'       – $9.99
const ITEM_C = PRODUCTS[3]; // 'Sauce Labs Fleece Jacket'    – $49.99

test.describe('🛒 Full User Journey – Login → Browse → Cart → Order → Logout', () => {

  // ──────────────────────────────────────────────────────────────────────────
  // MAIN HAPPY-PATH JOURNEY
  // ──────────────────────────────────────────────────────────────────────────
  test('complete purchase journey across all screens', async ({ page }) => {

    // ── Instantiate all page objects ────────────────────────────────────────
    const loginPage      = new LoginPage(page);
    const { InventoryPage }  = await import('../../src/pages/InventoryPage');
    const { ItemDetailPage } = await import('../../src/pages/ItemDetailPage');
    const { CartPage }       = await import('../../src/pages/CartPage');
    const { CheckoutPage }   = await import('../../src/pages/CheckoutPage');

    const inventoryPage  = new InventoryPage(page);
    const itemDetailPage = new ItemDetailPage(page);
    const cartPage       = new CartPage(page);
    const checkoutPage   = new CheckoutPage(page);

    // =========================================================================
    // SCREEN 1 – LOGIN PAGE
    // =========================================================================
    await loginPage.goto();
    expect(await loginPage.isLoginButtonVisible()).toBe(true);
    expect(page.url()).toContain('saucedemo.com');

    await loginPage.login(USERS.locked_user.username, USERS.locked_user.password);
    const lockedError = await loginPage.getErrorMessage();
    expect(lockedError).toContain(ERROR_MESSAGES.locked_out);

    await loginPage.login(USERS.invalid_user.username, USERS.invalid_user.password);
    const invalidError = await loginPage.getErrorMessage();
    expect(invalidError).toContain(ERROR_MESSAGES.invalid_credentials);

    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 – INVENTORY PAGE (browse & sort)
    // =========================================================================
    const title = await inventoryPage.getPageTitle();
    expect(title).toBe('Products');

    const itemCount = await inventoryPage.getInventoryItems();
    expect(itemCount).toBe(6);

    await inventoryPage.sortItems('lohi');
    const pricesLoHi = await inventoryPage.getItemPrices();
    expect(pricesLoHi).toEqual([...pricesLoHi].sort((a, b) => a - b));

    await inventoryPage.sortItems('hilo');
    const pricesHiLo = await inventoryPage.getItemPrices();
    expect(pricesHiLo).toEqual([...pricesHiLo].sort((a, b) => b - a));

    await inventoryPage.sortItems('za');
    const namesZA = await inventoryPage.getItemNames();
    expect(namesZA).toEqual([...namesZA].sort((a, b) => b.localeCompare(a)));

    await inventoryPage.sortItems('az');
    const namesAZ = await inventoryPage.getItemNames();
    expect(namesAZ).toEqual([...namesAZ].sort((a, b) => a.localeCompare(b)));

    const emptyBadge = await inventoryPage.getCartItemCount();
    expect(emptyBadge).toBe(0);

    // =========================================================================
    // SCREEN 3 – ITEM DETAIL PAGE
    // =========================================================================
    await inventoryPage.openItemByName(ITEM_A);
    await page.waitForURL('**/inventory-item.html**');

    const itemName  = await itemDetailPage.getItemName();
    const itemPrice = await itemDetailPage.getItemPrice();
    const itemDesc  = await itemDetailPage.getItemDescription();
    expect(itemName).toBe(ITEM_A);
    expect(itemPrice).toMatch(/^\$\d+\.\d{2}$/);
    expect(itemDesc.length).toBeGreaterThan(0);

    expect(await itemDetailPage.isItemImageVisible()).toBe(true);

    await itemDetailPage.addToCart();
    expect(await itemDetailPage.getCartItemCount()).toBe(1);
    expect(await itemDetailPage.isRemoveButtonVisible()).toBe(true);
    expect(await itemDetailPage.isAddToCartVisible()).toBe(false);

    await itemDetailPage.removeFromCart();
    expect(await itemDetailPage.getCartItemCount()).toBe(0);

    await itemDetailPage.goBackToProducts();
    expect(page.url()).toContain('inventory.html');
    expect(await inventoryPage.getPageTitle()).toBe('Products');

    // =========================================================================
    // SCREEN 2 (again) – ADD MULTIPLE ITEMS TO CART
    // =========================================================================
    await inventoryPage.addItemToCartByName(ITEM_A);
    await inventoryPage.addItemToCartByName(ITEM_B);
    await inventoryPage.addItemToCartByName(ITEM_C);
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    await inventoryPage.removeItemFromCartByName(ITEM_B);
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    await inventoryPage.addItemToCartByName(ITEM_B);
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    // =========================================================================
    // SCREEN 4 – CART PAGE (review & edit)
    // =========================================================================
    await inventoryPage.goToCart();
    await page.waitForURL('**/cart.html');
    expect(page.url()).toContain('cart.html');

    expect(await cartPage.getCartItems()).toBe(3);
    const cartNames = await cartPage.getCartItemNames();
    expect(cartNames).toContain(ITEM_A);
    expect(cartNames).toContain(ITEM_B);
    expect(cartNames).toContain(ITEM_C);

    await cartPage.removeItemByName(ITEM_C);
    expect(await cartPage.getCartItems()).toBe(2);
    expect(await cartPage.getCartItemNames()).not.toContain(ITEM_C);

    await cartPage.continueShopping();
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 (again) – RE-ADD REMOVED ITEM
    // =========================================================================
    await inventoryPage.addItemToCartByName(ITEM_C);
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    await inventoryPage.goToCart();
    await page.waitForURL('**/cart.html');

    // =========================================================================
    // SCREEN 4 (again) – FINAL CART VERIFICATION & PROCEED
    // =========================================================================
    expect(await cartPage.getCartItems()).toBe(3);
    await cartPage.proceedToCheckout();
    await page.waitForURL('**/checkout-step-one.html');

    // =========================================================================
    // SCREEN 5 – CHECKOUT STEP 1 (shipping info form)
    // =========================================================================
    await checkoutPage.clickContinue();
    expect(await checkoutPage.getErrorMessage()).toContain(ERROR_MESSAGES.missing_first_name);

    await checkoutPage.fillShippingInfo(CHECKOUT_INFO.firstName, '', '');
    await checkoutPage.clickContinue();
    expect(await checkoutPage.getErrorMessage()).toContain(ERROR_MESSAGES.missing_last_name);

    await checkoutPage.fillShippingInfo(CHECKOUT_INFO.firstName, CHECKOUT_INFO.lastName, '');
    await checkoutPage.clickContinue();
    expect(await checkoutPage.getErrorMessage()).toContain(ERROR_MESSAGES.missing_zip);

    await checkoutPage.fillShippingInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      CHECKOUT_INFO.zip,
    );
    await checkoutPage.clickContinue();
    await page.waitForURL('**/checkout-step-two.html');
    expect(page.url()).toContain('checkout-step-two.html');

    // =========================================================================
    // SCREEN 6 – CHECKOUT STEP 2 (order overview / summary)
    // =========================================================================
    expect(await checkoutPage.getSummaryItemCount()).toBe(3);
    expect(await checkoutPage.getOrderTotal()).toMatch(/Total: \$\d+\.\d{2}/);

    await checkoutPage.clickFinish();
    await page.waitForURL('**/checkout-complete.html');
    expect(page.url()).toContain('checkout-complete.html');

    // =========================================================================
    // SCREEN 7 – ORDER CONFIRMATION
    // =========================================================================
    expect(await checkoutPage.getConfirmationMessage()).toBe('Thank you for your order!');
    expect(await checkoutPage.isOrderComplete()).toBe(true);

    await page.click('[data-test="back-to-products"]');
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 (final) – CLEAN STATE AFTER ORDER
    // =========================================================================
    expect(await inventoryPage.getCartItemCount()).toBe(0);
    expect(await inventoryPage.getInventoryItems()).toBe(6);

    // =========================================================================
    // SCREEN 8 – LOGOUT (burger menu)
    // =========================================================================
    await inventoryPage.logout();
    await page.waitForURL('**/');
    expect(await loginPage.isLoginButtonVisible()).toBe(true);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // QUICK SMOKE TEST (uses the authenticatedPage fixture – skips login steps)
  // ──────────────────────────────────────────────────────────────────────────
  test('smoke – authenticated fixture lands on inventory ready to shop',
    async ({ authenticatedPage }) => {
      const { page, inventoryPage, cartPage, checkoutPage } = authenticatedPage;

      expect(await inventoryPage.getInventoryItems()).toBe(6);

      await inventoryPage.addItemToCartByName(ITEM_A);
      expect(await inventoryPage.getCartItemCount()).toBe(1);

      await inventoryPage.goToCart();
      await page.waitForURL('**/cart.html');
      expect(await cartPage.getCartItems()).toBe(1);

      await cartPage.proceedToCheckout();
      await page.waitForURL('**/checkout-step-one.html');

      await checkoutPage.fillShippingInfo(
        CHECKOUT_INFO.firstName,
        CHECKOUT_INFO.lastName,
        CHECKOUT_INFO.zip,
      );
      await checkoutPage.clickContinue();
      await page.waitForURL('**/checkout-step-two.html');

      await checkoutPage.clickFinish();
      await page.waitForURL('**/checkout-complete.html');

      expect(await checkoutPage.isOrderComplete()).toBe(true);
      expect(await checkoutPage.getConfirmationMessage()).toBe('Thank you for your order!');
    },
  );
});
