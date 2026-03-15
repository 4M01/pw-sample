import { test, expect } from '../../src/fixtures/test.fixtures';
import { PRODUCTS } from '../../src/utils/test.data';

test.describe('Cart Page', () => {
  test('should add item and view in cart', async ({ authenticatedPage }) => {
    const { inventoryPage, cartPage } = authenticatedPage;

    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.goToCart();

    const itemCount = await cartPage.getCartItems();
    expect(itemCount).toBe(1);

    const itemNames = await cartPage.getCartItemNames();
    expect(itemNames).toContain(PRODUCTS[0]);
  });

  test('should remove item from cart', async ({ authenticatedPage }) => {
    const { inventoryPage, cartPage } = authenticatedPage;

    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.goToCart();

    await cartPage.removeItemByName(PRODUCTS[0]);

    const itemCount = await cartPage.getCartItems();
    expect(itemCount).toBe(0);
  });

  test('should continue shopping from cart', async ({ authenticatedPage }) => {
    const { inventoryPage, cartPage, page } = authenticatedPage;

    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.goToCart();
    await cartPage.continueShopping();

    await expect(page).toHaveURL(/.*inventory.html/);
  });

  test('should display correct item count in cart badge', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;

    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.addItemToCartByName(PRODUCTS[1]);

    const badgeCount = await inventoryPage.getCartItemCount();
    expect(badgeCount).toBe(2);

    await inventoryPage.goToCart();
  });
});
