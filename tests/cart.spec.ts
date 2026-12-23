import { test, expect } from '../src/fixtures/test-fixtures';
import { products } from '../src/data/products';

test.describe('Scenario 2: Shopping Cart', () => {
  const selected = [products.backpack, products.bikeLight, products.boltTShirt];

  test('TC-CART-01: add items, verify count and names, then remove one @smoke', async ({
    loggedIn: inventoryPage,
    cartPage,
  }) => {
    // Add ≥ 2 items
    await inventoryPage.addToCart(...selected);
    await expect(inventoryPage.header.cartBadge).toHaveText(String(selected.length));

    // Verify quantity and names in the cart
    await inventoryPage.header.openCart();
    await expect(cartPage.page).toHaveURL(cartPage.urlPattern);
    await expect(cartPage.items).toHaveCount(selected.length);
    await expect(cartPage.itemNames).toHaveText(selected); // ตรวจชื่อ + ลำดับ

    // Remove 1 item and verify the result
    const [removed, ...remaining] = selected;
    await cartPage.removeItem(removed);

    await expect(cartPage.items).toHaveCount(remaining.length);
    await expect(cartPage.itemNames).toHaveText(remaining);
    await expect(cartPage.item(removed)).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toHaveText(String(remaining.length));
  });

  test('TC-CART-02: removing an item on the Inventory page updates the cart', async ({
    loggedIn: inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(products.backpack, products.onesie);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
    // ปุ่มต้องกลับเป็น "Add to cart"
    await expect(
      inventoryPage.item(products.backpack).getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();

    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText([products.onesie]);
  });

  test('TC-CART-03: removing every item empties the cart and hides the badge', async ({
    loggedIn: inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(products.backpack, products.bikeLight);
    await inventoryPage.header.openCart();

    await cartPage.removeItem(products.backpack);
    await cartPage.removeItem(products.bikeLight);

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toBeHidden();
  });
});
