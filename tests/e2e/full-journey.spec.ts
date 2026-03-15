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
    await test.step('🔐 [Login] Navigate to login page', async () => {
      await loginPage.goto();
      expect(await loginPage.isLoginButtonVisible()).toBe(true);
      expect(page.url()).toContain('saucedemo.com');
    });

    await test.step('🔐 [Login] Blocked user cannot log in', async () => {
      await loginPage.login(USERS.locked_user.username, USERS.locked_user.password);
      const error = await loginPage.getErrorMessage();
      expect(error).toContain(ERROR_MESSAGES.locked_out);
    });

    await test.step('🔐 [Login] Invalid credentials show error', async () => {
      await loginPage.login(USERS.invalid_user.username, USERS.invalid_user.password);
      const error = await loginPage.getErrorMessage();
      expect(error).toContain(ERROR_MESSAGES.invalid_credentials);
    });

    await test.step('🔐 [Login] Valid user logs in successfully', async () => {
      await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
      await page.waitForURL('**/inventory.html');
      expect(page.url()).toContain('inventory.html');
    });

    // =========================================================================
    // SCREEN 2 – INVENTORY PAGE (browse & sort)
    // =========================================================================
    await test.step('📦 [Inventory] Page title and item count are correct', async () => {
      const title = await inventoryPage.getPageTitle();
      expect(title).toBe('Products');

      const count = await inventoryPage.getInventoryItems();
      expect(count).toBe(6);
    });

    await test.step('📦 [Inventory] Sort by price Low → High', async () => {
      await inventoryPage.sortItems('lohi');
      const prices = await inventoryPage.getItemPrices();
      const sorted = [...prices].sort((a, b) => a - b);
      expect(prices).toEqual(sorted);
    });

    await test.step('📦 [Inventory] Sort by price High → Low', async () => {
      await inventoryPage.sortItems('hilo');
      const prices = await inventoryPage.getItemPrices();
      const sorted = [...prices].sort((a, b) => b - a);
      expect(prices).toEqual(sorted);
    });

    await test.step('📦 [Inventory] Sort by name Z → A', async () => {
      await inventoryPage.sortItems('za');
      const names = await inventoryPage.getItemNames();
      const sorted = [...names].sort((a, b) => b.localeCompare(a));
      expect(names).toEqual(sorted);
    });

    await test.step('📦 [Inventory] Sort by name A → Z (reset to default)', async () => {
      await inventoryPage.sortItems('az');
      const names = await inventoryPage.getItemNames();
      const sorted = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).toEqual(sorted);
    });

    await test.step('📦 [Inventory] Cart badge is absent before any add', async () => {
      const count = await inventoryPage.getCartItemCount();
      expect(count).toBe(0);
    });

    // =========================================================================
    // SCREEN 3 – ITEM DETAIL PAGE
    // =========================================================================
    await test.step('🔍 [Item Detail] Open item detail for first product', async () => {
      await inventoryPage.openItemByName(ITEM_A);
      await page.waitForURL('**/inventory-item.html**');
    });

    await test.step('🔍 [Item Detail] Detail page shows correct name and price', async () => {
      const name  = await itemDetailPage.getItemName();
      const price = await itemDetailPage.getItemPrice();
      const desc  = await itemDetailPage.getItemDescription();

      expect(name).toBe(ITEM_A);
      expect(price).toMatch(/^\$\d+\.\d{2}$/);   // e.g. $29.99
      expect(desc.length).toBeGreaterThan(0);
    });

    await test.step('🔍 [Item Detail] Product image is visible', async () => {
      const imgVisible = await itemDetailPage.isItemImageVisible();
      expect(imgVisible).toBe(true);
    });

    await test.step('🔍 [Item Detail] Add to cart from detail page → badge = 1', async () => {
      await itemDetailPage.addToCart();
      const badge = await itemDetailPage.getCartItemCount();
      expect(badge).toBe(1);
      // Button should flip to "Remove"
      expect(await itemDetailPage.isRemoveButtonVisible()).toBe(true);
      expect(await itemDetailPage.isAddToCartVisible()).toBe(false);
    });

    await test.step('🔍 [Item Detail] Remove from cart on detail page → badge = 0', async () => {
      await itemDetailPage.removeFromCart();
      const badge = await itemDetailPage.getCartItemCount();
      expect(badge).toBe(0);
    });

    await test.step('🔍 [Item Detail] Go back to products list', async () => {
      await itemDetailPage.goBackToProducts();
      expect(page.url()).toContain('inventory.html');
      const title = await inventoryPage.getPageTitle();
      expect(title).toBe('Products');
    });

    // =========================================================================
    // SCREEN 2 (again) – ADD MULTIPLE ITEMS TO CART
    // =========================================================================
    await test.step('📦 [Inventory] Add three items to cart', async () => {
      await inventoryPage.addItemToCartByName(ITEM_A);
      await inventoryPage.addItemToCartByName(ITEM_B);
      await inventoryPage.addItemToCartByName(ITEM_C);

      const badge = await inventoryPage.getCartItemCount();
      expect(badge).toBe(3);
    });

    await test.step('📦 [Inventory] Removing one item updates badge to 2', async () => {
      await inventoryPage.removeItemFromCartByName(ITEM_B);
      const badge = await inventoryPage.getCartItemCount();
      expect(badge).toBe(2);
    });

    await test.step('📦 [Inventory] Re-adding item brings badge back to 3', async () => {
      await inventoryPage.addItemToCartByName(ITEM_B);
      const badge = await inventoryPage.getCartItemCount();
      expect(badge).toBe(3);
    });

    // =========================================================================
    // SCREEN 4 – CART PAGE (review & edit)
    // =========================================================================
    await test.step('🛒 [Cart] Navigate to cart page', async () => {
      await inventoryPage.goToCart();
      await page.waitForURL('**/cart.html');
      expect(page.url()).toContain('cart.html');
    });

    await test.step('🛒 [Cart] Cart shows 3 items with correct names', async () => {
      const count = await cartPage.getCartItems();
      expect(count).toBe(3);

      const names = await cartPage.getCartItemNames();
      expect(names).toContain(ITEM_A);
      expect(names).toContain(ITEM_B);
      expect(names).toContain(ITEM_C);
    });

    await test.step('🛒 [Cart] Remove one item – cart shrinks to 2', async () => {
      await cartPage.removeItemByName(ITEM_C);
      const count = await cartPage.getCartItems();
      expect(count).toBe(2);

      const names = await cartPage.getCartItemNames();
      expect(names).not.toContain(ITEM_C);
    });

    await test.step('🛒 [Cart] Continue Shopping returns to inventory', async () => {
      await cartPage.continueShopping();
      await page.waitForURL('**/inventory.html');
      expect(page.url()).toContain('inventory.html');
    });

    // =========================================================================
    // SCREEN 2 (again) – RE-ADD REMOVED ITEM
    // =========================================================================
    await test.step('📦 [Inventory] Re-add the previously removed item', async () => {
      await inventoryPage.addItemToCartByName(ITEM_C);
      const badge = await inventoryPage.getCartItemCount();
      expect(badge).toBe(3);
    });

    await test.step('📦 [Inventory] Navigate back to cart', async () => {
      await inventoryPage.goToCart();
      await page.waitForURL('**/cart.html');
    });

    // =========================================================================
    // SCREEN 4 (again) – FINAL CART VERIFICATION & PROCEED
    // =========================================================================
    await test.step('🛒 [Cart] Final basket has all 3 items – proceed to checkout', async () => {
      const count = await cartPage.getCartItems();
      expect(count).toBe(3);
      await cartPage.proceedToCheckout();
      await page.waitForURL('**/checkout-step-one.html');
    });

    // =========================================================================
    // SCREEN 5 – CHECKOUT STEP 1 (shipping info form)
    // =========================================================================
    await test.step('📋 [Checkout Step 1] Submitting empty form shows validation error', async () => {
      await checkoutPage.clickContinue();
      const error = await checkoutPage.getErrorMessage();
      expect(error).toContain(ERROR_MESSAGES.missing_first_name);
    });

    await test.step('📋 [Checkout Step 1] Submitting without last name shows error', async () => {
      await checkoutPage.fillShippingInfo(CHECKOUT_INFO.firstName, '', '');
      await checkoutPage.clickContinue();
      const error = await checkoutPage.getErrorMessage();
      expect(error).toContain(ERROR_MESSAGES.missing_last_name);
    });

    await test.step('📋 [Checkout Step 1] Submitting without zip shows error', async () => {
      await checkoutPage.fillShippingInfo(
        CHECKOUT_INFO.firstName,
        CHECKOUT_INFO.lastName,
        '',
      );
      await checkoutPage.clickContinue();
      const error = await checkoutPage.getErrorMessage();
      expect(error).toContain(ERROR_MESSAGES.missing_zip);
    });

    await test.step('📋 [Checkout Step 1] Valid info proceeds to overview', async () => {
      await checkoutPage.fillShippingInfo(
        CHECKOUT_INFO.firstName,
        CHECKOUT_INFO.lastName,
        CHECKOUT_INFO.zip,
      );
      await checkoutPage.clickContinue();
      await page.waitForURL('**/checkout-step-two.html');
      expect(page.url()).toContain('checkout-step-two.html');
    });

    // =========================================================================
    // SCREEN 6 – CHECKOUT STEP 2 (order overview / summary)
    // =========================================================================
    await test.step('📊 [Order Overview] Summary shows all 3 ordered items', async () => {
      const itemCount = await checkoutPage.getSummaryItemCount();
      expect(itemCount).toBe(3);
    });

    await test.step('📊 [Order Overview] Order total is a valid dollar amount', async () => {
      const total = await checkoutPage.getOrderTotal();
      expect(total).toMatch(/Total: \$\d+\.\d{2}/);
    });

    await test.step('📊 [Order Overview] Place the order', async () => {
      await checkoutPage.clickFinish();
      await page.waitForURL('**/checkout-complete.html');
      expect(page.url()).toContain('checkout-complete.html');
    });

    // =========================================================================
    // SCREEN 7 – ORDER CONFIRMATION
    // =========================================================================
    await test.step('✅ [Confirmation] Thank-you message is displayed', async () => {
      const msg = await checkoutPage.getConfirmationMessage();
      expect(msg).toBe('Thank you for your order!');
    });

    await test.step('✅ [Confirmation] isOrderComplete() returns true', async () => {
      expect(await checkoutPage.isOrderComplete()).toBe(true);
    });

    await test.step('✅ [Confirmation] Back Home button returns to inventory', async () => {
      await page.click('[data-test="back-to-products"]');
      await page.waitForURL('**/inventory.html');
      expect(page.url()).toContain('inventory.html');
    });

    // =========================================================================
    // SCREEN 2 (final) – CLEAN STATE AFTER ORDER
    // =========================================================================
    await test.step('📦 [Inventory] Cart badge is gone after completed order', async () => {
      const badge = await inventoryPage.getCartItemCount();
      expect(badge).toBe(0);
    });

    await test.step('📦 [Inventory] All 6 products are still listed', async () => {
      const count = await inventoryPage.getInventoryItems();
      expect(count).toBe(6);
    });

    // =========================================================================
    // SCREEN 8 – LOGOUT (burger menu)
    // =========================================================================
    await test.step('🚪 [Logout] Burger menu logs user out to login page', async () => {
      await inventoryPage.logout();
      await page.waitForURL('**/');
      expect(await loginPage.isLoginButtonVisible()).toBe(true);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // QUICK SMOKE TEST (uses the authenticatedPage fixture – skips login steps)
  // ──────────────────────────────────────────────────────────────────────────
  test('smoke – authenticated fixture lands on inventory ready to shop',
    async ({ authenticatedPage }) => {
      const { page, inventoryPage, cartPage, checkoutPage } = authenticatedPage;

      await test.step('Inventory loads with 6 items', async () => {
        expect(await inventoryPage.getInventoryItems()).toBe(6);
      });

      await test.step('Add single item and complete purchase in one pass', async () => {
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
      });
    },
  );
});
