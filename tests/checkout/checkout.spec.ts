import { test, expect } from '../../src/fixtures/test.fixtures';
import { PRODUCTS, CHECKOUT_INFO } from '../../src/utils/test.data';

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.goToCart();
  });

  test('should complete full checkout flow', async ({ authenticatedPage }) => {
    const { cartPage, checkoutPage, page } = authenticatedPage;

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/.*checkout-step-one.html/);

    await checkoutPage.fillShippingInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      CHECKOUT_INFO.zip
    );
    await checkoutPage.clickContinue();
    await expect(page).toHaveURL(/.*checkout-step-two.html/);

    await checkoutPage.clickFinish();
    await expect(page).toHaveURL(/.*checkout-complete.html/);

    const isComplete = await checkoutPage.isOrderComplete();
    expect(isComplete).toBe(true);
  });

  test('should show error when checkout info is missing', async ({ authenticatedPage }) => {
    const { cartPage, checkoutPage } = authenticatedPage;

    await cartPage.proceedToCheckout();
    await checkoutPage.clickContinue();

    const error = await checkoutPage.getErrorMessage();
    expect(error).toContain('First Name is required');
  });

  test('should display correct order total', async ({ authenticatedPage }) => {
    const { cartPage, checkoutPage } = authenticatedPage;

    await cartPage.proceedToCheckout();
    await checkoutPage.fillShippingInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      CHECKOUT_INFO.zip
    );
    await checkoutPage.clickContinue();

    const total = await checkoutPage.getOrderTotal();
    expect(total).toContain('Total:');
    expect(total).toMatch(/\$[\d.]+/);
  });

  test('should show order confirmation after purchase', async ({ authenticatedPage }) => {
    const { cartPage, checkoutPage } = authenticatedPage;

    await cartPage.proceedToCheckout();
    await checkoutPage.fillShippingInfo(
      CHECKOUT_INFO.firstName,
      CHECKOUT_INFO.lastName,
      CHECKOUT_INFO.zip
    );
    await checkoutPage.clickContinue();
    await checkoutPage.clickFinish();

    const confirmationMessage = await checkoutPage.getConfirmationMessage();
    expect(confirmationMessage).toBe('Thank you for your order!');
  });
});
