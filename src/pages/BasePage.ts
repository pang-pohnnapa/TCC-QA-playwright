import { type Locator, type Page } from '@playwright/test';

/**
 * BasePage: ส่วนที่ทุกหน้าใช้ร่วมกัน
 * - เก็บ page instance
 * - path ของหน้า (ใช้กับ goto และตรวจ URL)
 * - title ของหน้า (SauceDemo ทุกหน้าหลัง login มี data-test="title")
 */
export abstract class BasePage {
  readonly title: Locator;

  protected constructor(
    readonly page: Page,
    readonly path: string,
  ) {
    this.title = page.getByTestId('title');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** regex สำหรับตรวจว่า URL ปัจจุบันเป็นของหน้านี้ */
  get urlPattern(): RegExp {
    const escaped = this.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`${escaped}$`);
  }
}
