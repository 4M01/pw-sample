import { test, expect } from '../../src/fixtures/test.fixtures';
import { PRODUCTS } from '../../src/utils/test.data';

test.describe('Inventory Page', () => {
  test('should display all 6 products', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    const count = await inventoryPage.getInventoryItems();
    expect(count).toBe(6);
  });

  test('should add single item to cart', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(1);
  });

  test('should add multiple items to cart', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    await inventoryPage.addItemToCartByName(PRODUCTS[1]);
    await inventoryPage.addItemToCartByName(PRODUCTS[2]);
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(3);
  });

  test('should remove item from cart', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.addItemToCartByName(PRODUCTS[0]);
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    await inventoryPage.removeItemFromCartByName(PRODUCTS[0]);
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(0);
  });

  test('should sort products A to Z', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.sortItems('az');
    const names = await inventoryPage.getItemNames();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('should sort products Z to A', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.sortItems('za');
    const names = await inventoryPage.getItemNames();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('should sort by price low to high', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.sortItems('lohi');
    const prices = await inventoryPage.getItemPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('should sort by price high to low', async ({ authenticatedPage }) => {
    const { inventoryPage } = authenticatedPage;
    await inventoryPage.sortItems('hilo');
    const prices = await inventoryPage.getItemPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });
});
