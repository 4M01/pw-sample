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
    // 🔐 [Login] Navigate to login page
    await loginPage.goto();
    expect(await loginPage.isLoginButtonVisible()).toBe(true);
    expect(page.url()).toContain('saucedemo.com');

    // 🔐 [Login] Blocked user cannot log in
    await loginPage.login(USERS.locked_user.username, USERS.locked_user.password);
    const lockedError = await loginPage.getErrorMessage();
    expect(lockedError).toContain(ERROR_MESSAGES.locked_out);

    // 🔐 [Login] Invalid credentials show error
    await loginPage.login(USERS.invalid_user.username, USERS.invalid_user.password);
    const invalidError = await loginPage.getErrorMessage();
    expect(invalidError).toContain(ERROR_MESSAGES.invalid_credentials);

    // 🔐 [Login] Valid user logs in successfully
    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 – INVENTORY PAGE (browse & sort)
    // =========================================================================
    // 📦 [Inventory] Page title and item count are correct
    const title = await inventoryPage.getPageTitle();
    expect(title).toBe('Products');

    const count = await inventoryPage.getInventoryItems();
    expect(count).toBe(6);

    // 📦 [Inventory] Sort by price Low → High
    await inventoryPage.sortItems('lohi');
    const pricesLoHi = await inventoryPage.getItemPrices();
    expect(pricesLoHi).toEqual([...pricesLoHi].sort((a, b) => a - b));

    // 📦 [Inventory] Sort by price High → Low
    await inventoryPage.sortItems('hilo');
    const pricesHiLo = await inventoryPage.getItemPrices();
    expect(pricesHiLo).toEqual([...pricesHiLo].sort((a, b) => b - a));

    // 📦 [Inventory] Sort by name Z → A
    await inventoryPage.sortItems('za');
    const namesZA = await inventoryPage.getItemNames();
    expect(namesZA).toEqual([...namesZA].sort((a, b) => b.localeCompare(a)));

    // 📦 [Inventory] Sort by name A → Z (reset to default)
    await inventoryPage.sortItems('az');
    const namesAZ = await inventoryPage.getItemNames();
    expect(namesAZ).toEqual([...namesAZ].sort((a, b) => a.localeCompare(b)));

    // 📦 [Inventory] Cart badge is absent before any add
    const emptyBadge = await inventoryPage.getCartItemCount();
    expect(emptyBadge).toBe(0);

    // =========================================================================
    // SCREEN 3 – ITEM DETAIL PAGE
    // =========================================================================
    // 🔍 [Item Detail] Open item detail for first product
    await inventoryPage.openItemByName(ITEM_A);
    await page.waitForURL('**/inventory-item.html**');

    // 🔍 [Item Detail] Detail page shows correct name and price
    const itemName  = await itemDetailPage.getItemName();
    const itemPrice = await itemDetailPage.getItemPrice();
    const itemDesc  = await itemDetailPage.getItemDescription();

    expect(itemName).toBe(ITEM_A);
    expect(itemPrice).toMatch(/^\$\d+\.\d{2}$/);   // e.g. $29.99
    expect(itemDesc.length).toBeGreaterThan(0);

    // 🔍 [Item Detail] Product image is visible
    const imgVisible = await itemDetailPage.isItemImageVisible();
    expect(imgVisible).toBe(true);

    // 🔍 [Item Detail] Add to cart from detail page → badge = 1
    await itemDetailPage.addToCart();
    const badgeAfterAdd = await itemDetailPage.getCartItemCount();
    expect(badgeAfterAdd).toBe(1);
    // Button should flip to "Remove"
    expect(await itemDetailPage.isRemoveButtonVisible()).toBe(true);
    expect(await itemDetailPage.isAddToCartVisible()).toBe(false);

    // 🔍 [Item Detail] Remove from cart on detail page → badge = 0
    await itemDetailPage.removeFromCart();
    const badgeAfterRemove = await itemDetailPage.getCartItemCount();
    expect(badgeAfterRemove).toBe(0);

    // 🔍 [Item Detail] Go back to products list
    await itemDetailPage.goBackToProducts();
    expect(page.url()).toContain('inventory.html');
    const titleAfterBack = await inventoryPage.getPageTitle();
    expect(titleAfterBack).toBe('Products');

    // =========================================================================
    // SCREEN 2 (again) – ADD MULTIPLE ITEMS TO CART
    // =========================================================================
    // 📦 [Inventory] Add three items to cart
    await inventoryPage.addItemToCartByName(ITEM_A);
    await inventoryPage.addItemToCartByName(ITEM_B);
    await inventoryPage.addItemToCartByName(ITEM_C);

    const badgeThree = await inventoryPage.getCartItemCount();
    expect(badgeThree).toBe(3);

    // 📦 [Inventory] Removing one item updates badge to 2
    await inventoryPage.removeItemFromCartByName(ITEM_B);
    const badgeTwo = await inventoryPage.getCartItemCount();
    expect(badgeTwo).toBe(2);

    // 📦 [Inventory] Re-adding item brings badge back to 3
    await inventoryPage.addItemToCartByName(ITEM_B);
    const badgeBackToThree = await inventoryPage.getCartItemCount();
    expect(badgeBackToThree).toBe(3);

    // =========================================================================
    // SCREEN 4 – CART PAGE (review & edit)
    // =========================================================================
    // 🛒 [Cart] Navigate to cart page
    await inventoryPage.goToCart();
    await page.waitForURL('**/cart.html');
    expect(page.url()).toContain('cart.html');

    // 🛒 [Cart] Cart shows 3 items with correct names
    const cartCount = await cartPage.getCartItems();
    expect(cartCount).toBe(3);

    const cartNames = await cartPage.getCartItemNames();
    expect(cartNames).toContain(ITEM_A);
    expect(cartNames).toContain(ITEM_B);
    expect(cartNames).toContain(ITEM_C);

    // 🛒 [Cart] Remove one item – cart shrinks to 2
    await cartPage.removeItemByName(ITEM_C);
    const cartCountAfterRemove = await cartPage.getCartItems();
    expect(cartCountAfterRemove).toBe(2);

    const cartNamesAfterRemove = await cartPage.getCartItemNames();
    expect(cartNamesAfterRemove).not.toContain(ITEM_C);

    // 🛒 [Cart] Continue Shopping returns to inventory
    await cartPage.continueShopping();
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 (again) – RE-ADD REMOVED ITEM
    // =========================================================================
    // 📦 [Inventory] Re-add the previously removed item
    await inventoryPage.addItemToCartByName(ITEM_C);
    const badgeReAdded = await inventoryPage.getCartItemCount();
    expect(badgeReAdded).toBe(3);

    // 📦 [Inventory] Navigate back to cart
    await inventoryPage.goToCart();
    await page.waitForURL('**/cart.html');

    // =========================================================================
    // SCREEN 4 (again) – FINAL CART VERIFICATION & PROCEED
    // =========================================================================
    // 🛒 [Cart] Final basket has all 3 items – proceed to checkout
    const finalCartCount = await cartPage.getCartItems();
    expect(finalCartCount).toBe(3);
    await cartPage.proceedToCheckout();
    await page.waitForURL('**/checkout-step-one.html');

    // =========================================================================
    // SCREEN 5 – CHECKOUT STEP 1 (shipping info form)
    // =========================================================================
    // 📋 [Checkout Step 1] Submitting empty form shows validation error
    await checkoutPage.clickContinue();
    const emptyFormError = await checkoutPage.getErrorMessage();
    expect(emptyFormError).toContain(ERROR_MESSAGES.missing_first_name);

    // 📋 [Checkout Step 1] Submitting without last name shows error
    await checkoutPage.fillShippingInfo(CHECKOUT_INFO.firstName, '', '');
    await checkoutPage.clickContinue();
    const noLastNameError = await checkoutPage.getErrorMessage();
    expect(noLastNameError).toContain(ERROR_MESSAGES.missing_last_name);

    // 📋 [Checkout Step 1] Submitting without zip shows error
    await checkoutPage.fillShippingInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      '',
    );
    await checkoutPage.clickContinue();
    const noZipError = await checkoutPage.getErrorMessage();
    expect(noZipError).toContain(ERROR_MESSAGES.missing_zip);

    // 📋 [Checkout Step 1] Valid info proceeds to overview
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
    // 📊 [Order Overview] Summary shows all 3 ordered items
    const itemCount = await checkoutPage.getSummaryItemCount();
    expect(itemCount).toBe(3);

    // 📊 [Order Overview] Order total is a valid dollar amount
    const total = await checkoutPage.getOrderTotal();
    expect(total).toMatch(/Total: \$\d+\.\d{2}/);

    // 📊 [Order Overview] Place the order
    await checkoutPage.clickFinish();
    await page.waitForURL('**/checkout-complete.html');
    expect(page.url()).toContain('checkout-complete.html');

    // =========================================================================
    // SCREEN 7 – ORDER CONFIRMATION
    // =========================================================================
    // ✅ [Confirmation] Thank-you message is displayed
    const msg = await checkoutPage.getConfirmationMessage();
    expect(msg).toBe('Thank you for your order!');

    // ✅ [Confirmation] isOrderComplete() returns true
    expect(await checkoutPage.isOrderComplete()).toBe(true);

    // ✅ [Confirmation] Back Home button returns to inventory
    await page.click('[data-test="back-to-products"]');
    await page.waitForURL('**/inventory.html');
    expect(page.url()).toContain('inventory.html');

    // =========================================================================
    // SCREEN 2 (final) – CLEAN STATE AFTER ORDER
    // =========================================================================
    // 📦 [Inventory] Cart badge is gone after completed order
    const postOrderBadge = await inventoryPage.getCartItemCount();
    expect(postOrderBadge).toBe(0);

    // 📦 [Inventory] All 6 products are still listed
    const postOrderCount = await inventoryPage.getInventoryItems();
    expect(postOrderCount).toBe(6);

    // =========================================================================
    // SCREEN 8 – LOGOUT (burger menu)
    // =========================================================================
    // 🚪 [Logout] Burger menu logs user out to login page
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

      // Inventory loads with 6 items
      expect(await inventoryPage.getInventoryItems()).toBe(6);

      // Add single item and complete purchase in one pass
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
