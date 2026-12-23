import { test, expect } from '../src/fixtures/test-fixtures';
import { products, type ProductName } from '../src/data/products';
import { customers, invalidCustomers } from '../src/data/customers';
import { sumPrices, toCents } from '../src/utils/price';

/** SauceDemo คิดภาษี 8% ของ Item total (business rule ของระบบที่ทดสอบ) */
const TAX_RATE = 0.08;

test.describe('Scenario 3: Checkout', () => {
  test('TC-CHECKOUT-01: complete checkout with correct items and totals @smoke', async ({
    loggedIn: inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    const order: ProductName[] = [products.backpack, products.fleeceJacket];

    // เก็บราคาจากหน้า Inventory ไว้เป็น "expected" สำหรับเทียบตอน Overview
    const expectedPrices: number[] = [];
    for (const name of order) {
      expectedPrices.push(await inventoryPage.getPrice(name));
    }
    const expectedItemTotal = sumPrices(expectedPrices);

    await test.step('Add items and start checkout', async () => {
      await inventoryPage.addToCart(...order);
      await inventoryPage.header.openCart();
      await expect(cartPage.itemNames).toHaveText(order);
      await cartPage.checkout();
      await expect(checkoutInfoPage.page).toHaveURL(checkoutInfoPage.urlPattern);
    });

    await test.step('Fill in buyer information', async () => {
      await checkoutInfoPage.fillCustomerInfo(customers.default);
      await checkoutInfoPage.continue();
      await expect(checkoutOverviewPage.page).toHaveURL(checkoutOverviewPage.urlPattern);
    });

    await test.step('Verify items and totals before confirming', async () => {
      await expect(checkoutOverviewPage.itemNames).toHaveText(order);
      expect(await checkoutOverviewPage.getItemPrices()).toEqual(expectedPrices);

      const summary = await checkoutOverviewPage.getSummary();
      // 1) Item total = ผลรวมราคาสินค้าที่เลือก
      expect(summary.itemTotal).toBe(expectedItemTotal);
      // 2) Tax = 8% ของ Item total (ปัดเศษ 2 ตำแหน่ง)
      expect(toCents(summary.tax)).toBe(Math.round(toCents(expectedItemTotal) * TAX_RATE));
      // 3) Total = Item total + Tax
      expect(toCents(summary.total)).toBe(toCents(summary.itemTotal) + toCents(summary.tax));
    });

    await test.step('Confirm the order and verify the success message', async () => {
      await checkoutOverviewPage.finish();
      await expect(checkoutCompletePage.page).toHaveURL(checkoutCompletePage.urlPattern);
      await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutCompletePage.completeText).toBeVisible();
      // หลังสั่งซื้อ ตะกร้าต้องว่าง
      await expect(inventoryPage.header.cartBadge).toBeHidden();
    });
  });

  // Data-driven: ตรวจ validation ของฟอร์มผู้ซื้อ
  for (const { title, customer, expectedError } of invalidCustomers) {
    test(`TC-CHECKOUT-02: checkout form shows an error for ${title}`, async ({
      loggedIn: inventoryPage,
      cartPage,
      checkoutInfoPage,
    }) => {
      await inventoryPage.addToCart(products.backpack);
      await inventoryPage.header.openCart();
      await cartPage.checkout();

      await checkoutInfoPage.fillCustomerInfo(customer);
      await checkoutInfoPage.continue();

      await expect(checkoutInfoPage.errorMessage).toHaveText(expectedError);
      await expect(checkoutInfoPage.page).toHaveURL(checkoutInfoPage.urlPattern);
    });
  }
});
