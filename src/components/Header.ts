import { type Locator, type Page } from '@playwright/test';

/**
 * Header component: ส่วนหัวที่อยู่ในทุกหน้าหลัง login (ไอคอนตะกร้า + badge จำนวนสินค้า)
 * แยกเป็น component เพื่อให้หลาย page object นำไปใช้ซ้ำได้ (composition แทน inheritance)
 */
export class Header {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
