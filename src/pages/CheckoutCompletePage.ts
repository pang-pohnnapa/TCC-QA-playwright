import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Checkout complete: หน้ายืนยันคำสั่งซื้อสำเร็จ */
export class CheckoutCompletePage extends BasePage {
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page, '/checkout-complete.html');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
