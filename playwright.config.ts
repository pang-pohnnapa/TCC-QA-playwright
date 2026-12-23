import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration
 * - baseURL ถูกตั้งไว้ที่เดียว เปลี่ยน environment ได้ผ่าน BASE_URL
 * - testIdAttribute = 'data-test' เพราะ SauceDemo ใช้ data-test เป็น attribute สำหรับทดสอบ
 *   ทำให้ใช้ page.getByTestId('...') ได้ทั้งโปรเจกต์ (selector เสถียร ไม่ผูกกับ CSS/class)
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // เปิดเพิ่มได้เมื่อต้องการทดสอบข้าม browser
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
