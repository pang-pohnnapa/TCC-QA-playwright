import { test, expect } from '../src/fixtures/test-fixtures';
import { users, invalidLogins } from '../src/data/users';

test.describe('Scenario 1: Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-LOGIN-01: login with valid credentials goes to the Inventory page @smoke', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.login(users.standard);

    await expect(inventoryPage.page).toHaveURL(inventoryPage.urlPattern);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items.first()).toBeVisible();
    await expect(loginPage.errorMessage).toBeHidden();
  });

  // Data-driven: เพิ่ม negative case ใหม่ได้ที่ src/data/users.ts โดยไม่ต้องแก้ test
  for (const { title, credentials, expectedError } of invalidLogins) {
    test(`TC-LOGIN-02: login fails with ${title} and shows an error`, async ({ loginPage }) => {
      await loginPage.login(credentials);

      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(expectedError);
      // ต้องยังอยู่หน้า login ไม่หลุดเข้าไปหน้าอื่น
      await expect(loginPage.page).toHaveURL(loginPage.urlPattern);
    });
  }
});
