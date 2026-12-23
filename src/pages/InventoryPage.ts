import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Header } from '../components/Header';
import { parsePrice } from '../utils/price';
import { type ProductName } from '../data/products';

export class InventoryPage extends BasePage {
  readonly header: Header;
  readonly items: Locator;

  constructor(page: Page) {
    super(page, '/inventory.html');
    this.header = new Header(page);
    this.items = page.getByTestId('inventory-item');
  }

  /**
   * หา "การ์ดสินค้า" จากชื่อสินค้า (ไม่ผูกกับ id/ลำดับ)
   * เพิ่มสินค้าใหม่ใน test ได้แค่เพิ่มชื่อใน data/products.ts
   */
  item(name: ProductName): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }),
    });
  }

  async addToCart(...names: ProductName[]): Promise<void> {
    for (const name of names) {
      await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
    }
  }

  async removeFromCart(...names: ProductName[]): Promise<void> {
    for (const name of names) {
      await this.item(name).getByRole('button', { name: 'Remove' }).click();
    }
  }

  async getPrice(name: ProductName): Promise<number> {
    const text = await this.item(name).getByTestId('inventory-item-price').innerText();
    return parsePrice(text);
  }
}
