import { test, expect } from '../../src/fixtures/test.fixtures';
import { USERS, ERROR_MESSAGES } from '../../src/utils/test.data';

test.describe('Login Page', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should login successfully with valid credentials', async ({ loginPage, page }) => {
    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await expect(page).toHaveURL(/.*inventory.html/);
  });

  test('should show error with invalid credentials', async ({ loginPage }) => {
    await loginPage.login(USERS.invalid_user.username, USERS.invalid_user.password);
    const error = await loginPage.getErrorMessage();
    expect(error).toContain('Username and password do not match');
  });

  test('should show error for locked out user', async ({ loginPage }) => {
    await loginPage.login(USERS.locked_user.username, USERS.locked_user.password);
    const error = await loginPage.getErrorMessage();
    expect(error).toBe(ERROR_MESSAGES.locked_out);
  });

  test('should login and land on inventory page', async ({ loginPage, page }) => {
    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await page.waitForURL('**/inventory.html');
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('should logout successfully', async ({ loginPage, page }) => {
    await loginPage.login(USERS.valid_user.username, USERS.valid_user.password);
    await page.waitForURL('**/inventory.html');

    await page.click('#react-burger-menu-btn');
    await page.waitForSelector('#logout_sidebar_link');
    await page.click('#logout_sidebar_link');

    await expect(page).toHaveURL(/.*\//);
    const isVisible = await loginPage.isLoginButtonVisible();
    expect(isVisible).toBe(true);
  });
});
